import assert from 'node:assert/strict';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';
import { OPEN_METEO_PARSER,normalizeOpenMeteo,weatherURL,DEFAULT_WEATHER_LOCATION,validateWeatherLocation,geocodingURL,normalizeLocations } from '../src/sentinela-openmeteo.js';
import { painel } from '../src/sentinela-ui.js';
import { sentinelaCloud,scheduledWeather } from '../src/sentinela-cloud.js';
const now=Date.now(),floor=Math.floor(now/3600000)*3600000,sec=x=>x/1000;
const raw={elevation:34,current:{time:Math.floor(now/1000),temperature_2m:25,relative_humidity_2m:85,wind_speed_10m:0,wind_gusts_10m:19,wind_direction_10m:180,pressure_msl:1011,surface_pressure:1007,precipitation:0,weather_code:2,interval:900},hourly:{time:[-1,0,1,2,3,4].map(i=>sec(floor+i*3600000)),precipitation_probability:[0,10,25,null,85,90],precipitation:[0,0,0,1,2,3],wind_speed_10m:[0,5,8,11,14,17],wind_gusts_10m:[0,10,20,30,40,50],weather_code:[0,1,2,3,61,63],temperature_2m:[22,23,25,26,27,28],relative_humidity_2m:[70,71,72,73,74,75],pressure_msl:[1010,1011,1012,1013,1014,1015],surface_pressure:[1006,1007,1008,1009,1010,1011],wind_direction_10m:[0,90,180,270,0,90]}};
const v=normalizeOpenMeteo(raw,now);
assert.equal(v.ok,true);assert.equal(v.reading.wind,0);assert.equal(v.reading.rain,0);
assert.equal(v.reading.pressure,1011);assert.equal(v.reading.surfacePressure,1007);
assert.equal(v.forecast.length,3);assert.equal(v.forecast[0].probability,25);assert.equal(v.forecast[1].probability,null);
assert.equal(normalizeOpenMeteo(null,now).ok,false);
assert.equal(normalizeOpenMeteo({...raw,current:{...raw.current,time:sec(now-6000000)}},now).reading.resolution,'hourly');
assert.equal(normalizeOpenMeteo({current:{...raw.current,time:sec(now-6000000)}},now).ok,false);
assert.equal(normalizeOpenMeteo({...raw,current:{...raw.current,temperature_2m:null,wind_speed_10m:null}},now).reading.wind,null);
for(const time of [now,Math.floor(now/1000),String(Math.floor(now/1000)),new Date(now).toISOString().slice(0,19)]){
 const input={...raw,current:{...raw.current,time}};
 const fromBrowser=vm.runInNewContext(OPEN_METEO_PARSER+';normalizeOpenMeteo(raw,now)',{raw:input,now});
 assert.deepEqual(JSON.parse(JSON.stringify(fromBrowser)),normalizeOpenMeteo(input,now));
 assert.equal(fromBrowser.ok,true);
}
const q=new URL(weatherURL(DEFAULT_WEATHER_LOCATION)).searchParams;
assert.equal(q.get('forecast_days'),'2');assert.equal(q.has('past_days'),false);assert.equal(q.get('timezone'),'GMT');
assert.equal(new URL(weatherURL(DEFAULT_WEATHER_LOCATION,true)).searchParams.has('hourly'),false);
const city={name:'Novo Hamburgo · Rio Grande do Sul · Brasil',latitude:-29.68,longitude:-51.13,timezone:'America/Sao_Paulo'};
const places={results:[{name:'Novo Hamburgo',admin1:'Rio Grande do Sul',country:'Brasil',latitude:-29.68,longitude:-51.13,timezone:'America/Sao_Paulo'},{name:'Inválido',latitude:100,longitude:3}]};
assert.deepEqual(normalizeLocations(places,validateWeatherLocation),[city]);
assert.equal(validateWeatherLocation({...city,latitude:''}),null);
assert.equal(validateWeatherLocation({...city,longitude:181}),null);
assert.equal(new URL(geocodingURL('Novo Hamburgo','BR')).searchParams.get('countryCode'),'BR');
new vm.Script(painel.split('<script>')[1].split('</script>')[0]);
assert.doesNotMatch(painel,/Defesa Civil RS|Weather Underground|WS Clima|refreshExternal|dcReference/);
const sqlite=new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE sentinela_devices (id TEXT PRIMARY KEY,name TEXT,enabled INTEGER,created_at INTEGER); CREATE TABLE sentinela_readings (device_id TEXT,ts INTEGER,temperature REAL,humidity REAL,pressure REAL);');
const first='1'.repeat(24),active='2'.repeat(24),quiet='3'.repeat(24);
const deviceInsert=sqlite.prepare('INSERT INTO sentinela_devices VALUES(?,?,?,?)');
deviceInsert.run(first,'Estação 1',0,now-5000);deviceInsert.run(active,'Estação do sítio',1,now-9000);deviceInsert.run(quiet,'Outra estação',1,now-1000);
const samples=sqlite.prepare('INSERT INTO sentinela_readings VALUES(?,?,?,?,?)');
samples.run(active,floor-3600000-150000,20,80,1005);samples.run(active,floor-3600000+150000,24,90,1007);
samples.run(active,floor-3600000+1200000,100,100,1100); // fora de +/-15 min
samples.run(active,floor-2000,25,85,695); // pressão inválida
samples.run(first,floor-3600000,50,10,1080);

