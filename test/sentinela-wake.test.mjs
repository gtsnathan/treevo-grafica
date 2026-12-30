import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {sentinelaCloud} from '../src/sentinela-cloud.js';
import {wakeStatus,requestWake,pollWake,WAKE_TTL_MS,PC_FRESH_MS} from '../src/sentinela-wake.js';
const id='a'.repeat(24),off='b'.repeat(24),token='c'.repeat(64),offToken='d'.repeat(64);
const sha=s=>createHash('sha256').update(s).digest('hex');
const sqlite=new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE sentinela_devices(id TEXT PRIMARY KEY,name TEXT,token_hash TEXT,enabled INTEGER)');
sqlite.prepare('INSERT INTO sentinela_devices VALUES(?,?,?,?)').run(id,'Ativa',sha(token),1);
sqlite.prepare('INSERT INTO sentinela_devices VALUES(?,?,?,?)').run(off,'Inativa',sha(offToken),0);
const db={prepare(sql){const st=sqlite.prepare(sql);let a=[];const w={bind(...v){a=v;return w;},async run(){return st.run(...a);},async first(){return st.get(...a)||null;},async all(){return {results:st.all(...a)};}};return w;}};
const env={SENTINELA_DB:db},origin='https://example.com',base=origin+'/sentinela-cloud/api/';
const post=(path,data,headers={})=>new Request(base+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
const admin=()=>true,anon=()=>false;
const esp=(data,t=token)=>sentinelaCloud(post('wake',data,{Authorization:'Bearer '+t}),env,anon);
const click=(auth=admin,o=origin,device=id)=>sentinelaCloud(post('computer',{device},{Origin:o}),env,auth);
// Permissões
assert.equal((await click(anon)).status,401);
assert.equal((await click(admin,'https://outro.com')).status,403);
assert.equal((await click(admin,origin,off)).status,404);
assert.equal((await esp({},'e'.repeat(64))).status,401);
assert.equal((await esp({},offToken)).status,401);
assert.equal((await esp({ack:'x'})).status,400);
assert.equal((await esp({pcOnline:1})).status,400);
// Sem ESP32 atualizado o botão não promete nada
assert.equal((await click()).status,409);
assert.equal((await (await esp({pcOnline:false})).json()).wake,null);
// Ciclo completo
let r=await click();assert.equal(r.status,202);assert.equal((await r.json()).command.state,'pending');
const first=(await (await esp({pcOnline:false})).json()).wake;assert.match(first,/^[a-f0-9]{24}$/);
await click();assert.equal((await (await esp({pcOnline:false})).json()).wake,first);
assert.equal((await (await esp({ack:first,pcOnline:false})).json()).wake,null);
r=await (await sentinelaCloud(new Request(base+'computer?device='+id),env,admin)).json();
assert.equal(r.command.state,'sent');assert.equal(r.pcOnline,false);
await esp({ack:first,pcOnline:true});assert.equal((await wakeStatus(db,id)).pcOnline,true);
await click();const second=(await (await esp({ack:first})).json()).wake;assert.match(second,/^[a-f0-9]{24}$/);assert.notEqual(second,first);
// Vencimento
const t=Date.now()+1e7;
await pollWake(db,id,{ack:second},t);await requestWake(db,id,'f'.repeat(24),t);
assert.equal((await pollWake(db,id,{},t+WAKE_TTL_MS)).wake,null);
assert.equal((await wakeStatus(db,id,t+WAKE_TTL_MS)).command.state,'expired');
assert.equal((await wakeStatus(db,id,t+WAKE_TTL_MS+PC_FRESH_MS)).ready,false);
console.log('PASS: auth, CSRF, one pending request, acknowledgement, no repeat, expiry and computer status.');
