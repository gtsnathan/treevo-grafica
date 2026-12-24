export const painel = String.raw`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Sentinela Cloud</title>
<style>
:root{color-scheme:dark;--bg:#0b1315;--panel:#121e22;--line:#26383d;--ink:#e9f2ef;--muted:#92a5a5;--mint:#a5e6c4;--amber:#e8b77b;--blue:#81b6de}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,sans-serif}button,input,select{font:inherit;color:inherit}button,select,input{border:1px solid var(--line);border-radius:8px;background:#17262a;padding:10px 13px}button{cursor:pointer}button:hover{border-color:var(--mint)}button:disabled{opacity:.45;cursor:not-allowed}button.primary{background:var(--mint);color:#10271e;border-color:var(--mint);font-weight:750}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--mint);outline-offset:3px}[hidden]{display:none!important}
.wrap{max-width:1320px;margin:auto;padding:0 28px}header{border-bottom:1px solid var(--line);padding:18px 0}.top{display:flex;align-items:center;gap:14px}.mark{width:41px;height:41px;border:1px solid #477a65;border-radius:12px;display:grid;place-items:center;background:#172e25;font-size:23px;color:var(--mint)}.brand{font-size:19px;font-weight:750;letter-spacing:-.4px}.private{font-size:12px;color:var(--muted)}.top .right{margin-left:auto}.status{display:flex;align-items:center;gap:9px;font-size:13px;color:var(--muted)}.dot{width:8px;height:8px;border-radius:50%;background:#778889}.online .dot{background:#88e3aa;box-shadow:0 0 10px #88e3aa55}.offline .dot{background:var(--amber)}
main{padding:32px 0 55px}.hero{display:flex;align-items:end;justify-content:space-between;gap:18px;margin-bottom:24px;flex-wrap:wrap}h1{font-size:clamp(27px,4vw,40px);line-height:1.15;letter-spacing:-1.5px;margin:0 0 7px}h2{font-size:17px;margin:0;font-weight:650}p{margin:0}.muted,small{color:var(--muted)}.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.card{background:var(--panel);border:1px solid var(--line);border-radius:13px;padding:20px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}.metric .label{color:var(--muted);font-size:13px}.metric .value{font-size:clamp(25px,3vw,36px);line-height:1.2;font-weight:680;letter-spacing:-1px;margin:12px 0 5px;font-variant-numeric:tabular-nums}.metric .unit{font-size:15px;font-weight:500;color:var(--muted);letter-spacing:0}.metric .hint{font-size:12px;color:var(--muted);min-height:18px}.section-title{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}.charts{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}.chart{display:block;width:100%;height:250px;margin-top:10px;touch-action:pan-y;border-radius:10px}.chart-stats{font-size:12px;color:var(--muted);margin-top:9px;line-height:1.6;font-variant-numeric:tabular-nums}.charts .card{background:linear-gradient(155deg,#18262a 0%,var(--panel) 75%)}.section{margin-bottom:16px}.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row input{flex:1;min-width:170px}.notice{padding:14px 16px;background:#2b241b;border:1px solid #69533a;border-radius:8px;color:#f4d2ab;margin:0 0 15px}.empty{padding:40px 20px;text-align:center}.empty h2{font-size:22px;margin:0 0 8px}.token{margin-top:12px;padding:12px;background:#0b1315;border-radius:8px;overflow-wrap:anywhere;color:var(--mint);font-family:monospace}.detail{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.detail div{border-bottom:1px solid var(--line);padding:10px 0}.detail strong{display:block;font-size:17px}.forecast{border-left:3px solid var(--mint)}.forecast p{margin-top:7px}.foot{font-size:12px;color:var(--muted);margin-top:20px}#error{white-space:pre-wrap}
@media(max-width:850px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.charts{grid-template-columns:1fr}.wrap{padding:0 18px}}@media(max-width:480px){.wrap{padding:0 12px}.card{padding:15px}.grid{gap:8px}.detail{grid-template-columns:1fr 1fr}.metric .value{font-size:25px}.top{gap:9px}.brand{font-size:17px}.controls{width:100%}.controls select{flex:1;max-width:100%}}
</style></head><body>
<header><div class="wrap top"><div class="mark" aria-hidden="true">◉</div><div><div class="brand">Sentinela Cloud</div><div class="private">Área privada · Treevo</div></div><div class="right status" id="status"><span class="dot"></span><span id="statusText">Conectando…</span></div></div></header>
<main class="wrap">
<div class="hero"><div><h1>Monitoramento ambiental</h1><p class="muted" id="updated">Aguardando dados do dispositivo.</p></div><div class="controls"><label for="device" class="muted">Estação</label><select id="device"><option value="">Nenhuma estação</option></select><button id="refresh">Atualizar</button></div></div>
<div id="error" class="notice" role="status" hidden></div>
<section id="empty" class="card section empty"><h2>Nenhuma medição ainda</h2><p class="muted">Cadastre uma estação e configure a chave no ESP32 para começar a receber dados reais.</p></section>
<section id="data" hidden>
<div class="grid">
<div class="card metric"><div class="label">Temperatura</div><div class="value" id="temperature">—</div><div class="hint" id="heatHint">Sensação térmica —</div></div>
<div class="card metric"><div class="label">Umidade</div><div class="value" id="humidity">—</div><div class="hint" id="dewHint">Ponto de orvalho —</div></div>
<div class="card metric"><div class="label">Pressão atmosférica</div><div class="value" id="pressure">—</div><div class="hint" id="pressureHint">Pressão local —</div></div>
<div class="card metric"><div class="label">Movimento estimado</div><div class="value" id="movement">—</div><div class="hint" id="motionHint">Estimativa por Wi-Fi</div></div>
</div>
<div class="card section forecast"><h2 id="weather">Tendência atmosférica</h2><p class="muted" id="weatherDetail">Aguardando histórico suficiente.</p></div>
<div class="section-title"><h2>Histórico de medições</h2><div class="controls"><label for="days" class="muted">Período</label><select id="days"><option value="0.041666666666666664">Última hora</option><option value="1">24 horas</option><option value="7">7 dias</option><option value="30">30 dias</option></select><button id="csv">Exportar CSV</button></div></div>
<div class="charts">
<div class="card"><h2>Temperatura · °C</h2><canvas class="chart" id="chartTemp" role="img" aria-label="Histórico de temperatura"></canvas><div class="chart-stats" id="statsTemp">Sem dados</div></div>
<div class="card"><h2>Umidade · %</h2><canvas class="chart" id="chartHum" role="img" aria-label="Histórico de umidade"></canvas><div class="chart-stats" id="statsHum">Sem dados</div></div>
<div class="card"><h2 id="pressureChartLabel">Pressão · hPa</h2><canvas class="chart" id="chartPress" role="img" aria-label="Histórico de pressão"></canvas><div class="chart-stats" id="statsPress">Sem dados</div></div>
<div class="card"><h2>Intensidade de movimento</h2><canvas class="chart" id="chartMotion" role="img" aria-label="Histórico de movimento"></canvas><div class="chart-stats" id="statsMotion">Sem dados</div></div>
</div>
<div class="card section"><h2>Diagnóstico da estação</h2><div class="detail"><div><small>Sensor</small><strong id="sensor">—</strong></div><div><small>Sinal Wi-Fi</small><strong id="rssi">—</strong></div><div><small>Variação de pressão em 3h</small><strong id="trend3">—</strong></div><div><small>Variação em 6h</small><strong id="trend6">—</strong></div><div><small>Variação em 24h</small><strong id="trend24">—</strong></div><div><small>Eventos desde o reinício</small><strong id="events">—</strong></div></div></div>
</section>
<section class="card section"><div class="section-title"><h2>Gerenciar estações</h2><button id="setup">Inicializar banco</button></div><div class="row"><label for="newName" class="muted">Nome</label><input id="newName" maxlength="80" placeholder="Ex.: Estação do sítio"><button class="primary" id="create">Cadastrar ESP32</button></div>
<div id="tokenBox" hidden><p class="muted" style="margin-top:12px">Copie a chave agora. Ela será exibida apenas uma vez.</p><div class="token" id="token"></div><div class="row" style="margin-top:10px"><button id="copy">Copiar chave</button><button id="hideToken">Ocultar chave</button></div></div>
<div class="row" style="margin-top:17px"><button id="revoke" disabled>Desativar chave da estação selecionada</button><small>Os dados anteriores serão preservados.</small></div>
</section>
<p class="foot">Dados do seu ESP32, armazenados na Cloudflare. Tendências meteorológicas são indicativas; presença por Wi-Fi não equivale a contagem confiável de pessoas.</p>
</main>
<script>
'use strict';
const $=id=>document.getElementById(id), BASE='/sentinela-cloud/api/';
let devices=[], history=[], current=null, pressureSummary=null, loading=false, pending=false, listReady=false;const hover={};
const fmt=(n,d=1)=>typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const unit=(n,u,d=1)=>fmt(n,d)+(typeof n==='number'?' '+u:'');
const date=t=>new Date(t).toLocaleString('pt-BR');
function set(id,v){$(id).textContent=v;}
function alertMsg(s){set('error',s||'');$('error').hidden=!s;}
function status(s,cls=''){$('status').className='right status '+cls;set('statusText',s);}
async function api(path,method='GET',data){const response=await fetch(BASE+path,{method,cache:'no-store',credentials:'same-origin',...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});let result;try{result=await response.json();}catch{throw Error('O servidor do Sentinela não respondeu.');}if(!response.ok)throw Error(result.erro||('Erro '+response.status));return result;}
async function list(){const r=await api('devices');devices=r.devices;listReady=true;const old=$('device').value;const sel=$('device');sel.replaceChildren();if(!devices.length){sel.add(new Option('Nenhuma estação',''));}for(const d of devices)sel.add(new Option(d.name+(d.enabled?'':' (desativada)'),d.id));if(devices.some(d=>d.id===old))sel.value=old;updateRevoke();}
function updateRevoke(){const d=devices.find(d=>d.id===$('device').value);$('revoke').disabled=!d||!d.enabled;}
function draw(id,key,color,unitLabel,statId){
 const c=$(id),box=c.getBoundingClientRect();if(!box.width)return;
 const w=box.width,h=box.height,ratio=Math.min(window.devicePixelRatio||1,2);c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
 const x=c.getContext('2d');x.scale(ratio,ratio);
 const data=history.filter(r=>typeof r[key]==='number'&&Number.isFinite(r[key])).sort((a,b)=>a.ts-b.ts);
 x.font='11px system-ui';x.fillStyle='#92a5a5';
 if(!data.length){x.textAlign='center';x.fillText('Sem medições para este período',w/2,h/2);set(statId,'Sem dados');return;}
 const vals=data.map(r=>r[key]),min=Math.min(...vals),max=Math.max(...vals),avg=vals.reduce((a,b)=>a+b,0)/vals.length;
 set(statId,'Mín. '+fmt(min)+' '+unitLabel+'  •  Média '+fmt(avg)+' '+unitLabel+'  •  Máx. '+fmt(max)+' '+unitLabel);
 const left=46,right=w-12,top=17,bottom=h-32,pad=Math.max((max-min)*.14,.3);
 let lo=min-pad,hi=max+pad;if(key==='humidity'){lo=Math.max(0,lo);hi=Math.min(100,hi)}if(key==='motionScore')lo=Math.max(0,lo);
 if(hi<=lo)hi=lo+1;
 const days=Number($('days').value),finish=Date.now(),begin=finish-days*86400000;
 const xx=t=>left+(right-left)*Math.max(0,Math.min(1,(t-begin)/(finish-begin))),yy=y=>bottom-(y-lo)*(bottom-top)/(hi-lo);
 const axisDate=t=>new Date(t).toLocaleString('pt-BR',days<=1?{hour:'2-digit',minute:'2-digit'}:{day:'2-digit',month:'2-digit'});
 x.textAlign='right';x.textBaseline='middle';
 for(let i=0;i<=4;i++){const val=lo+(hi-lo)*i/4,y=yy(val);x.strokeStyle='#314147';x.beginPath();x.moveTo(left,y);x.lineTo(right,y);x.stroke();x.fillStyle='#a4b7b8';x.fillText(fmt(val,1),left-7,y);}
 for(let i=0;i<=4;i++){const px=left+(right-left)*i/4,t=begin+(finish-begin)*i/4;
 x.strokeStyle='#27383d';x.beginPath();x.moveTo(px,top);x.lineTo(px,bottom);x.stroke();x.textAlign=i===0?'left':i===4?'right':'center';x.fillStyle='#a4b7b8';x.fillText(axisDate(t),px,bottom+17);}
 const gap=days<1?90000:days===1?900000:days===7?2700000:10800000,segments=[];let seg=[];
 for(const r of data){if(seg.length&&r.ts-seg[seg.length-1].ts>gap){segments.push(seg);seg=[];}seg.push(r);}if(seg.length)segments.push(seg);
 const gradient=x.createLinearGradient(0,top,0,bottom);gradient.addColorStop(0,color+'55');gradient.addColorStop(1,color+'00');
 for(const s of segments){if(s.length>1){
 x.beginPath();x.moveTo(xx(s[0].ts),bottom);for(const r of s)x.lineTo(xx(r.ts),yy(r[key]));x.lineTo(xx(s[s.length-1].ts),bottom);x.closePath();x.fillStyle=gradient;x.fill();
 x.beginPath();s.forEach((r,i)=>i?x.lineTo(xx(r.ts),yy(r[key])):x.moveTo(xx(r.ts),yy(r[key])));x.strokeStyle=color;x.lineWidth=2.5;x.lineJoin='round';x.lineCap='round';x.stroke();}
 else{x.fillStyle=color;x.beginPath();x.arc(xx(s[0].ts),yy(s[0][key]),3,0,Math.PI*2);x.fill();}}
 if(hover[id]!=null){const target=begin+(finish-begin)*Math.max(0,Math.min(1,(hover[id]*w-left)/(right-left)));const nearest=data.reduce((a,b)=>Math.abs(a.ts-target)<=Math.abs(b.ts-target)?a:b);
 const px=xx(nearest.ts),py=yy(nearest[key]);x.strokeStyle='#718a8e';x.setLineDash([4,4]);x.beginPath();x.moveTo(px,top);x.lineTo(px,bottom);x.stroke();x.setLineDash([]);
 x.fillStyle=color;x.beginPath();x.arc(px,py,5,0,Math.PI*2);x.fill();x.strokeStyle='#0e171a';x.lineWidth=2;x.stroke();
 const label=fmt(nearest[key])+' '+unitLabel+' · '+axisDate(nearest.ts);x.font='bold 12px system-ui';const tw=Math.min(w-8,x.measureText(label).width+20),tx=Math.min(w-tw-4,Math.max(4,px-tw/2)),ty=Math.max(3,py-35);
 x.fillStyle='#0b1519';x.fillRect(tx,ty,tw,27);x.fillStyle='#e7f0ef';x.textAlign='center';x.fillText(label,tx+tw/2,ty+14,tw-8);
 }
}
function graphs(){draw('chartTemp','temperature','#e8b77b','°C','statsTemp');draw('chartHum','humidity','#81b6de','%','statsHum');draw('chartPress',current&&current.pressureMSL!=null?'pressureMSL':'pressure','#a5e6c4','hPa','statsPress');draw('chartMotion','motionScore','#c3b1ed','pts','statsMotion');}
for(const id of ['chartTemp','chartHum','chartPress','chartMotion']){
 const c=$(id),move=e=>{const r=c.getBoundingClientRect();hover[id]=(e.clientX-r.left)/r.width;graphs();};c.addEventListener('pointermove',move);c.addEventListener('pointerdown',move);c.addEventListener('pointerleave',()=>{delete hover[id];graphs();});c.addEventListener('pointercancel',()=>{delete hover[id];graphs();});
}
function render(result){current=result.latest;if(Array.isArray(result.history)){history=result.history;pressureSummary=result.pressureSummary||null;}$('empty').hidden=!!current;$('data').hidden=!current;if(!current){status(result.device.enabled?'Aguardando estação':'Chave desativada','offline');set('updated','Nenhuma leitura recebida.');return;}const r=current;const age=Date.now()-r.ts;const fresh=age<90000&&result.device.enabled;status(fresh?(age<20000?'Ao vivo':'Aguardando atualização'):result.device.enabled?'Sem sinal recente':'Chave desativada',fresh?'online':'offline');set('updated','Última transmissão: '+date(r.ts)+(r.cityName?' · '+r.cityName:''));
set('temperature',unit(r.temperature,'°C'));set('humidity',unit(r.humidity,'%'));set('pressure',unit(r.pressureMSL??r.pressure,'hPa'));set('pressureChartLabel',r.pressureMSL!=null?'Pressão ao nível do mar · hPa':'Pressão local · hPa');set('heatHint','Sensação térmica '+unit(r.heatIndex,'°C'));set('dewHint','Ponto de orvalho '+unit(r.dewPoint,'°C'));set('pressureHint','Pressão local '+unit(r.pressure,'hPa')+(r.pressure!=null&&(r.pressure<850||r.pressure>1100)?' · Verificar sensor':''));set('movement',!fresh?'Sem sinal':r.motionDetected===1?'Detectado':r.motionDetected===0?'Não detectado':'—');set('motionHint','Intensidade '+fmt(r.motionScore,2));set('sensor',r.sensorName||'—');set('rssi',unit(r.rssi,'dBm',0));set('trend3',unit(pressureSummary?.trend3,'hPa'));set('trend6',unit(pressureSummary?.trend6,'hPa'));set('trend24',unit(pressureSummary?.trend24,'hPa'));set('events',fmt(r.motionEvents,0));
const suspect=typeof r.pressure!=='number'||r.pressure<850||r.pressure>1100;set('weather',!fresh?'Dados desatualizados':suspect?'Pressão em verificação':pressureSummary?.title||'Coletando histórico');set('weatherDetail',!fresh?'Reconecte a estação antes de interpretar a tendência.':suspect?'A leitura está fora da faixa esperada para a região. Não será usada na interpretação meteorológica.':pressureSummary?.detail||'Aguardando 3 horas de dados de pressão.');graphs();}
async function refresh(relist=true,live=false){if(loading){if(!live)pending=true;return;}loading=true;$('refresh').disabled=true;try{if(relist||!listReady)await list();const selected=$('device').value;if(selected){const r=await api('readings?device='+encodeURIComponent(selected)+'&days='+$('days').value+(live?'&live=1':''));if(selected===$('device').value){render(r);}}else{$('empty').hidden=false;$('data').hidden=true;status('Sem estação');}alertMsg('');}catch(e){alertMsg(e.message);status('Indisponível','offline');}finally{loading=false;$('refresh').disabled=false;if(pending){pending=false;refresh(false);}}}
$('setup').onclick=async()=>{try{$('setup').disabled=true;await api('setup','POST',{});await refresh();}catch(e){alertMsg(e.message);}finally{$('setup').disabled=false;}};
$('create').onclick=async()=>{const name=$('newName').value.trim();if(!name){alertMsg('Informe o nome da estação.');return;}try{$('create').disabled=true;const r=await api('devices','POST',{name});set('token',r.token);$('tokenBox').hidden=false;$('newName').value='';await refresh();$('device').value=r.id;updateRevoke();await refresh(false);}catch(e){alertMsg(e.message);}finally{$('create').disabled=false;}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('token').textContent);$('copy').textContent='Copiada';}catch{alertMsg('Selecione e copie a chave manualmente.');}};
$('hideToken').onclick=()=>{set('token','');$('tokenBox').hidden=true;set('copy','Copiar chave');};
$('revoke').onclick=async()=>{const id=$('device').value;if(!id||!confirm('Desativar a chave desta estação? Ela deixará de enviar dados.'))return;try{await api('revoke','POST',{id});await refresh();}catch(e){alertMsg(e.message);}};
$('device').onchange=()=>{history=[];pressureSummary=null;updateRevoke();refresh(false);};$('days').onchange=()=>refresh(false);$('refresh').onclick=()=>refresh();
$('csv').onclick=()=>{if(!history.length){alertMsg('Não há dados para exportar.');return;}const keys=['ts','temperature','humidity','pressure','pressureMSL','dewPoint','heatIndex','motionScore','motionDetected','rssi'];const csv=[keys.join(';'),...history.map(r=>keys.map(k=>k==='ts'?new Date(r.ts).toISOString():r[k]??'').join(';'))].join('\n');const obj=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=obj;a.download='sentinela-historico.csv';a.click();setTimeout(()=>URL.revokeObjectURL(obj),1000);};
window.addEventListener('resize',graphs);refresh();setInterval(()=>{if(!document.hidden)refresh(false,true);},5000);setInterval(()=>{if(!document.hidden&&Number($('days').value)<=1)refresh();},60000);setInterval(()=>{if(!document.hidden&&Number($('days').value)>1)refresh();},300000);
</script></body></html>`;
