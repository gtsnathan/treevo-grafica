// Ligar o computador pela rede (Wake-on-LAN), com o ESP32 como intermediário.
// O servidor só guarda o pedido "ligar". MAC e IP do PC ficam apenas no firmware.
export const WAKE_TTL_MS=5*60*1000;   // pedido não atendido vence, para não ligar o PC horas depois
export const PC_FRESH_MS=2*60*1000;   // validade da última verificação do PC
const TABLE='CREATE TABLE IF NOT EXISTS sentinela_wake (device_id TEXT PRIMARY KEY REFERENCES sentinela_devices(id), command_id TEXT, requested_at INTEGER, sent_at INTEGER, polled_at INTEGER, pc_online INTEGER, pc_checked_at INTEGER)';
const ready=new WeakSet();
async function ensure(db){if(!ready.has(db)){await db.prepare(TABLE).run();ready.add(db);}}
const row=(db,id)=>db.prepare('SELECT * FROM sentinela_wake WHERE device_id=?').bind(id).first();
const pending=(r,now)=>!!r?.command_id&&r.sent_at==null&&now-r.requested_at<WAKE_TTL_MS;

// Painel: situação atual do computador e do último pedido.
export async function wakeStatus(db,id,now=Date.now()){
 await ensure(db);
 const r=await row(db,id);
 const command=!r?.command_id?null:{requestedAt:r.requested_at,sentAt:r.sent_at??null,state:r.sent_at!=null?'sent':pending(r,now)?'pending':'expired'};
 return {ok:true,checkedAt:now,
  ready:!!r?.polled_at&&now-r.polled_at<PC_FRESH_MS,polledAt:r?.polled_at??null,
  pcOnline:r?.pc_online==null||now-r.pc_checked_at>=PC_FRESH_MS?null:r.pc_online===1,command};
}
// Painel: registra um pedido. Repetir o clique não cria outro enquanto o primeiro estiver pendente.
export async function requestWake(db,id,commandId,now=Date.now()){
 await ensure(db);
 await db.prepare('INSERT INTO sentinela_wake (device_id,command_id,requested_at) VALUES (?,?,?) ON CONFLICT(device_id) DO UPDATE SET command_id=excluded.command_id,requested_at=excluded.requested_at,sent_at=NULL WHERE sentinela_wake.command_id IS NULL OR sentinela_wake.sent_at IS NOT NULL OR sentinela_wake.requested_at<=?').bind(id,commandId,now,now-WAKE_TTL_MS).run();
 return wakeStatus(db,id,now);
}
// ESP32: confirma o pedido já executado, informa o PC e recebe o pedido pendente, se houver.
export async function pollWake(db,id,{ack=null,pcOnline=null},now=Date.now()){
 await ensure(db);
 const pc=typeof pcOnline==='boolean'?Number(pcOnline):null;
 await db.prepare('INSERT INTO sentinela_wake (device_id,polled_at,pc_online,pc_checked_at) VALUES (?,?,?,?) ON CONFLICT(device_id) DO UPDATE SET polled_at=excluded.polled_at,pc_online=excluded.pc_online,pc_checked_at=excluded.pc_checked_at,sent_at=CASE WHEN command_id=? AND sent_at IS NULL THEN ? ELSE sent_at END').bind(id,now,pc,pc===null?null:now,ack,now).run();
 const r=await row(db,id);
 return {ok:true,wake:pending(r,now)?r.command_id:null};
}
