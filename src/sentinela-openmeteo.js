// Ponto aproximado de Lomba Grande, não um endereço particular.
export const OPEN_METEO_URL='https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({
 latitude:'-29.76',longitude:'-51.01',current:'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl,surface_pressure,precipitation,weather_code',
 hourly:'precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,weather_code',
 wind_speed_unit:'kmh',temperature_unit:'celsius',precipitation_unit:'mm',timezone:'UTC',timeformat:'unixtime',forecast_days:'2'
});
// Autocontida: também usada pelo navegador em caso de falha no Worker.
export function normalizeOpenMeteo(raw,now=Date.now()){
 const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
 const timestamp=v=>typeof v==='number'&&Number.isFinite(v)?v*1000:null;
 const fail={ok:false,reading:null,forecast:[],checkedAt:now};
 const d=raw?.current,ts=timestamp(d?.time);
 if(!d||ts===null||ts>now+300000||now-ts>5400000)return fail;
 const reading={kind:'model',name:'Lomba Grande · estimativa regional',source:'Open-Meteo',ts,
  temperature:num(d.temperature_2m,-50,65),humidity:num(d.relative_humidity_2m,0,100),
  wind:num(d.wind_speed_10m,0,300),gust:num(d.wind_gusts_10m,0,400),direction:num(d.wind_direction_10m,0,360),
  pressure:num(d.pressure_msl,850,1100),surfacePressure:num(d.surface_pressure,300,1100),rain:num(d.precipitation,0,500),
  rainLabel:'Precipitação estimada no intervalo',interval:num(d.interval,1,3600),weatherCode:num(d.weather_code,0,99),elevation:num(raw.elevation,-500,9000)};
 if([reading.temperature,reading.humidity,reading.wind,reading.pressure,reading.rain].every(v=>v===null))return fail;
 const h=raw.hourly,forecast=[];
 if(Array.isArray(h?.time))for(let i=0;i<h.time.length;i++){
  const end=timestamp(h.time[i]);
  if(end===null||end<=now||end>now+3*3600000)continue;
  forecast.push({ts:end,probability:num(h.precipitation_probability?.[i],0,100),rain:num(h.precipitation?.[i],0,500),
   wind:num(h.wind_speed_10m?.[i],0,300),gust:num(h.wind_gusts_10m?.[i],0,400),weatherCode:num(h.weather_code?.[i],0,99)});
 }
 return {ok:true,reading,forecast:forecast.sort((a,b)=>a.ts-b.ts).slice(0,3),checkedAt:now};
}
