// Open-Meteo como única fonte externa. Parâmetros comuns ao Worker e navegador.
export const DEFAULT_WEATHER_LOCATION={name:'Lomba Grande · Novo Hamburgo · RS',latitude:-29.76,longitude:-51.01,timezone:'America/Sao_Paulo'};
export const WEATHER_PARAMS={
 current:'temperature_2m,relative_humidity_2m,pressure_msl,surface_pressure,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,weather_code',
 hourly:'temperature_2m,relative_humidity_2m,pressure_msl,surface_pressure,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,precipitation_probability,weather_code',
 wind_speed_unit:'kmh',temperature_unit:'celsius',precipitation_unit:'mm',timezone:'GMT',timeformat:'unixtime',forecast_days:'2'
};
export function validateWeatherLocation(v){
 if(!v||typeof v.name!=='string'||!v.name.trim()||v.name.length>180)return null;
 if(typeof v.latitude!=='number'||!Number.isFinite(v.latitude)||Math.abs(v.latitude)>90||typeof v.longitude!=='number'||!Number.isFinite(v.longitude)||Math.abs(v.longitude)>180)return null;
 let timezone=typeof v.timezone==='string'&&v.timezone.length<=80?v.timezone:'UTC';
 try{new Intl.DateTimeFormat('pt-BR',{timeZone:timezone});}catch{timezone='UTC';}
 return {name:v.name.trim(),latitude:Math.round(v.latitude*100000)/100000,longitude:Math.round(v.longitude*100000)/100000,timezone};
}
export function weatherURL(location,minimal=false){
 const p=new URLSearchParams({...WEATHER_PARAMS,latitude:String(location.latitude),longitude:String(location.longitude)});
 if(minimal){
  p.set('current','temperature_2m,relative_humidity_2m,pressure_msl,surface_pressure,wind_speed_10m,wind_gusts_10m,wind_direction_10m');
  p.delete('hourly');p.set('forecast_days','1');
 }
 return 'https://api.open-meteo.com/v1/forecast?'+p;
}
export function geocodingURL(query,country){
 const params=new URLSearchParams({name:query,count:'12',language:'pt',format:'json'});
 if(country)params.set('countryCode',country);
 return 'https://geocoding-api.open-meteo.com/v1/search?'+params;
}
export function normalizeLocations(raw,validate=validateWeatherLocation){
 const rows=Array.isArray(raw?.results)?raw.results:[],out=[],seen=new Set();
 for(const r of rows){
  if(!r||typeof r.name!=='string')continue;
  const name=[r.name,r.admin1,r.country].filter(x=>typeof x==='string'&&x.trim()).join(' · ');
  const location=validate({name,latitude:r.latitude,longitude:r.longitude,timezone:r.timezone});
  if(!location)continue;
  const key=location.name+'|'+location.latitude+'|'+location.longitude;
  if(!seen.has(key)){out.push(location);seen.add(key);}
  if(out.length>=12)break;
 }
 return out;
}
// Esta string também é incorporada literalmente ao painel. Não depende de Function.toString,
// que pode produzir referências internas do bundler. O mesmo parser é usado em ambos os lados.
export const OPEN_METEO_PARSER = String.raw`function normalizeOpenMeteo(raw,now=Date.now()){
 const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
 const timestamp=v=>{
  if(typeof v==='number'&&Number.isFinite(v))return v<1e12?v*1000:v;
  if(typeof v==='string'&&/^\d{10,13}$/.test(v)){const n=Number(v);return n<1e12?n*1000:n;}
  if(typeof v==='string'){
   const s=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(v)?v+'Z':v;
   const n=Date.parse(s);return Number.isFinite(n)?n:null;
  }
  return null;
 };
 const fail=error=>({ok:false,reading:null,forecast:[],checkedAt:now,error});
 if(!raw||raw.error===true)return fail('invalid_response');
 const readingFrom=(d,ts,kind)=>({kind:'model',source:'Open-Meteo',resolution:kind,ts,
  temperature:num(d.temperature_2m,-50,65),humidity:num(d.relative_humidity_2m,0,100),
  wind:num(d.wind_speed_10m,0,300),gust:num(d.wind_gusts_10m,0,400),direction:num(d.wind_direction_10m,0,360),
  pressure:num(d.pressure_msl,850,1100),surfacePressure:num(d.surface_pressure,300,1100),
  rain:num(d.precipitation,0,500),interval:num(d.interval,1,3600),weatherCode:num(d.weather_code,0,99),elevation:num(raw.elevation,-500,9000)});
 const valid=r=>r&&[r.temperature,r.humidity,r.wind,r.pressure,r.surfacePressure].some(v=>v!==null);
 const fresh=ts=>ts!==null&&ts<=now+300000&&now-ts<=5400000;
 const h=raw.hourly,forecast=[];
 let reading=fresh(timestamp(raw.current?.time))?readingFrom(raw.current,timestamp(raw.current.time),'current'):null;
 if(Array.isArray(h?.time)){
  let last=null;
  for(let i=0;i<h.time.length;i++){
   const ts=timestamp(h.time[i]);if(ts===null)continue;
   if(ts<=now&&fresh(ts)&&(!last||ts>last.ts)){
    const d={interval:3600};for(const k of ['temperature_2m','relative_humidity_2m','wind_speed_10m','wind_gusts_10m','wind_direction_10m','pressure_msl','surface_pressure','precipitation','weather_code'])d[k]=h[k]?.[i];
    const candidate=readingFrom(d,ts,'hourly');if(valid(candidate))last=candidate;
   }
   if(ts>now&&ts<=now+3*3600000)forecast.push({ts,probability:num(h.precipitation_probability?.[i],0,100),rain:num(h.precipitation?.[i],0,500),wind:num(h.wind_speed_10m?.[i],0,300),gust:num(h.wind_gusts_10m?.[i],0,400),weatherCode:num(h.weather_code?.[i],0,99)});
  }
  if(!valid(reading))reading=last;
 }
 if(!valid(reading))return fail(raw.current?.time!=null?'model_outdated_or_empty':'no_current_data');
 return {ok:true,reading,forecast:forecast.sort((a,b)=>a.ts-b.ts).slice(0,3),checkedAt:now,error:null};
}`;

