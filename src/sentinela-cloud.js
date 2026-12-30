import { painel } from './sentinela-ui.js';
import { networkOverview } from './sentinela-network.js';
import { wakeStatus, requestWake, pollWake } from './sentinela-wake.js';
import { rainAPI } from './sentinela-rain.js';
import { DEFAULT_WEATHER_LOCATION, weatherURL, validateWeatherLocation, geocodingURL, normalizeLocations, normalizeOpenMeteo } from './sentinela-openmeteo.js';

const BASE = '/sentinela-cloud';
const hdr = {'Cache-Control':'no-store, private','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const json = (data, status=200, extra={}) => new Response(JSON.stringify(data), {status,headers:{...hdr,'Content-Type':'application/json; charset=utf-8',...extra}});
const erro = (msg, status=400) => json({ok:false,erro:msg},status);
const hex = bytes => Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const hash = async s => hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const idOk = s => typeof s==='string' && /^[a-f0-9]{24}$/.test(s);
const tokenOk = s => typeof s==='string' && /^[a-f0-9]{64}$/.test(s);
const campos = {
  temperature:[-50,100], humidity:[0,100], pressure:[250,1200], pressureMSL:[250,1200],
  dewPoint:[-100,100], heatIndex:[-100,150], trend3h:[-100,100], trend6h:[-200,200],
  trend24h:[-400,400], motionScore:[0,1000000], motionEvents:[0,2147483647], rssi:[-127,0]
};
const LIVE_TABLE = 'CREATE TABLE IF NOT EXISTS sentinela_latest (device_id TEXT PRIMARY KEY REFERENCES sentinela_devices(id), ts INTEGER NOT NULL, temperature REAL, humidity REAL, pressure REAL, pressureMSL REAL, dewPoint REAL, heatIndex REAL, trend3h REAL, trend6h REAL, trend24h REAL, motionScore REAL, motionEvents INTEGER, rssi REAL, motionDetected INTEGER, sensorName TEXT, cityName TEXT)';
const LIVE_MS = 5000;
const HISTORY_MS = 30000;
let liveTableReady = false;
async function ensureLiveTable(db) {
  if(!liveTableReady){await db.prepare(LIVE_TABLE).run();liveTableReady=true;}
}
const importantDeltas = {temperature:0.5,humidity:2,pressure:0.5,pressureMSL:0.5};
function significantChange(before, after) {
  if(!before)return true;
  for(const [key,threshold] of Object.entries(importantDeltas)){
    const a=before[key],b=after[key];
    if((a==null)!==(b==null))return true;
    if(a!=null&&b!=null&&Math.abs(a-b)>=threshold-1e-8)return true;
  }
  return before.motionDetected!==after.motionDetected ||
         before.motionEvents!==after.motionEvents ||
         before.sensorName!==after.sensorName;
}
// Este é o nome da estação que o proprietário escolheu para o widget público.
// Não se divulga o nome, id, coordenadas, movimento, RSSI ou a chave do equipamento.
const PUBLIC_DEVICE = 'estacao do sitio';
const normName = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const plausiblePressure = p => typeof p==='number'&&Number.isFinite(p)&&p>=850&&p<=1100;
const HISTORY_WINDOWS = [0,3,6,24,12];
async function getPressureSummary(db,id,latest,details=false) {
  const insufficient={title:'Coletando histórico',detail:'Aguardando pelo menos 3 horas de medições válidas.',trend3:null,trend6:null,trend12:null,trend24:null};
  if(!latest||(!details&&Date.now()-latest.ts>=600000))return {...insufficient,title:'Sem dados recentes',detail:'A estação precisa voltar a transmitir.'};
  if(!plausiblePressure(latest.pressure))return {...insufficient,title:'Pressão em verificação',detail:'Leitura fora da faixa esperada para a região. Tendência indisponível.'};
  const end=latest.ts;
  // Médias de janelas de 15 minutos, deslocadas em 3, 6, 12 e 24 horas.
  // Amostras implausíveis ficam visíveis no diagnóstico privado, mas não entram na tendência.
  const q='SELECT AVG(pressure) mean, COUNT(*) n, MIN(ts) first, MAX(ts) last FROM sentinela_readings WHERE device_id=? AND ts>=? AND ts<=? AND pressure BETWEEN 850 AND 1100';
  const hours=details?[...HISTORY_WINDOWS,1]:HISTORY_WINDOWS;
  const windows=await db.batch(hours.map(h=>db.prepare(q).bind(id,end-h*3600000-900000,end-h*3600000)));
  const means=windows.map(w=>{const a=w.results?.[0];return a&&a.n>=2&&a.last-a.first>=60000&&plausiblePressure(a.mean)?a.mean:null;});
  const delta=i=>means[0]==null||means[i]==null?null:Math.round((means[0]-means[i])*100)/100;
  const trend3=delta(1),trend6=delta(2),trend24=delta(3),trend12=delta(4);
  let title=insufficient.title,detail=insufficient.detail;
  if(trend3!=null){
    if(trend3<=-2){title='Pressão em queda';detail='Pode indicar aumento da instabilidade e possibilidade de chuva.';}
    else if(trend3>=2){title='Pressão em elevação';detail='Pode indicar melhora gradual do tempo.';}
    else if(trend6!=null&&trend6<=-3){title='Pressão estável no curto prazo';detail='A queda nas últimas 6 horas sugere acompanhar a evolução do tempo.';}
    else if(trend6!=null&&trend6>=3){title='Pressão estável no curto prazo';detail='A elevação nas últimas 6 horas sugere possível melhora.';}
    else if(plausiblePressure(latest.pressureMSL)&&latest.pressureMSL>=1020){title='Pressão alta e estável';detail='Condição geralmente associada a tempo mais estável.';}
    else if(plausiblePressure(latest.pressureMSL)&&latest.pressureMSL<=1005){title='Pressão baixa e estável';detail='Condição que pode favorecer instabilidade.';}
    else {title='Pressão relativamente estável';detail='Não há sinal barométrico forte de mudança nas últimas 3 horas.';}
  }
  if(!details)return {title,detail,trend3,trend6,trend12,trend24};
  const trend1=delta(5);
  const basis=trend3!=null?3:trend1!=null?1:trend6!=null?6:trend24!=null?24:null;
  let outlook='Dados insuficientes',explanation='Ainda não há duas janelas de pressão válidas para estimar a tendência. Continue coletando dados.';
  if(trend3!=null){
    if(trend3<=-2){outlook='Possível instabilidade';explanation='A pressão caiu nas últimas 3 horas. Se a queda persistir, o tempo pode ficar mais instável nas próximas horas.';}
    else if(trend3>=2){outlook='Possível melhora do tempo';explanation='A pressão subiu nas últimas 3 horas. Se a elevação persistir, há indicação de tempo mais estável.';}
    else if(trend6!=null&&trend6<=-3){outlook='Instabilidade a acompanhar';explanation='A pressão está relativamente estável em 3 horas, mas caiu em 6 horas. Acompanhe as próximas leituras.';}
    else if(trend6!=null&&trend6>=3){outlook='Possível estabilização';explanation='A pressão está relativamente estável em 3 horas, mas subiu em 6 horas. Acompanhe as próximas leituras.';}
    else if(plausiblePressure(latest.pressureMSL)&&latest.pressureMSL>=1020){outlook='Condição favorável à estabilidade';explanation='Pressão corrigida ao nível do mar elevada e relativamente estável. Não garante céu limpo.';}
    else if(plausiblePressure(latest.pressureMSL)&&latest.pressureMSL<=1005){outlook='Condição favorável à instabilidade';explanation='Pressão corrigida ao nível do mar baixa e relativamente estável. Não confirma chuva.';}
    else{outlook='Sem sinal forte de mudança';explanation='A pressão variou pouco nas últimas 3 horas. Não é possível distinguir sol de chuva apenas com essa informação.';}
    if((trend3<=-2&&trend1!=null&&trend1>=.7)||(trend3>=2&&trend1!=null&&trend1<=-.7)){outlook='Possível mudança de tendência';explanation='A pressão mudou de direção na última hora em relação à variação de 3 horas. É cedo para prever melhora ou instabilidade.';}
  }else if(trend1!=null){
    outlook=trend1<=-.7?'Pressão começando a cair':trend1>=.7?'Pressão começando a subir':'Pressão pouco variável';
    explanation='Sinal preliminar baseado somente na última hora. Aguarde 3 horas de histórico para uma interpretação mais consistente.';
  }else if(basis!=null){outlook='Tendência de curto prazo indisponível';explanation='Existem dados antigos para comparação, mas faltam janelas válidas de 1 ou 3 horas.';}
  return {title,detail,trend1,trend3,trend6,trend12,trend24,outlook,explanation,basis,referenceTs:end,windowMinutes:15,windows:Object.fromEntries(hours.map((h,i)=>[h,{mean:means[i],count:windows[i].results?.[0]?.n||0}]))};
}
async function latestReading(db,id){
  await ensureLiveTable(db);
  const live=await db.prepare('SELECT * FROM sentinela_latest WHERE device_id=?').bind(id).first();
  return live||await db.prepare('SELECT * FROM sentinela_readings WHERE device_id=? ORDER BY ts DESC LIMIT 1').bind(id).first();
}
async function publicWeather(req,db){
  if(req.method!=='GET')return erro('Use GET.',405);
  // Cache isolado, sem cookies ou dados administrativos, para não repetir consultas a cada visitante.
  let cache=null,key=null;
  try{
    cache=typeof caches!=='undefined'?caches.default:null;
    key=new Request(new URL(BASE+'/public-weather',req.url).href);
    if(cache){const hit=await cache.match(key);if(hit)return hit;}
  }catch{cache=null;}
  const {results}=await db.prepare('SELECT id,name FROM sentinela_devices WHERE enabled=1 ORDER BY created_at DESC').all();
  const device=results.find(d=>normName(d.name)===PUBLIC_DEVICE);
  if(!device)return json({available:false},200,{'Cache-Control':'public, max-age=15'});
  const reading=await latestReading(db,device.id);
  if(!reading)return json({available:false},200,{'Cache-Control':'public, max-age=15'});
  const summary=await getPressureSummary(db,device.id,reading);
  const fresh=Date.now()-reading.ts<90000;
  const payload={available:true,fresh,updatedAt:reading.ts,temperature:reading.temperature,humidity:reading.humidity,
    pressure:plausiblePressure(reading.pressure)?reading.pressure:null,
    pressureMSL:plausiblePressure(reading.pressure)&&plausiblePressure(reading.pressureMSL)?reading.pressureMSL:null,
    summary};
  const response=json(payload,200,{'Cache-Control':'public, max-age=15, s-maxage=15'});
  if(cache&&key){try{await cache.put(key,response.clone());}catch{}}
  return response;
}
const WEATHER_LOCATION_TABLE='CREATE TABLE IF NOT EXISTS sentinela_weather_location (id INTEGER PRIMARY KEY CHECK(id=1), name TEXT NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL, timezone TEXT NOT NULL)';
const WEATHER_CACHE_TABLE='CREATE TABLE IF NOT EXISTS sentinela_openmeteo_cache (location_key TEXT PRIMARY KEY,last_attempt INTEGER NOT NULL,last_success INTEGER,payload TEXT,error TEXT)';
const schema = [
  WEATHER_LOCATION_TABLE, WEATHER_CACHE_TABLE,
  LIVE_TABLE,
  'CREATE TABLE IF NOT EXISTS sentinela_devices (id TEXT PRIMARY KEY, name TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL, enabled INTEGER NOT NULL DEFAULT 1)',
  'CREATE TABLE IF NOT EXISTS sentinela_readings (device_id TEXT NOT NULL REFERENCES sentinela_devices(id), ts INTEGER NOT NULL, bucket INTEGER NOT NULL, temperature REAL, humidity REAL, pressure REAL, pressureMSL REAL, dewPoint REAL, heatIndex REAL, trend3h REAL, trend6h REAL, trend24h REAL, motionScore REAL, motionEvents INTEGER, rssi REAL, motionDetected INTEGER, sensorName TEXT, cityName TEXT, PRIMARY KEY(device_id,bucket))',
  'CREATE INDEX IF NOT EXISTS sentinela_readings_ts ON sentinela_readings(device_id,ts DESC)'
];
async function body(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')) throw Error('JSON obrigatório.');
  if (Number(req.headers.get('Content-Length')||0)>4096 || !req.body) throw Error('Corpo inválido.');
  const reader=req.body.getReader(), decoder=new TextDecoder();
  let data='', total=0;
  try { for (;;) {const {done,value}=await reader.read(); if(done)break; total+=value.byteLength;if(total>4096){await reader.cancel();throw Error('Corpo muito grande.');}data+=decoder.decode(value,{stream:true});}data+=decoder.decode(); }
  finally {reader.releaseLock();}
  const obj=JSON.parse(data);if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('Objeto inválido.');return obj;
}
const sameOrigin = req => req.headers.get('Origin')===new URL(req.url).origin;
const short = (v,n) => typeof v==='string'?v.trim().slice(0,n):null;
// Rota do ESP32: mesma chave da estação usada no envio das leituras.
async function wakePoll(req, db) {
  if(req.method!=='POST') return erro('Use POST.',405);
  const token=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  if(!tokenOk(token))return erro('Chave inválida.',401);
  const device=await db.prepare('SELECT id FROM sentinela_devices WHERE token_hash=? AND enabled=1').bind(await hash(token)).first();
  if(!device)return erro('Chave inválida ou dispositivo inativo.',401);
  let d;try{d=await body(req);}catch{return erro('JSON inválido.');}
  if(d.ack!=null&&!idOk(d.ack))return erro('Confirmação inválida.');
  if(d.pcOnline!=null&&typeof d.pcOnline!=='boolean')return erro('pcOnline deve ser booleano.');
  return json(await pollWake(db,device.id,d));
}
async function ingest(req, db) {
  if(req.method!=='POST') return erro('Use POST.',405);
  const token=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  if(!tokenOk(token))return erro('Chave inválida.',401);
  const device=await db.prepare('SELECT id FROM sentinela_devices WHERE token_hash=? AND enabled=1').bind(await hash(token)).first();
  if(!device)return erro('Chave inválida ou dispositivo inativo.',401);
  let d;try{d=await body(req);}catch{return erro('JSON inválido ou acima de 4 KiB.');}
  const values=[];let valid=0;
  for(const [key,range] of Object.entries(campos)){
    const v=d[key];if(v===undefined||v===null){values.push(null);continue;}
    if(typeof v!=='number'||!Number.isFinite(v)||v<range[0]||v>range[1]||(key==='motionEvents'&&!Number.isInteger(v)))return erro('Valor inválido: '+key);
    values.push(v);valid++;
  }
  if(d.motionDetected!==undefined&&d.motionDetected!==null&&typeof d.motionDetected!=='boolean')return erro('motionDetected deve ser booleano.');
  if(!valid&&typeof d.motionDetected!=='boolean')return erro('Nenhuma medição.');
  const ts=Date.now();
  const keys=Object.keys(campos);
  await ensureLiveTable(db);
  const motionDetected=typeof d.motionDetected==='boolean'?Number(d.motionDetected):null;
  const sensorName=short(d.sensorName,50),cityName=short(d.cityName,80);
  const fields=[...keys,'motionDetected','sensorName','cityName'];
  const readings=[...values,motionDetected,sensorName,cityName];
  const sample=Object.fromEntries(fields.map((k,i)=>[k,readings[i]]));
  // A tabela de estado tem somente uma linha por estação e é atualizada a cada envio.
  // O histórico guarda uma amostra por janela de 30 s, ou uma alteração relevante.
  const previous=await db.prepare('SELECT * FROM sentinela_readings WHERE device_id=? ORDER BY ts DESC LIMIT 1').bind(device.id).first();
  const saveHistory=!previous||Math.floor(ts/HISTORY_MS)!==Math.floor(previous.ts/HISTORY_MS)||significantChange(previous,sample);
  const latest=db.prepare('INSERT INTO sentinela_latest (device_id,ts,'+fields.join(',')+') VALUES ('+Array(2+fields.length).fill('?').join(',')+') ON CONFLICT(device_id) DO UPDATE SET ts=excluded.ts,'+fields.map(k=>k+'=excluded.'+k).join(',')+' WHERE excluded.ts>=sentinela_latest.ts').bind(device.id,ts,...readings);
  const writes=[latest];
  if(saveHistory){
    // Chave de 5 s, distinta dos buckets históricos antigos de 60 s.
    writes.push(db.prepare('INSERT INTO sentinela_readings (device_id,ts,bucket,'+fields.join(',')+') VALUES ('+Array(3+fields.length).fill('?').join(',')+') ON CONFLICT(device_id,bucket) DO NOTHING').bind(device.id,ts,Math.floor(ts/LIVE_MS),...readings));
  }
  await db.batch(writes);
  return json({ok:true,receivedAt:ts},202);
}

/* Open-Meteo: snapshot privado no D1, separado do histórico do ESP32. */
const EXTERNAL_TTL=300000;
let locationTableReady=false,weatherCacheReady=false;
async function ensureWeatherLocation(db){
 if(!locationTableReady){await db.prepare(WEATHER_LOCATION_TABLE).run();locationTableReady=true;}
}
async function getWeatherLocation(db){
 if(!db)return DEFAULT_WEATHER_LOCATION;
 await ensureWeatherLocation(db);
 const row=await db.prepare('SELECT name,latitude,longitude,timezone FROM sentinela_weather_location WHERE id=1').first();
 return validateWeatherLocation(row)||DEFAULT_WEATHER_LOCATION;
}
async function saveWeatherLocation(db,location){
 await ensureWeatherLocation(db);
 await db.prepare('INSERT INTO sentinela_weather_location (id,name,latitude,longitude,timezone) VALUES (1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,latitude=excluded.latitude,longitude=excluded.longitude,timezone=excluded.timezone').bind(location.name,location.latitude,location.longitude,location.timezone).run();
}
async function externalJSON(url){
 const r=await fetch(url,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok){const e=Error('Open-Meteo HTTP '+r.status);e.weatherCode='http_'+r.status;throw e;}
 try{return await r.json();}catch{const e=Error('JSON inválido');e.weatherCode='invalid_response';throw e;}
}
const weatherError=e=>e?.weatherCode||(e?.name==='TimeoutError'||e?.name==='AbortError'?'timeout':'network');
async function queryWeather(location){
 let data;
 try{data=normalizeOpenMeteo(await externalJSON(weatherURL(location)));}
 catch(e){data={ok:false,error:weatherError(e)};}
 // Uma solicitação reduzida atende mesmo se um campo ou a previsão horária for rejeitado.
 // Não repetir quando houver limite ou indisponibilidade de rede.
 if(!data.ok&&['http_400','invalid_response','no_current_data'].includes(data.error)){
  try{data=normalizeOpenMeteo(await externalJSON(weatherURL(location,true)));}
  catch(e){data={ok:false,error:weatherError(e)};}
 }
 return data;
}
const modelMemory=new Map(),modelPending=new Map();
const keyOf=location=>location.latitude+','+location.longitude;
function rememberWeather(key,value){
 modelMemory.set(key,value);if(modelMemory.size>8)modelMemory.delete(modelMemory.keys().next().value);
}
async function readWeatherCache(db,key){
 let record=modelMemory.get(key)||null;
 if(!db)return record;
 try{
  if(!weatherCacheReady){await db.prepare(WEATHER_CACHE_TABLE).run();weatherCacheReady=true;}
  const row=await db.prepare('SELECT last_attempt,last_success,payload,error FROM sentinela_openmeteo_cache WHERE location_key=?').bind(key).first();
  if(row&&(!record||row.last_attempt>=record.lastAttempt)){
   const payload=row.payload?JSON.parse(row.payload):null;
   record={lastAttempt:row.last_attempt,lastSuccess:row.last_success,payload,error:row.error};rememberWeather(key,record);
  }
 }catch(e){console.log('Sentinela Open-Meteo: cache indisponível',e?.name);}
 return record;
}
async function writeWeatherCache(db,key,record,success){
 rememberWeather(key,record);if(!db)return;
 try{
  if(!weatherCacheReady){await db.prepare(WEATHER_CACHE_TABLE).run();weatherCacheReady=true;}
  await db.prepare('INSERT INTO sentinela_openmeteo_cache (location_key,last_attempt,last_success,payload,error) VALUES (?,?,?,?,?) ON CONFLICT(location_key) DO UPDATE SET last_attempt=excluded.last_attempt,last_success=MAX(COALESCE(sentinela_openmeteo_cache.last_success,0),COALESCE(excluded.last_success,0)),payload=COALESCE(excluded.payload,sentinela_openmeteo_cache.payload),error=excluded.error WHERE excluded.last_attempt>=sentinela_openmeteo_cache.last_attempt').bind(key,record.lastAttempt,record.lastSuccess||null,success?JSON.stringify(record.payload):null,record.error||null).run();
 }catch(e){console.log('Sentinela Open-Meteo: falha ao salvar consulta',e?.name);}
}
function weatherResponse(record,location){
 const payload=record?.payload;
 const now=Date.now(),reading=payload?.reading||null;
 const stale=!!reading&&(!!record.error||now-reading.ts>5400000);
 return {ok:!!reading,reading,forecast:payload?.forecast||[],location,checkedAt:record?.lastSuccess||null,lastAttempt:record?.lastAttempt||null,nextSyncAt:record?.lastAttempt?record.lastAttempt+EXTERNAL_TTL:null,stale,error:record?.error||(!reading?'no_current_data':null),source:'server'};
}
async function modelWeather(db,location,force=false){
 const key=keyOf(location);
 if(modelPending.has(key))return weatherResponse(await modelPending.get(key),location);
 const before=await readWeatherCache(db,key);
 if(before&&Date.now()-before.lastAttempt<(force?60000:EXTERNAL_TTL))return weatherResponse(before,location);
 if(!modelPending.has(key)){
  const pending=(async()=>{
   const attempt=Date.now(),data=await queryWeather(location),success=data.ok===true;
   const record={lastAttempt:attempt,lastSuccess:success?Date.now():before?.lastSuccess||null,payload:success?data:before?.payload||null,error:success?null:data.error||'invalid_response'};
   await writeWeatherCache(db,key,record,success);
   console.log('Sentinela Open-Meteo: '+(success?'sincronizado':record.error));
   return record;
  })();
  modelPending.set(key,pending);
 }
 try{return weatherResponse(await modelPending.get(key),location);}finally{modelPending.delete(key);}
}
export async function scheduledWeather(db){
 if(!db)return;
 try{await modelWeather(db,await getWeatherLocation(db),true);}
 catch(e){console.log('Sentinela Open-Meteo: erro de sincronização',e?.name);}
}

export async function sentinelaCloud(req,env,autorizado) {
  const url=new URL(req.url), path=url.pathname, method=req.method;
  if(url.protocol!=='https:')return erro('Use HTTPS.',403);
  if(path===BASE+'/api/ingest'){
    if(!env.SENTINELA_DB)return erro('Serviço ainda não configurado.',503);
    try{return await ingest(req,env.SENTINELA_DB);}catch{return erro('Armazenamento indisponível.',503);}
  }
  if(path===BASE+'/api/wake'){
    if(!env.SENTINELA_DB)return erro('Serviço ainda não configurado.',503);
    try{return await wakePoll(req,env.SENTINELA_DB);}catch{return erro('Armazenamento indisponível.',503);}
  }
  if(path===BASE+'/public-weather'){
    if(!env.SENTINELA_DB)return erro('Estação indisponível.',503);
    try{return await publicWeather(req,env.SENTINELA_DB);}catch{return erro('Estação indisponível.',503);}
  }
  // Login do admin já existente; não há senha ou token em código público.
  if(!autorizado(req,env))return new Response('Sentinela Cloud — acesso restrito.',{status:401,headers:{...hdr,'Content-Type':'text/plain; charset=utf-8','WWW-Authenticate':'Basic realm="Sentinela Cloud", charset="UTF-8"'}});
  if(path===BASE||path===BASE+'/'){
    if(method!=='GET'&&method!=='HEAD')return erro('Método inválido.',405);
    return new Response(method==='HEAD'?null:painel,{headers:{...hdr,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}});
  }
  if(!path.startsWith(BASE+'/api/'))return erro('Não encontrado.',404);
  if(method==='POST'&&!sameOrigin(req))return erro('Origem não permitida.',403);
  if(path===BASE+'/api/open-meteo/places'&&method==='GET'){
    const q=(url.searchParams.get('q')||'').trim(),country=(url.searchParams.get('country')||'').toUpperCase();
    if(q.length<2||q.length>100||(country&&!/^[A-Z]{2}$/.test(country)))return erro('Informe um município válido.');
    try{return json({ok:true,locations:normalizeLocations(await externalJSON(geocodingURL(q,country)),validateWeatherLocation)});}
    catch{return erro('Busca Open-Meteo temporariamente indisponível.',503);}
  }
  if(path===BASE+'/api/open-meteo'&&method==='GET'){
    try{return json(await modelWeather(env.SENTINELA_DB,await getWeatherLocation(env.SENTINELA_DB),url.searchParams.get('refresh')==='1'));}
    catch{return erro('Não foi possível obter a localização configurada.',503);}
  }
  const db=env.SENTINELA_DB;
  if(!db)return erro('Crie o banco D1 e vincule SENTINELA_DB ao Worker.',503);
  try {
    if(path===BASE+'/api/open-meteo/location'&&method==='GET')return json({ok:true,location:await getWeatherLocation(db)});
    if(path===BASE+'/api/open-meteo/location'&&method==='POST'){
      let d;try{d=await body(req);}catch{return erro('JSON inválido.');}
      const location=d.reset===true?DEFAULT_WEATHER_LOCATION:validateWeatherLocation(d.location);
      if(!location)return erro('Localização inválida.');
      await saveWeatherLocation(db,location);
      return json({ok:true,location});
    }
    if(path===BASE+'/api/rain'&&['GET','POST'].includes(method)){
      let d={};if(method==='POST'){try{d=await body(req);}catch{return erro('JSON inválido.');}}
      const id=method==='GET'?url.searchParams.get('device'):d.device;
      if(!idOk(id))return erro('Estação inválida.');
      const action=method==='GET'?'overview':d.operation;
      if(!['overview','record','train'].includes(action)||method==='POST'&&action==='overview')return erro('Ação inválida.');
      const result=await rainAPI(db,id,action,d);
      return json(result,result.ok?200:400);
    }
    if(path===BASE+'/api/setup'&&method==='POST'){
      await db.batch(schema.map(s=>db.prepare(s)));return json({ok:true});
    }
    if(path===BASE+'/api/devices'&&method==='GET'){
      // Estações revogadas ficam fora da seleção normal; o arquivo continua consultável explicitamente.
      const includeDisabled=url.searchParams.get('includeDisabled')==='1';
      const {results}=await db.prepare('SELECT d.id,d.name,d.enabled,d.created_at,(SELECT MAX(r.ts) FROM sentinela_readings r WHERE r.device_id=d.id) last_seen FROM sentinela_devices d '+(includeDisabled?'':'WHERE d.enabled=1 ')+'ORDER BY d.enabled DESC,last_seen DESC,d.created_at DESC,d.id ASC').all();
      return json({devices:results});
    }
    if(path===BASE+'/api/devices'&&method==='POST'){
      let d;try{d=await body(req);}catch{return erro('JSON inválido.');}
      const name=short(d.name,80);if(!name)return erro('Informe o nome.');
      const id=random(12),token=random(32);
      await db.prepare('INSERT INTO sentinela_devices (id,name,token_hash,created_at) VALUES (?,?,?,?)').bind(id,name,await hash(token),Date.now()).run();
      return json({id,name,token},201);
    }
    if(path===BASE+'/api/revoke'&&method==='POST'){
      let d;try{d=await body(req);}catch{return erro('JSON inválido.');}
      if(!idOk(d.id))return erro('Dispositivo inválido.');
      await db.prepare('UPDATE sentinela_devices SET enabled=0 WHERE id=?').bind(d.id).run();return json({ok:true});
    }
    if(path===BASE+'/api/computer'&&['GET','POST'].includes(method)){
      let d={};if(method==='POST'){try{d=await body(req);}catch{return erro('JSON inválido.');}}
      const id=method==='GET'?url.searchParams.get('device'):d.device;
      if(!idOk(id))return erro('Estação inválida.');
      if(!await db.prepare('SELECT id FROM sentinela_devices WHERE id=? AND enabled=1').bind(id).first())return erro('Estação ativa não encontrada.',404);
      if(method==='GET')return json(await wakeStatus(db,id));
      if(!(await wakeStatus(db,id)).ready)return erro('O ESP32 não está pronto para ligar o PC. Confira o firmware e a conexão.',409);
      return json(await requestWake(db,id,random(12)),202);
    }
    if(path===BASE+'/api/network'&&method==='GET'){
      const id=url.searchParams.get('device'),hours=Number(url.searchParams.get('hours')||24);
      if(!idOk(id)||![24,168].includes(hours))return erro('Parâmetros inválidos.');
      const device=await db.prepare('SELECT id,name,enabled FROM sentinela_devices WHERE id=? AND enabled=1').bind(id).first();
      if(!device)return erro('Estação ativa não encontrada.',404);
      return json(await networkOverview(db,device,await latestReading(db,id),hours));
    }
    if(path===BASE+'/api/readings'&&method==='GET'){
      const id=url.searchParams.get('device'),days=Number(url.searchParams.get('days')||1);
      if(!idOk(id)||![1/24,3/24,6/24,12/24,1,7,30].includes(days))return erro('Parâmetros inválidos.');
      const device=await db.prepare('SELECT id,name,enabled FROM sentinela_devices WHERE id=?').bind(id).first();if(!device)return erro('Dispositivo não encontrado.',404);
      const latest=await latestReading(db,id);
      if(url.searchParams.get('live')==='1')return json({device,latest});
      const now=Date.now();
      const requestedEnd=url.searchParams.get('end');
      const end=requestedEnd===null?now:Math.min(Number(requestedEnd),now);
      if(!Number.isSafeInteger(end)||end<0)return erro('Data inválida.');
      const since=end-days*86400000;
      // Última hora: registros individuais. Períodos maiores são agregados.
      const interval=days===1/24?0:days<=6/24?60000:days===12/24?120000:days===1?300000:days===7?900000:3600000;
      const validP='pressure BETWEEN 850 AND 1100';
      const validMSL=validP+' AND pressureMSL BETWEEN 850 AND 1100';
      const metrics=['temperature','humidity','motionScore'];
      const aggregation=metrics.flatMap(k=>['AVG('+k+') '+k,'MIN('+k+') '+k+'Min','MAX('+k+') '+k+'Max','COUNT('+k+') '+k+'Count']).join(', ');
      const pressureAggregate=[['pressure',validP],['pressureMSL',validMSL]].flatMap(([k,p])=>{const col='CASE WHEN '+p+' THEN '+k+' END';return ['AVG('+col+') '+k,'MIN('+col+') '+k+'Min','MAX('+col+') '+k+'Max','COUNT('+col+') '+k+'Count'];}).join(', ');
      const raw='SELECT ts,temperature,humidity,pressure AS pressureRaw,CASE WHEN '+validP+' THEN pressure END pressure,CASE WHEN '+validMSL+' THEN pressureMSL END pressureMSL,dewPoint,heatIndex,motionScore,motionDetected,rssi,1 sampleCount,CASE WHEN pressure IS NOT NULL AND NOT ('+validP+') THEN 1 ELSE 0 END invalidPressureCount FROM sentinela_readings WHERE device_id=? AND ts>=? AND ts<=? ORDER BY ts LIMIT 1000';
      const grouped='SELECT MAX(ts) ts, MIN(ts) firstTs, COUNT(*) sampleCount, '+aggregation+', '+pressureAggregate+', SUM(CASE WHEN pressure IS NOT NULL AND NOT ('+validP+') THEN 1 ELSE 0 END) invalidPressureCount, AVG(dewPoint) dewPoint, AVG(heatIndex) heatIndex, MAX(motionDetected) motionDetected, AVG(rssi) rssi FROM sentinela_readings WHERE device_id=? AND ts>=? AND ts<=? GROUP BY CAST(ts / ? AS INTEGER) ORDER BY ts LIMIT 1000';
      const statement=db.prepare(interval?grouped:raw);
      const {results}=await (interval?statement.bind(id,since,end,interval):statement.bind(id,since,end)).all();
      const pressureSummary=await getPressureSummary(db,id,latest,true);
      return json({device,latest,history:results,days,interval,windowStart:since,windowEnd:end,pressureSummary});
    }
    return erro('Não encontrado ou método inválido.',404);
  }catch(e){console.log('Sentinela Cloud: falha de banco',e?.name);return erro('Banco indisponível ou não inicializado. Use a opção Inicializar banco.',503);}
}




