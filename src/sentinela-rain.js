// Sentinela Rain Lab: rótulos manuais, modelo probabilístico experimental e avaliação prospectiva.
const HOUR=3600000, SLOT=1800000, DAY=86400000, DAYS=30, HORIZONS=[30,60,120,180], MIN=60000;
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const tables=[
 'CREATE TABLE IF NOT EXISTS sentinela_rain_intervals (id TEXT PRIMARY KEY, device_id TEXT NOT NULL, start_ts INTEGER NOT NULL, end_ts INTEGER, kind TEXT NOT NULL CHECK(kind IN (\'rain\',\'dry\')), source TEXT NOT NULL DEFAULT \'manual\', created_at INTEGER NOT NULL)',
 'CREATE INDEX IF NOT EXISTS sentinela_rain_intervals_device ON sentinela_rain_intervals(device_id,start_ts)',
 'CREATE UNIQUE INDEX IF NOT EXISTS sentinela_rain_one_open ON sentinela_rain_intervals(device_id) WHERE kind=\'rain\' AND end_ts IS NULL',
 'CREATE TABLE IF NOT EXISTS sentinela_rain_models (device_id TEXT PRIMARY KEY, trained_at INTEGER NOT NULL, payload TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS sentinela_rain_predictions (device_id TEXT NOT NULL, slot INTEGER NOT NULL, issued_at INTEGER NOT NULL, feature_at INTEGER NOT NULL, model_at INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(device_id,slot))'
];
let schemaPromise=null;
async function ensure(db){if(!schemaPromise)schemaPromise=db.batch(tables.map(s=>db.prepare(s))).catch(e=>{schemaPromise=null;throw e;});await schemaPromise;}
const query=async(db,sql,...args)=>(await db.prepare(sql).bind(...args).all()).results||[];
const makeId=()=>crypto.randomUUID();
const bin=(x,edges)=>edges.findIndex(a=>x<a)===-1?edges.length:edges.findIndex(a=>x<a);
const edges=[[-2,-.7,.7,2],[-1.2,-.4,.4,1.2],[-2,-.7,.7,2],[65,80,90],[1,3,6],[-5,0,5],[-2,-.7,.7,2],[10,20,28,34]];
const bins=x=>x.map((v,i)=>bin(v,edges[i]));
const safeParse=(s,fallback)=>{try{return JSON.parse(s);}catch{return fallback;}};
const dayKey=ts=>Math.floor(ts/DAY);
async function observations(db,id,now=Date.now()){
 return query(db,"SELECT id,start_ts,end_ts,kind,source,created_at FROM sentinela_rain_intervals WHERE device_id=? AND (end_ts IS NULL OR end_ts>=?) ORDER BY start_ts ASC",id,now-(DAYS+1)*DAY);
}
function labelsAt(intervals,start,end){
 // Positivo: chuva efetivamente observada, inclusive começo de evento ainda aberto.
 if(intervals.some(x=>x.kind==='rain'&&((x.end_ts!==null&&x.start_ts<end&&x.end_ts>start)||(x.end_ts===null&&x.start_ts>=start&&x.start_ts<end))))return 1;
 // Um registro aberto anterior ao início é inconclusivo até sua hora final ser informada.
 if(intervals.some(x=>x.kind==='rain'&&x.end_ts===null&&x.start_ts<end))return null;
 // Negativo só se cobertura completa de períodos sem chuva confirmados pelo observador.
 let cursor=start;
 for(const x of intervals){if(x.kind!=='dry'||x.end_ts===null||x.end_ts<=cursor)continue;if(x.start_ts>cursor)break;cursor=Math.max(cursor,x.end_ts);if(cursor>=end)return 0;}
 return null;
}
async function buckets(db,id,start,end){
 return query(db,"SELECT CAST(ts / 1800000 AS INTEGER) b, COUNT(*) n, MIN(ts) first_ts, MAX(ts) last_ts, AVG(pressure) p, AVG(temperature) t, AVG(humidity) h, AVG(dewPoint) d FROM sentinela_readings WHERE device_id=? AND ts>=? AND ts<? AND pressure BETWEEN 850 AND 1100 AND temperature BETWEEN -50 AND 100 AND humidity BETWEEN 0 AND 100 AND dewPoint BETWEEN -80 AND 80 GROUP BY CAST(ts / 1800000 AS INTEGER) ORDER BY b LIMIT 1600",id,start,end);
}
function featureVectors(rows){
 const map=new Map(rows.filter(r=>r.n>=3&&r.last_ts-r.first_ts>=10*MIN&&r.last_ts>=(r.b+1)*SLOT-6*MIN&&[r.p,r.t,r.h,r.d].every(finite)).map(r=>[r.b,r]));
 const out=[];
 for(const [b,r] of map){const a=map.get(b-1),c=map.get(b-2),d=map.get(b-6);if(!a||!c||!d)continue;
  const x=[r.p-c.p,r.p-a.p,r.p-d.p,r.h,Math.max(0,r.t-r.d),r.h-a.h,r.t-a.t,r.t];
  if(x.every(finite))out.push({at:(b+1)*SLOT,x});
 }
 return out;
}
function fit(rows){
 const n=[0,0], counts=edges.map(e=>[Array(e.length+1).fill(0),Array(e.length+1).fill(0)]);
 for(const row of rows){n[row.y]++;bins(row.x).forEach((b,i)=>counts[i][row.y][b]++);}
 return {n,counts};
}
function predict(model,x){
 const bs=bins(x),log=[0,0];
 for(let y=0;y<2;y++){log[y]=Math.log((model.n[y]+1)/(model.n[0]+model.n[1]+2));for(let i=0;i<bs.length;i++){const a=model.counts[i][y];log[y]+=Math.log((a[bs[i]]+1)/(model.n[y]+a.length));}}
 // Suaviza a combinação de sinais correlacionados e evita certeza artificial.
 const score=1/(1+Math.exp(Math.max(-30,Math.min(30,(log[0]-log[1])*.65))));
 return Math.max(.02,Math.min(.98,score));
}
function measure(rows){if(!rows.length)return {n:0,correct:0,accuracy:null,brier:null,events:0,dry:0};let correct=0,brier=0,events=0;for(const r of rows){events+=r.y;correct+=Number((r.p>=.5?1:0)===r.y);brier+=(r.p-r.y)**2;}return {n:rows.length,correct,accuracy:correct/rows.length,brier:brier/rows.length,events,dry:rows.length-events};}
function enough(rows){const wet=rows.filter(x=>x.y===1),dry=rows.filter(x=>x.y===0);return rows.length>=30&&wet.length>=8&&dry.length>=8&&new Set(wet.map(x=>dayKey(x.at))).size>=2&&new Set(dry.map(x=>dayKey(x.at))).size>=2;}
function trainVectors(vectors,intervals,now){
 const models={};
 for(const min of HORIZONS){
  // Amostra por hora para reduzir dependência temporal; horizonte deve estar encerrado.
  const rows=vectors.filter(v=>v.at%HOUR===0&&v.at+min*MIN<=now).map(v=>({...v,y:labelsAt(intervals,v.at,v.at+min*MIN)})).filter(v=>v.y!==null);
  const wet=rows.filter(x=>x.y===1),dry=rows.filter(x=>x.y===0);
  const result={samples:rows.length,wet:wet.length,dry:dry.length,wetDays:new Set(wet.map(x=>dayKey(x.at))).size,dryDays:new Set(dry.map(x=>dayKey(x.at))).size,holdout:null,model:null};
  if(enough(rows)){
   // Teste cronológico: o modelo de teste não vê o trecho futuro nem âncoras sobrepostas.
   const split=rows[Math.floor(rows.length*.75)].at;
   const training=rows.filter(r=>r.at+min*MIN<=split),validation=rows.filter(r=>r.at>=split);
   if(enough(training)&&validation.length>=8&&validation.some(r=>r.y===0)&&validation.some(r=>r.y===1)){
    const temp=fit(training);result.holdout=measure(validation.map(r=>({y:r.y,p:predict(temp,r.x)})));
   }
   result.model=fit(rows);
  }
  models[min]=result;
 }
 return {version:1,trainedAt:now,models};
}
async function train(db,id,now=Date.now()){
 const [history,intervals]=await Promise.all([buckets(db,id,Math.floor((now-DAYS*DAY)/SLOT)*SLOT,now),observations(db,id,now)]);
 const m=trainVectors(featureVectors(history),intervals,now);
 await db.prepare('INSERT INTO sentinela_rain_models(device_id,trained_at,payload) VALUES(?,?,?) ON CONFLICT(device_id) DO UPDATE SET trained_at=excluded.trained_at,payload=excluded.payload WHERE excluded.trained_at>=sentinela_rain_models.trained_at').bind(id,now,JSON.stringify(m)).run();return m;
}
async function readModel(db,id){const r=await db.prepare('SELECT payload FROM sentinela_rain_models WHERE device_id=?').bind(id).first();return r?safeParse(r.payload,null):null;}
async function forecast(db,id,model,now=Date.now()){
 if(!model||!HORIZONS.some(h=>model.models?.[h]?.model))return null;
 const latest=await db.prepare('SELECT MAX(ts) ts FROM sentinela_readings WHERE device_id=?').bind(id).first();
 if(!finite(latest?.ts)||now-latest.ts>5*MIN)return null;
 const slot=Math.floor(now/SLOT);
 const old=await db.prepare('SELECT issued_at,feature_at,model_at,payload FROM sentinela_rain_predictions WHERE device_id=? AND slot=?').bind(id,slot).first();
 if(old)return {...old,scores:safeParse(old.payload,{})};
 const end=slot*SLOT;
 const vectors=featureVectors(await buckets(db,id,end-4*HOUR,end)),v=vectors.at(-1);
 if(!v||v.at!==end)return null;
 const scores={};for(const h of HORIZONS){const m=model.models[h]?.model;if(m)scores[h]=predict(m,v.x);}
 const payload=JSON.stringify(scores);
 await db.prepare('INSERT INTO sentinela_rain_predictions(device_id,slot,issued_at,feature_at,model_at,payload) VALUES(?,?,?,?,?,?) ON CONFLICT(device_id,slot) DO NOTHING').bind(id,slot,now,v.at,model.trainedAt,payload).run();
 const saved=await db.prepare('SELECT issued_at,feature_at,model_at,payload FROM sentinela_rain_predictions WHERE device_id=? AND slot=?').bind(id,slot).first();
 return saved?{...saved,scores:safeParse(saved.payload,{})}:null;
}
function evaluatePredictions(predictions,intervals,now){
 const by={};for(const h of HORIZONS){let pending=0,unknown=0;const evaluated=[];
 for(const p of predictions){const score=safeParse(p.payload,{})[h];if(!finite(score))continue;const end=p.issued_at+h*MIN;if(end>now){pending++;continue;}const y=labelsAt(intervals,p.issued_at,end);if(y===null){unknown++;continue;}evaluated.push({y,p:score});}
 by[h]={...measure(evaluated),pending,unknown};}return by;
}
const validTime=(x,now)=>Number.isSafeInteger(x)&&x<=now&&x>=now-DAYS*DAY;
async function record(db,id,d,now){
 const at=d.at==null?now:d.at;if(!validTime(at,now))throw new Error('Informe um horário dos últimos 30 dias que não esteja no futuro.');
 if(d.action==='start'){
  const conflict=await db.prepare("SELECT id FROM sentinela_rain_intervals WHERE device_id=? AND kind='rain' AND (end_ts IS NULL OR end_ts>?) LIMIT 1").bind(id,at).first();
  if(conflict)throw new Error('Já existe chuva aberta ou sobreposta. Encerre o registro anterior antes de começar outro.');
  await db.prepare("INSERT INTO sentinela_rain_intervals(id,device_id,start_ts,end_ts,kind,source,created_at) VALUES(?,?,?,NULL,'rain','manual',?)").bind(makeId(),id,at,now).run();
 }else if(d.action==='end'){
  const open=await db.prepare("SELECT id,start_ts FROM sentinela_rain_intervals WHERE device_id=? AND kind='rain' AND end_ts IS NULL").bind(id).first();
  if(!open||at<=open.start_ts)throw new Error('Não há chuva aberta ou o fim é anterior/igual ao início.');
  const dryConflict=await db.prepare("SELECT id FROM sentinela_rain_intervals WHERE device_id=? AND kind='dry' AND start_ts<? AND end_ts>? LIMIT 1").bind(id,at,open.start_ts).first();
  if(dryConflict)throw new Error('O intervalo conflita com um período seco confirmado. Corrija esse registro primeiro.');
  await db.prepare("UPDATE sentinela_rain_intervals SET end_ts=? WHERE id=? AND device_id=? AND end_ts IS NULL").bind(at,open.id,id).run();
 }else if(d.action==='dry'){
  const duration=Number(d.duration);if(![30,60,120,180,360,720].includes(duration))throw new Error('Escolha uma duração de período seco.');
  const start=at-duration*MIN;if(!validTime(start,now))throw new Error('Período fora dos últimos 30 dias.');
  const conflict=await db.prepare("SELECT id FROM sentinela_rain_intervals WHERE device_id=? AND kind='rain' AND start_ts<? AND (end_ts IS NULL OR end_ts>?) LIMIT 1").bind(id,at,start).first();
  if(conflict)throw new Error('Esse período conflita com chuva registrada; confirme apenas período realmente seco.');
  await db.prepare("INSERT INTO sentinela_rain_intervals(id,device_id,start_ts,end_ts,kind,source,created_at) VALUES(?,?,?,?,'dry','manual',?)").bind(makeId(),id,start,at,now).run();
 }else if(d.action==='remove'){
  if(typeof d.id!=='string'||!/^[a-f0-9-]{36}$/.test(d.id))throw new Error('Registro inválido.');
  await db.prepare('DELETE FROM sentinela_rain_intervals WHERE id=? AND device_id=?').bind(d.id,id).run();
 }else throw new Error('Ação inválida.');
}
async function overview(db,id,now=Date.now()){
 const [intervals,model,predictions]=await Promise.all([observations(db,id,now),readModel(db,id),query(db,'SELECT issued_at,payload FROM sentinela_rain_predictions WHERE device_id=? AND issued_at>=? ORDER BY issued_at',id,now-DAYS*DAY)]);
 const prediction=await forecast(db,id,model,now);
 const training={};for(const h of HORIZONS){const m=model?.models?.[h];training[h]=m?{samples:m.samples,wet:m.wet,dry:m.dry,wetDays:m.wetDays,dryDays:m.dryDays,ready:!!m.model,holdout:m.holdout}:null;}
 return {ok:true,open:intervals.find(x=>x.kind==='rain'&&x.end_ts===null)||null,observations:intervals.slice(-30).reverse(),counts:{rain:intervals.filter(x=>x.kind==='rain').length,dry:intervals.filter(x=>x.kind==='dry').length},trainedAt:model?.trainedAt||null,training,prediction:prediction?{issuedAt:prediction.issued_at,featureAt:prediction.feature_at,modelAt:prediction.model_at,scores:prediction.scores}:null,metrics:evaluatePredictions(predictions,intervals,now)};
}
export async function rainAPI(db,id,action,data,now=Date.now()){
 await ensure(db);
 const station=await db.prepare('SELECT id FROM sentinela_devices WHERE id=?').bind(id).first();if(!station)return {ok:false,erro:'Estação não encontrada.'};
 if(action==='record'){try{await record(db,id,data,now);}catch(e){return {ok:false,erro:e.message};}if(data.action==='remove'){await db.prepare('DELETE FROM sentinela_rain_models WHERE device_id=?').bind(id).run();}return {ok:true};}
 if(action==='train'){const old=await readModel(db,id);if(old&&now-old.trainedAt<5*MIN)return {ok:false,erro:'Aguarde cinco minutos entre treinamentos manuais.'};await train(db,id,now);return {ok:true};}
 return overview(db,id,now);
}
export async function scheduledRain(db,now=Date.now()){
 if(!db)return;await ensure(db);
 now=Date.now();
 const stations=await query(db,'SELECT id FROM sentinela_devices WHERE enabled=1 ORDER BY created_at DESC LIMIT 10');
 for(const {id} of stations){try{let model=await readModel(db,id);if(!model||dayKey(model.trainedAt)!==dayKey(now))model=await train(db,id,now);await forecast(db,id,model,now);}catch(e){console.log('Sentinela rain schedule:',e?.name);}}
}