const db={prepare(sql){const stmt=sqlite.prepare(sql);let args=[];const wrapper={bind(...v){args=v;return wrapper;},async run(){return stmt.run(...args);},async first(){return stmt.get(...args)||null;},async all(){return {results:stmt.all(...args)};}};return wrapper;}};
const env={SENTINELA_DB:db},base='https://example.com/sentinela-cloud';
const req=(path,opts={})=>new Request(base+path,opts);
const post=(path,body,origin='https://example.com')=>req(path,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
const calls=[];
globalThis.fetch=async url=>{calls.push(String(url));const u=new URL(url);assert.ok(['api.open-meteo.com','geocoding-api.open-meteo.com'].includes(u.host));return Response.json(u.host.startsWith('geocoding')?places:raw);};
let res=await sentinelaCloud(req('/api/open-meteo'),env,()=>false);assert.equal(res.status,401);assert.equal(calls.length,0);
const get=async p=>(await sentinelaCloud(req(p),env,()=>true)).json();
const devs=(await get('/api/devices')).devices;
assert.deepEqual(devs.map(d=>d.id),[active,quiet]);
assert.equal((await get('/api/devices?includeDisabled=1')).devices.length,3);
assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM sentinela_readings WHERE device_id=?').get(first).n,1);
let data=await get('/api/open-meteo');assert.equal(data.ok,true);assert.deepEqual(data.location,DEFAULT_WEATHER_LOCATION);assert.equal(calls.length,1);
await get('/api/open-meteo');assert.equal(calls.length,1);
assert.deepEqual((await get('/api/open-meteo/places?q=Novo+Hamburgo&country=BR')).locations,[city]);
res=await sentinelaCloud(post('/api/open-meteo/location',{location:city},'https://untrusted.example'),env,()=>true);assert.equal(res.status,403);
res=await sentinelaCloud(post('/api/open-meteo/location',{location:{...city,latitude:91}}),env,()=>true);assert.equal(res.status,400);
res=await sentinelaCloud(post('/api/open-meteo/location',{location:city}),env,()=>true);assert.equal(res.status,200);
assert.deepEqual((await get('/api/open-meteo/location')).location,city);
data=await get('/api/open-meteo');assert.deepEqual(data.location,city);assert.equal(new URL(calls.at(-1)).searchParams.get('latitude'),String(city.latitude));
const n=calls.length;await get('/api/open-meteo');assert.equal(calls.length,n);
res=await sentinelaCloud(post('/api/open-meteo/location',{reset:true}),env,()=>true);assert.equal(res.status,200);
assert.deepEqual((await get('/api/open-meteo/location')).location,DEFAULT_WEATHER_LOCATION);
data=await get('/api/open-meteo');assert.deepEqual(data.location,DEFAULT_WEATHER_LOCATION);
const realNow=Date.now;let clock=now;Date.now=()=>clock;
try{
 const cache=()=>sqlite.prepare('SELECT * FROM sentinela_openmeteo_cache WHERE location_key=?').get(DEFAULT_WEATHER_LOCATION.latitude+','+DEFAULT_WEATHER_LOCATION.longitude);
 assert.ok(cache().payload);
 clock+=301000;globalThis.fetch=async url=>{calls.push(String(url));return new Response('',{status:429});};
 await scheduledWeather(db);assert.equal(cache().error,'http_429');
 const stale=await get('/api/open-meteo');assert.equal(stale.stale,true);assert.equal(stale.error,'http_429');assert.equal(stale.reading.wind,0);
 clock+=301000;globalThis.fetch=async url=>{calls.push(String(url));return new URL(url).searchParams.has('hourly')?new Response('',{status:400}):Response.json({...raw,current:{...raw.current,time:Math.floor(clock/1000)}});};
 const before=calls.length;await scheduledWeather(db);assert.equal(calls.length,before+2);assert.equal(cache().error,null);assert.equal((await get('/api/open-meteo')).stale,false);
}finally{Date.now=realNow;}
for(const path of ['/api/external-weather','/api/defesa-civil']){res=await sentinelaCloud(req(path),env,()=>true);assert.equal(res.status,404);}
res=await sentinelaCloud(req('/'),env,()=>true);
assert.match(res.headers.get('content-security-policy'),/https:\/\/geocoding-api.open-meteo.com/);
assert.match(await res.text(),/Configurar município/);
console.log('PASS: current forecast, shared parser, persistent cache, five-minute schedule, 429 preserves last reading, reduced fallback, automatic station selection, municipality settings, auth/CSRF, HTML script & CSP.');