// Implementação equivalente sem avaliar código no Worker; mantida em sincronia pelo teste.
export function normalizeOpenMeteo(raw,now=Date.now()){
 const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
 const timestamp=v=>{
  if(typeof v==='number'&&Number.isFinite(v))return v<1e12?v*1000:v;
  if(typeof v==='string'&&/^\d{10,13}$/.test(v)){const n=Number(v);return n<1e12?n*1000:n;}
  if(typeof v==='string'){
   const s=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(v)?v+'Z':v;
   const n=Date.parse(s);return Number.isFinite(n)?n:null;
  }
  return null;
 };
 const fail=error=>({ok:false,reading:null,forecast:[],checkedAt:now,error});
 if(!raw||raw.error===true)return fail('invalid_response');
 const readingFrom=(d,ts,kind)=>({kind:'model',source:'Open-Meteo',resolution:kind,ts,
  temperature:num(d.temperature_2m,-50,65),humidity:num(d.relative_humidity_2m,0,100),
  wind:num(d.wind_speed_10m,0,300),gust:num(d.wind_gusts_10m,0,400),direction:num(d.wind_direction_10m,0,360),
  pressure:num(d.pressure_msl,850,1100),surfacePressure:num(d.surface_pressure,300,1100),
  rain:num(d.precipitation,0,500),interval:num(d.interval,1,3600),weatherCode:num(d.weather_code,0,99),elevation:num(raw.elevation,-500,9000)});
 const valid=r=>r&&[r.temperature,r.humidity,r.wind,r.pressure,r.surfacePressure].some(v=>v!==null);
 const fresh=ts=>ts!==null&&ts<=now+300000&&now-ts<=5400000;
 const h=raw.hourly,forecast=[];
 let reading=fresh(timestamp(raw.current?.time))?readingFrom(raw.current,timestamp(raw.current.time),'current'):null;
 if(Array.isArray(h?.time)){
  let last=null;
  for(let i=0;i<h.time.length;i++){
   const ts=timestamp(h.time[i]);if(ts===null)continue;
   if(ts<=now&&fresh(ts)&&(!last||ts>last.ts)){
    const d={interval:3600};for(const k of ['temperature_2m','relative_humidity_2m','wind_speed_10m','wind_gusts_10m','wind_direction_10m','pressure_msl','surface_pressure','precipitation','weather_code'])d[k]=h[k]?.[i];
    const candidate=readingFrom(d,ts,'hourly');if(valid(candidate))last=candidate;
   }
   if(ts>now&&ts<=now+3*3600000)forecast.push({ts,probability:num(h.precipitation_probability?.[i],0,100),rain:num(h.precipitation?.[i],0,500),wind:num(h.wind_speed_10m?.[i],0,300),gust:num(h.wind_gusts_10m?.[i],0,400),weatherCode:num(h.weather_code?.[i],0,99)});
  }
  if(!valid(reading))reading=last;
 }
 if(!valid(reading))return fail(raw.current?.time!=null?'model_outdated_or_empty':'no_current_data');
 return {ok:true,reading,forecast:forecast.sort((a,b)=>a.ts-b.ts).slice(0,3),checkedAt:now,error:null};
}
