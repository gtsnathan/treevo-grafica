// Monitoramento passivo com os registros que o ESP32 já transmite.
// Nunca inferir o estado do PC, do fornecimento elétrico ou da LAN de uma ausência de amostras.
export const NETWORK_GAP_MS=10*60*1000;
const MAX_GAPS=30;
export async function networkOverview(db,device,latest,hours,now=Date.now()){
 const since=now-hours*3600000,id=device.id;
 // Inclui a última transmissão conhecida na janela, mesmo que ainda não tenha sido inserida no histórico.
 const latestTs=Number.isSafeInteger(latest?.ts)&&latest.ts<=now?latest.ts:null;
 const stats=await db.prepare('SELECT COUNT(*) samples, MIN(ts) first, MAX(ts) last, AVG(rssi) meanRssi, MIN(rssi) minRssi, MAX(rssi) maxRssi FROM sentinela_readings WHERE device_id=? AND ts>=? AND ts<=?').bind(id,since,now).first();
 // Um ponto anterior à janela permite mostrar uma recuperação que ocorreu dentro da janela.
 const previous=await db.prepare('SELECT ts FROM sentinela_readings WHERE device_id=? AND ts<? ORDER BY ts DESC LIMIT 1').bind(id,since).first();
 const q=`WITH points AS (
   SELECT ts FROM sentinela_readings WHERE device_id=? AND ts>=? AND ts<=?
   UNION SELECT ? WHERE ? IS NOT NULL
   UNION SELECT ? WHERE ? IS NOT NULL AND ? >= ? AND ? <= ?
 ), steps AS (SELECT ts, LAG(ts) OVER (ORDER BY ts) prior FROM points),
 gaps AS (SELECT prior,ts,ts-prior duration FROM steps WHERE prior IS NOT NULL AND ts>=? AND ts-prior>=?)
 SELECT prior,ts,duration,COUNT(*) OVER() total FROM gaps ORDER BY ts DESC LIMIT ?`;
 const before=Number.isSafeInteger(previous?.ts)?previous.ts:null;
 const {results}=await db.prepare(q).bind(id,since,now,before,before,latestTs,latestTs,latestTs,since,latestTs,now,since,NETWORK_GAP_MS,MAX_GAPS).all();
 const gaps=results.map(row=>({lastTransmission:row.prior,nextTransmission:row.ts,durationMs:row.duration}));
 return {ok:true,device:{id:device.id,name:device.name,enabled:device.enabled},hours,since,checkedAt:now,thresholdMs:NETWORK_GAP_MS,
  latest:latestTs===null?null:{ts:latestTs,rssi:Number.isFinite(latest.rssi)?latest.rssi:null},
  stats:{samples:stats?.samples||0,first:stats?.first??null,last:stats?.last??null,meanRssi:stats?.meanRssi??null,minRssi:stats?.minRssi??null,maxRssi:stats?.maxRssi??null},
  gapCount:results[0]?.total||0,gaps,
  ongoing:latestTs!==null&&now-latestTs>=NETWORK_GAP_MS?{lastTransmission:latestTs,durationMs:now-latestTs}:null,
  capabilities:{espTelemetry:true,computerStatus:false,lanInventory:false,wakeOnLan:false}};
}
