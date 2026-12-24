import { painel } from './sentinela-ui.js';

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
const schema = [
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
  await db.prepare('INSERT INTO sentinela_readings (device_id,ts,bucket,'+keys.join(',')+',motionDetected,sensorName,cityName) VALUES ('+Array(3+keys.length+3).fill('?').join(',')+') ON CONFLICT(device_id,bucket) DO NOTHING').bind(device.id,ts,Math.floor(ts/60000),...values,typeof d.motionDetected==='boolean'?Number(d.motionDetected):null,short(d.sensorName,50),short(d.cityName,80)).run();
  return json({ok:true,receivedAt:ts},202);
}
export async function sentinelaCloud(req,env,autorizado) {
  const url=new URL(req.url), path=url.pathname, method=req.method;
  if(url.protocol!=='https:')return erro('Use HTTPS.',403);
  if(path===BASE+'/api/ingest'){
    if(!env.SENTINELA_DB)return erro('Serviço ainda não configurado.',503);
    try{return await ingest(req,env.SENTINELA_DB);}catch{return erro('Armazenamento indisponível.',503);}
  }
  // Login do admin já existente; não há senha ou token em código público.
  if(!autorizado(req,env))return new Response('Sentinela Cloud — acesso restrito.',{status:401,headers:{...hdr,'Content-Type':'text/plain; charset=utf-8','WWW-Authenticate':'Basic realm="Sentinela Cloud", charset="UTF-8"'}});
  if(path===BASE||path===BASE+'/'){
    if(method!=='GET'&&method!=='HEAD')return erro('Método inválido.',405);
    return new Response(method==='HEAD'?null:painel,{headers:{...hdr,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}});
  }
  if(!path.startsWith(BASE+'/api/'))return erro('Não encontrado.',404);
  if(method==='POST'&&!sameOrigin(req))return erro('Origem não permitida.',403);
  const db=env.SENTINELA_DB;
  if(!db)return erro('Crie o banco D1 e vincule SENTINELA_DB ao Worker.',503);
  try {
    if(path===BASE+'/api/setup'&&method==='POST'){
      await db.batch(schema.map(s=>db.prepare(s)));return json({ok:true});
    }
    if(path===BASE+'/api/devices'&&method==='GET'){
      const {results}=await db.prepare('SELECT d.id,d.name,d.enabled,d.created_at,(SELECT MAX(r.ts) FROM sentinela_readings r WHERE r.device_id=d.id) last_seen FROM sentinela_devices d ORDER BY d.created_at DESC').all();return json({devices:results});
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
    if(path===BASE+'/api/readings'&&method==='GET'){
      const id=url.searchParams.get('device'),days=Number(url.searchParams.get('days')||1);
      if(!idOk(id)||![1,7,30].includes(days))return erro('Parâmetros inválidos.');
      const device=await db.prepare('SELECT id,name,enabled FROM sentinela_devices WHERE id=?').bind(id).first();if(!device)return erro('Dispositivo não encontrado.',404);
      const latest=await db.prepare('SELECT * FROM sentinela_readings WHERE device_id=? ORDER BY ts DESC LIMIT 1').bind(id).first();
      const interval=days===1?300000:days===7?900000:3600000;
      const since=Date.now()-days*86400000;
      const {results}=await db.prepare('SELECT MAX(ts) ts, AVG(temperature) temperature, AVG(humidity) humidity, AVG(pressure) pressure, AVG(pressureMSL) pressureMSL, AVG(dewPoint) dewPoint, AVG(heatIndex) heatIndex, AVG(motionScore) motionScore, MAX(motionDetected) motionDetected, AVG(rssi) rssi FROM sentinela_readings WHERE device_id=? AND ts>=? GROUP BY CAST(ts / ? AS INTEGER) ORDER BY ts LIMIT 1000').bind(id,since,interval).all();
      return json({device,latest,history:results,days,interval});
    }
    return erro('Não encontrado ou método inválido.',404);
  }catch(e){console.log('Sentinela Cloud: falha de banco',e?.name);return erro('Banco indisponível ou não inicializado. Use a opção Inicializar banco.',503);}
}
