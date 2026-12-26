// Local inicial aproximado de Lomba Grande, não um endereço particular.
export const DEFAULT_WEATHER_LOCATION={name:'Lomba Grande · Novo Hamburgo · RS',latitude:-29.76,longitude:-51.01,timezone:'America/Sao_Paulo'};
export function validateWeatherLocation(v){
 if(!v||typeof v.name!=='string'||!v.name.trim()||v.name.length>180)return null;
 if(typeof v.latitude!=='number'||!Number.isFinite(v.latitude)||Math.abs(v.latitude)>90||typeof v.longitude!=='number'||!Number.isFinite(v.longitude)||Math.abs(v.longitude)>180)return null;
 let timezone=typeof v.timezone==='string'&&v.timezone.length<=80?v.timezone:'UTC';
 try{new Intl.DateTimeFormat('pt-BR',{timeZone:timezone});}catch{timezone='UTC';}
 return {name:v.name.trim(),latitude:Math.round(v.latitude*100000)/100000,longitude:Math.round(v.longitude*100000)/100000,timezone};
}
export function weatherURL(location){
 return 'https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({
 latitude:String(location.latitude),longitude:String(location.longitude),current:'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl,surface_pressure,precipitation,weather_code',
 hourly:'temperature_2m,relative_humidity_2m,pressure_msl,surface_pressure,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code',
 wind_speed_unit:'kmh',temperature_unit:'celsius',precipitation_unit:'mm',timezone:'UTC',timeformat:'unixtime',past_days:'7',forecast_days:'2'
 });
}
export function geocodingURL(query,country){
 const params=new URLSearchParams({name:query,count:'12',language:'pt',format:'json'});
 if(country)params.set('countryCode',country);
 return 'https://geocoding-api.open-meteo.com/v1/search?'+params;
}
export function normalizeLocations(raw,validate){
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
// Autocontida: também usada pelo navegador em caso de falha no Worker.
export function normalizeOpenMeteo(raw,now=Date.now()){
 const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
 const timestamp=v=>typeof v==='number'&&Number.isFinite(v)?v*1000:null;
 const fail={ok:false,reading:null,forecast:[],history:[],checkedAt:now};
 const d=raw?.current,ts=timestamp(d?.time);
 if(!d||ts===null||ts>now+300000||now-ts>5400000)return fail;
 const reading={kind:'model',name:'Estimativa regional',source:'Open-Meteo',ts,
  temperature:num(d.temperature_2m,-50,65),humidity:num(d.relative_humidity_2m,0,100),
  wind:num(d.wind_speed_10m,0,300),gust:num(d.wind_gusts_10m,0,400),direction:num(d.wind_direction_10m,0,360),
  pressure:num(d.pressure_msl,850,1100),surfacePressure:num(d.surface_pressure,300,1100),rain:num(d.precipitation,0,500),
  rainLabel:'Precipitação estimada no intervalo',interval:num(d.interval,1,3600),weatherCode:num(d.weather_code,0,99),elevation:num(raw.elevation,-500,9000)};
 if([reading.temperature,reading.humidity,reading.wind,reading.pressure,reading.rain].every(v=>v===null))return fail;
 const h=raw.hourly,forecast=[],history=[];
 if(Array.isArray(h?.time))for(let i=0;i<h.time.length;i++){
  const end=timestamp(h.time[i]);
  if(end===null||end<now-7*86400000||end>now+3*3600000)continue;
  const row={ts:end,probability:num(h.precipitation_probability?.[i],0,100),rain:num(h.precipitation?.[i],0,500),
   wind:num(h.wind_speed_10m?.[i],0,300),gust:num(h.wind_gusts_10m?.[i],0,400),direction:num(h.wind_direction_10m?.[i],0,360),weatherCode:num(h.weather_code?.[i],0,99),
   temperature:num(h.temperature_2m?.[i],-50,65),humidity:num(h.relative_humidity_2m?.[i],0,100),
   pressure:num(h.pressure_msl?.[i],850,1100),surfacePressure:num(h.surface_pressure?.[i],300,1100)};
  if(end<=now)history.push(row);else forecast.push(row);
 }
 return {ok:true,reading,forecast:forecast.sort((a,b)=>a.ts-b.ts).slice(0,3),history:history.sort((a,b)=>a.ts-b.ts),checkedAt:now};
}
