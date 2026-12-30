import { WEATHER_PARAMS, OPEN_METEO_PARSER, DEFAULT_WEATHER_LOCATION } from './sentinela-openmeteo.js';
export const painel = String.raw`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#0a1316">
<title>Sentinela Cloud · Monitoramento</title>
<style>
:root{color-scheme:dark;--bg:#0b1417;--surface:#101d21;--surface2:#142429;--line:#263b42;--ink:#edf5f3;--muted:#9cafb2;--dim:#758b8f;--mint:#92e4be;--amber:#f0b56f;--blue:#82c2ec;--violet:#c4a5f1;--red:#ff9e9e;--radius:18px}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:84px}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#122629 0%,transparent 38%),var(--bg);color:var(--ink);font:14px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;min-width:280px}button,input,select{font:inherit;color:inherit}button,select,input{border:1px solid var(--line);border-radius:11px;background:#17282e;min-height:42px;padding:10px 13px}button{cursor:pointer;font-weight:650;white-space:normal;transition:border-color .18s,background .18s}button:hover{border-color:#79bda0;background:#20373b}button:disabled{opacity:.48;cursor:not-allowed}button.primary{background:var(--mint);color:#103b2b;border-color:var(--mint);font-weight:750}button.primary:hover{background:#b4f2d4}button.danger{color:var(--red);border-color:#583a3c;background:#302225}button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible{outline:2px solid var(--mint);outline-offset:3px}a{color:inherit;text-decoration:none}h1,h2,h3,p{margin:0}h1{font-size:clamp(28px,3.8vw,43px);line-height:1.13;letter-spacing:-1.7px;font-weight:730}h2{font-size:20px;letter-spacing:-.4px;font-weight:700}h3{font-size:15px;letter-spacing:-.15px;font-weight:650}small,.muted{color:var(--muted)}[hidden]{display:none!important}.wrap{max-width:1536px;margin:0 auto;padding:0 32px}
.header{border-bottom:1px solid var(--line);background:#0b171baa}.header-inner{min-height:77px;display:flex;gap:14px;align-items:center}.brand-icon{width:43px;height:43px;border:1px solid #426b5b;background:#18362e;border-radius:13px;display:grid;place-items:center;color:var(--mint);flex:none}.brand-icon:before{content:"";width:18px;height:18px;border:1px solid #9aecbf;border-radius:50%;box-shadow:0 0 0 4px #91e5b323,0 0 0 9px #91e5b30d;background:radial-gradient(circle,#b4f2d4 0 2px,transparent 3px)}.brand{font-size:19px;font-weight:780;letter-spacing:-.45px;line-height:1.15}.brand-sub{font-size:12px;color:var(--muted);margin-top:4px}.header-end{margin-left:auto;display:flex;align-items:center;gap:15px}.site-link{font-size:13px;color:var(--muted);white-space:nowrap}.site-link:hover{color:var(--ink)}.status{display:flex;align-items:center;gap:8px;border:1px solid var(--line);padding:7px 11px;border-radius:999px;color:var(--muted);font-size:12px;line-height:1.2;font-weight:650;white-space:nowrap}.dot{width:8px;height:8px;border-radius:50%;background:#82979c;flex:none}.status.online{background:#16352b;border-color:#325b49;color:#b8f0d3}.status.online .dot{background:#8fe7af;box-shadow:0 0 0 4px #8fe7af20}.status.waiting{background:#332b20;border-color:#5e4b30;color:#f1c48e}.status.waiting .dot{background:#f1b96f}.status.offline{color:#f5b2ae;background:#331f24;border-color:#58363c}.status.offline .dot{background:#f5a3a3}
.layout{display:grid;grid-template-columns:192px minmax(0,1fr);gap:30px;padding-top:28px;padding-bottom:52px;align-items:start}.sidebar{position:sticky;top:20px;display:flex;flex-direction:column;gap:10px}.nav-label{font-size:11px;text-transform:uppercase;letter-spacing:1.3px;color:var(--dim);font-weight:700;margin:5px 0 4px 10px}.nav-item{padding:12px 13px;display:flex;align-items:center;gap:10px;border:1px solid transparent;border-radius:11px;font-size:13px;font-weight:650;color:var(--muted);white-space:nowrap}.nav-item:hover{background:#15282d;color:var(--ink)}.nav-item.active{background:#19342f;color:var(--mint);border-color:#365c4c}.nav-icon{font-family:system-ui,sans-serif;display:inline-grid;width:20px;place-items:center;color:inherit;font-size:17px;line-height:1}.nav-rule{border:0;border-top:1px solid var(--line);margin:13px 8px}.sidebar-foot{color:var(--dim);font-size:11px;line-height:1.6;padding:0 10px}.main{min-width:0}.hero{display:flex;justify-content:space-between;gap:18px;align-items:flex-end;margin:0 0 20px;flex-wrap:wrap}.hero-copy{min-width:0}.hero-copy p{color:var(--muted);margin-top:7px;max-width:100%;overflow-wrap:anywhere}.hero-meta{text-align:right;color:var(--muted);font-variant-numeric:tabular-nums;font-size:12px}.hero-meta strong{display:block;font-size:17px;color:var(--ink);font-weight:700;line-height:1.3;margin-bottom:3px}.controls-bar{display:flex;align-items:end;justify-content:space-between;gap:14px;padding:14px 16px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);margin-bottom:19px}.station-picker{flex:1;min-width:0;max-width:360px}.station-picker label,.field-label{display:block;color:var(--muted);font-size:12px;font-weight:600;margin:0 0 5px}.station-picker select{width:100%;min-width:0;text-overflow:ellipsis}.controls{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.controls-bar .controls{justify-content:flex-end}.live-toggle{background:#14352c;color:var(--mint);border-color:#315b4a}.live-toggle[aria-pressed="false"]{color:var(--muted);background:#18292e;border-color:var(--line)}.live-toggle:before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;border-radius:50%;background:currentColor;vertical-align:2px}.refresh-icon{font-size:16px;margin-right:5px}.notice{padding:13px 15px;background:#332726;border:1px solid #69494a;border-radius:11px;color:#ffd1c6;white-space:pre-wrap;margin-bottom:16px}.empty{padding:60px 20px;text-align:center;background:var(--surface);border:1px dashed var(--line);border-radius:var(--radius);margin-bottom:20px}.empty p{color:var(--muted);margin:9px auto 18px;max-width:370px}
.section{margin:0 0 24px;scroll-margin-top:25px}.section-head{display:flex;align-items:end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 13px}.section-head p{font-size:12px;color:var(--muted);margin-top:3px}.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:19px;min-width:0}.metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:15px}.metric{padding:17px 16px 15px;overflow:hidden;position:relative;min-height:172px;background:linear-gradient(145deg,#17272b 0%,var(--surface) 74%);--accent:var(--mint)}.metric.temp{--accent:var(--amber)}.metric.hum{--accent:var(--blue)}.metric.press{--accent:var(--mint)}.metric.motion{--accent:var(--violet)}.metric.problem{border-color:#785047}.metric-label{font-size:12px;color:var(--muted);font-weight:650;letter-spacing:.1px;display:flex;align-items:center;gap:7px}.metric-label:before{content:"";height:7px;width:7px;border-radius:50%;background:var(--accent);flex:none}.metric .value{font-size:clamp(24px,2.8vw,38px);line-height:1.15;font-weight:750;letter-spacing:-1.35px;color:var(--accent);margin:16px 0 5px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.metric .value .unit{font-size:14px;letter-spacing:0;font-weight:600;color:var(--muted);margin-left:3px;white-space:nowrap}.metric.motion .value{font-size:clamp(19px,2.3vw,29px);letter-spacing:-.65px;color:var(--ink);min-height:35px}.metric.motion.detected .value{color:#ffb3a9}.hint{font-size:11px;color:var(--muted);min-height:18px;line-height:1.35;overflow-wrap:anywhere}.track{height:5px;overflow:hidden;background:#2b3d43;border-radius:9px;margin-top:12px}.track span{display:block;height:100%;width:0;background:var(--accent);border-radius:inherit;transition:width .3s}.metric-spark{height:31px;width:100%;display:block;margin-top:8px}.quality{color:var(--amber)}
.forecast{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:24px;padding:22px;background:linear-gradient(120deg,#19322d 0%,#132328 62%);border-color:#345849}.forecast-kicker{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#b1d3c5;font-weight:750;margin-bottom:9px}.forecast h2{font-size:clamp(22px,2.7vw,32px);line-height:1.15;letter-spacing:-.7px}.forecast p{margin-top:9px;color:#b2c6c2;max-width:500px}.forecast .footnote{font-size:11px;color:#8eaaa2;margin-top:13px}.trend-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;align-self:center}.trend{border:1px solid #36534d;border-radius:12px;padding:11px;background:#10252166;min-width:0}.trend span{display:block;color:#a9c5b9;font-size:11px}.trend strong{display:block;font-size:clamp(17px,2vw,23px);letter-spacing:-.6px;font-variant-numeric:tabular-nums;white-space:normal;overflow-wrap:anywhere;margin:6px 0 2px}.trend strong.up{color:var(--mint)}.trend strong.down{color:var(--amber)}.trend strong.unknown{color:var(--dim)}.trend .small-unit{font-size:11px;font-weight:500;color:#a9c5b9;letter-spacing:0}
.history-top{display:flex;align-items:end;gap:8px;flex-wrap:wrap}.history-top select{min-width:135px}.history-summary{display:flex;align-items:center;justify-content:space-between;color:var(--muted);font-size:12px;margin:0 0 12px;gap:9px;flex-wrap:wrap}.charts{display:grid;grid-template-columns:1fr 1fr;gap:12px}.chart-card{padding:16px 17px;background:linear-gradient(145deg,#17272c 0%,var(--surface) 78%)}.chart-head{display:flex;align-items:center;justify-content:space-between;gap:7px}.chart-label{display:flex;align-items:center;gap:8px}.chart-label:before{content:"";display:inline-block;background:var(--accent);width:9px;height:9px;flex:none;border-radius:50%}.chart-unit{font-size:11px;color:var(--muted)}.chart{display:block;width:100%;height:225px;margin-top:13px;touch-action:pan-y;border-radius:10px}.chart-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line);padding-top:11px;gap:8px;margin-top:6px;font-variant-numeric:tabular-nums}.chart-stats .stat-name{display:block;font-size:11px;color:var(--muted)}.chart-stats strong{font-size:14px;font-weight:650;display:block;margin-top:2px;overflow-wrap:anywhere}.chart-stats .stat-unit{font-size:10px;color:var(--dim);font-weight:500}.chart-stats .stat-empty{grid-column:1/-1;font-size:12px;color:var(--muted)}
.table-card{margin-top:13px;padding:0;overflow:hidden}.table-head{padding:15px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.table-head small{font-size:11px}.table-scroll{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}th{background:#17282c;color:var(--muted);font-weight:650}th,td{padding:10px 15px;border-top:1px solid var(--line)}tr:hover td{background:#16272b}td:first-child{color:var(--muted)}.bad-reading{color:var(--amber)}.table-empty{padding:18px;text-align:center;color:var(--muted)}
.health-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.health{min-height:111px}.health small{font-size:12px}.health strong{display:block;font-size:21px;font-weight:720;margin:7px 0 3px;letter-spacing:-.5px;overflow-wrap:anywhere}.health .hint{color:var(--muted)}.signal-bars{display:flex;align-items:end;height:25px;gap:4px;margin-top:6px}.signal-bars i{display:block;width:8px;background:#34474c;border-radius:2px}.signal-bars i:nth-child(1){height:7px}.signal-bars i:nth-child(2){height:12px}.signal-bars i:nth-child(3){height:18px}.signal-bars i:nth-child(4){height:24px}.signal-bars i.on{background:var(--mint)}
.station-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}.station-tools .card{padding:17px}.field-row{display:flex;align-items:stretch;gap:8px;margin-top:8px;flex-wrap:wrap}.field-row input{flex:1;min-width:130px}.field-row button{flex:none}.token{font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;overflow-wrap:anywhere;color:var(--mint);background:#0a1518;padding:12px;border:1px solid #365447;border-radius:9px;margin:10px 0}.token-holder{margin-top:13px;padding-top:13px;border-top:1px solid var(--line)}.station-list{display:flex;flex-direction:column;margin-top:9px}.station-entry{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid var(--line)}.station-entry:first-child{border-top:0}.station-entry .station-name{font-size:14px;font-weight:650;overflow-wrap:anywhere}.station-entry small{font-size:11px;display:block;margin-top:3px}.station-entry button{min-height:35px;padding:7px 10px;font-size:12px;flex:none}.station-entry button.active{background:#19372b;border-color:#426f58;color:var(--mint)}.admin-actions{display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:13px;border-top:1px solid var(--line);flex-wrap:wrap}.admin-actions small{flex:1;min-width:130px}.footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:27px;border-top:1px solid var(--line);padding:17px 0;color:var(--dim);font-size:11px}
@media(min-width:1440px){.layout{grid-template-columns:205px minmax(0,1fr);gap:34px}.metric{padding:20px;min-height:182px}}
@media(max-width:1100px){.wrap{padding-left:22px;padding-right:22px}.layout{grid-template-columns:155px minmax(0,1fr);gap:18px}.nav-item{padding:11px 9px;font-size:12px}.metric{min-height:156px;padding:13px}.metric .value{font-size:30px}.metric.motion .value{font-size:21px}.health-grid{grid-template-columns:1fr 1fr}}
@media(max-width:850px){.layout{display:block;padding-top:0}.sidebar{position:sticky;top:0;z-index:10;flex-direction:row;gap:5px;overflow-x:auto;scrollbar-width:none;margin:0 -22px 19px;padding:8px 22px;background:#0c181cee;backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}.sidebar::-webkit-scrollbar{display:none}.nav-label,.nav-rule,.sidebar-foot{display:none}.nav-item{padding:10px 12px;min-height:40px;flex:none;border-radius:9px}.nav-icon{font-size:15px}.section{scroll-margin-top:70px}.hero{align-items:flex-start}.hero-meta{text-align:left}.metric-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.metric .value{font-size:32px}.metric.motion .value{font-size:24px}.forecast{grid-template-columns:1fr;gap:17px}.chart{height:230px}.health-grid{grid-template-columns:repeat(2,1fr)}.site-link{display:none}.header-inner{min-height:68px}}
@media(max-width:620px){.charts,.station-tools{grid-template-columns:1fr}.hero{gap:11px;margin-bottom:15px}.hero-meta{font-size:11px}.hero-meta strong{font-size:14px}.header-inner{gap:9px}.brand{font-size:17px}.brand-sub{font-size:10px}.brand-icon{width:37px;height:37px}.header-end{gap:0}.status{font-size:10px;padding:7px 8px}.wrap{padding-left:13px;padding-right:13px}.sidebar{margin-left:-13px;margin-right:-13px;padding-left:13px;padding-right:13px}.nav-item{font-size:12px;gap:4px;padding:9px 8px}.nav-icon{width:17px}.controls-bar{padding:12px;align-items:stretch;flex-direction:column;gap:10px}.station-picker{max-width:none}.controls-bar .controls{justify-content:stretch}.controls-bar .controls button{flex:1}.metric-grid{gap:8px}.metric{min-height:148px;padding:12px}.metric .value{font-size:clamp(25px,7.1vw,33px);margin-top:13px}.metric .value .unit{font-size:12px}.metric.motion .value{font-size:22px}.metric-label{font-size:11px;gap:6px}.hint{font-size:11px}.forecast{padding:17px}.trend-grid{gap:7px}.trend{padding:9px}.trend strong{font-size:19px}.section-head{align-items:start}.history-top{width:100%;justify-content:space-between}.history-top select{flex:1;min-width:110px}.chart-card{padding:14px}.chart{height:205px}.health-grid{gap:8px}.health{padding:13px;min-height:105px}.health strong{font-size:19px}.footer{font-size:10px}th,td{padding:10px 12px}}
@media(max-width:340px){.metric .value{font-size:24px}.metric.motion .value{font-size:19px}.nav-icon{display:none}.nav-item{padding:9px 7px}.status{font-size:9px}.brand{font-size:15px}.trend strong{font-size:17px}.hero .updated{font-size:12px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}

/* Histórico legível no celular e análise meteorológica */
.forecast{display:block;padding:21px}.forecast-main{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:15px}.outlook-badge{font-size:11px;font-weight:650;background:#0e251f;border:1px solid #3c6557;color:#b2eaca;border-radius:9px;padding:7px 10px;white-space:nowrap}.forecast .trend-grid{margin-top:18px;grid-template-columns:repeat(4,minmax(0,1fr))}.analysis-meta{font-size:11px;color:#b0c5ba;margin-top:9px}.history-toolbar{display:grid;gap:13px;padding:16px;margin-bottom:12px}.periods{display:flex;gap:6px;flex-wrap:wrap}.periods button{min-height:37px;min-width:43px;padding:7px 12px;font-size:12px;background:#14272d}.periods button[aria-pressed="true"]{color:#baf0d8;background:#214837;border-color:#5d9b80}.history-controls{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap}.date-control{display:flex;flex-direction:column;gap:4px;flex:1;max-width:245px;min-width:150px}.date-control label{font-size:11px;color:var(--muted)}.date-control input{width:100%;min-width:0}.history-summary{margin:0 0 0;font-size:12px}.history-info{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:0 0 12px}.history-info .card{padding:13px;min-height:96px}.history-info small{display:block;font-size:11px}.history-info strong{display:block;font-variant-numeric:tabular-nums;font-size:19px;line-height:1.25;letter-spacing:-.4px;margin-top:7px;color:var(--ink);overflow-wrap:anywhere}.history-info .sub{font-size:11px;color:var(--muted);margin-top:5px}.historical-summary{padding:16px;margin:0 0 12px;background:linear-gradient(128deg,#152c28,#12242a);border-color:#36594d}.historical-summary h3{color:var(--mint);font-size:17px;margin-bottom:6px}.historical-summary p{color:#b9cfca;font-size:13px;margin-top:5px}.charts .pressure-main{grid-column:1/-1}.pressure-main .chart{height:285px}.chart-help{font-size:11px;color:var(--muted);margin-top:9px}.history-filter-note{font-size:11px;color:var(--muted)}.table-controls{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 15px;border-top:1px solid var(--line);flex-wrap:wrap}.table-controls button{min-height:35px;font-size:12px;padding:7px 12px}.table-controls span{font-size:11px;color:var(--muted)}.delta-up{color:var(--mint)}.delta-down{color:var(--amber)}.table-sub{display:block;font-size:10px;color:var(--muted);margin-top:3px}.historical-note{color:var(--muted);font-size:12px;margin:8px 0 16px}.chart-stats strong{font-size:15px}.chart-stat-note{font-size:11px;color:var(--dim);margin-top:6px}.forecast-notes{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap}.forecast p{max-width:none}.forecast .footnote{margin-top:11px}.history-toolbar button{white-space:nowrap}.report-link{display:inline-block;border:1px solid #446957;border-radius:10px;padding:10px 12px;color:var(--mint);font-size:12px;font-weight:650;margin-top:12px}.report-link:hover{background:#193c30}.pressure-note{color:var(--muted);font-size:11px}.chart-selected{border-color:#426c59}.sample-caption{font-size:11px;color:var(--muted)}.history-progress{display:flex;justify-content:space-between;gap:8px;align-items:center}
@media(max-width:620px){.forecast-main{grid-template-columns:1fr;gap:6px}.outlook-badge{justify-self:start}.forecast .trend-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.forecast .trend strong{font-size:23px}.history-info{grid-template-columns:1fr 1fr}.history-info .card:first-child{grid-column:1/-1;min-height:auto}.history-info .card{padding:12px}.history-info strong{font-size:17px}.history-toolbar{padding:13px}.periods button{flex:1 0 auto;padding:7px 10px;min-width:43px}.history-controls .date-control{max-width:none}.history-controls button{flex:1}.pressure-main .chart{height:235px}.table-scroll table{white-space:normal;font-size:11px;min-width:0}.table-scroll td,.table-scroll th{padding:10px 7px;line-height:1.25}.table-scroll th:last-child,.table-scroll td:last-child{display:none}.table-scroll th:first-child{min-width:68px}.table-scroll td:first-child{font-size:11px}.historical-summary p{font-size:12px}.chart-stats strong{font-size:14px}}
.pressure-config{margin-bottom:15px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.pressure-config h3{font-size:16px;margin-bottom:5px}.pressure-config .value{font-size:30px;color:var(--mint);font-weight:750;font-variant-numeric:tabular-nums;margin:6px 0}.pressure-config .unit{font-size:14px;margin-left:4px;color:var(--muted)}.pressure-config .field-row input{min-width:80px;max-width:170px}.pressure-config .hint{margin-top:8px}.pressure-mode{font-size:12px;min-height:34px;padding:5px 9px;max-width:100%}.pressure-config .controls{margin-top:8px}@media(max-width:620px){.pressure-config{grid-template-columns:1fr;gap:12px}.pressure-config .value{font-size:27px}.pressure-config .field-row input{max-width:none}.pressure-mode{max-width:155px}}
.weather-heading{display:flex;gap:14px;align-items:center}.weather-icon{display:grid;place-items:center;flex:none;width:76px;height:76px;border-radius:18px;background:#172c32;border:1px solid #415e64;font-size:43px;line-height:1}.forecast[data-level="change"]{border-color:#b98b51;background:linear-gradient(125deg,#3b2c24,#14272b 62%)}.forecast[data-level="change"] .weather-icon{background:#483421;border-color:#b98b51}.forecast[data-level="watch"] .weather-icon{background:#263e49;border-color:#587989}.forecast[data-level="stable"] .weather-icon{background:#193b31;border-color:#49745e}.forecast[data-level="change"] .outlook-badge{background:#4a3222;color:#ffdcaa;border-color:#b98b51}.weather-signals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:13px}.weather-signals>div{background:#0e20248c;border:1px solid #35524c;border-radius:11px;padding:10px}.weather-signals small{display:block;font-size:12px}.weather-signals strong{display:block;font-size:18px;margin-top:3px;font-variant-numeric:tabular-nums}.weather-evidence{display:flex;gap:6px;flex-wrap:wrap;margin-top:11px}.weather-evidence span{display:block;border:1px solid #45615d;background:#172b2d;color:#d0e6e2;border-radius:8px;padding:6px 9px;font-size:12px}.forecast .trend-grid{grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:620px){.weather-icon{width:57px;height:57px;font-size:33px}.weather-heading{gap:10px}.weather-signals{grid-template-columns:1fr 1fr}.forecast .trend-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.rain-lab{margin-top:15px;display:grid;gap:14px}.rain-lab .section-head{margin:0}.rain-lab .rain-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}.rain-lab .rain-block{padding:14px;background:#14262b;border:1px solid var(--line);border-radius:13px}.rain-lab .rain-block h3{font-size:16px;margin-bottom:5px}.rain-lab .rain-block p{color:var(--muted);font-size:13px;margin:5px 0 10px}.rain-lab .rain-block input,.rain-lab .rain-block select{width:100%;min-width:0}.rain-lab .rain-block .field-row{margin-top:8px}.rain-lab .rain-block button{flex:1}.rain-lab .rain-status{font-size:14px;color:var(--mint);font-weight:650;margin:6px 0 10px}.rain-lab .rain-forecast-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.rain-lab .rain-prob{padding:12px;border:1px solid #34564d;background:#142a27;border-radius:12px;min-width:0}.rain-lab .rain-prob strong{display:block;font-size:26px;color:var(--mint);margin:4px 0;line-height:1.2;font-variant-numeric:tabular-nums}.rain-lab .rain-prob small{font-size:12px;line-height:1.4;display:block}.rain-lab .rain-bar{height:5px;border-radius:9px;background:#304442;overflow:hidden;margin:8px 0}.rain-lab .rain-bar i{height:100%;width:0;display:block;background:var(--mint);border-radius:9px}.rain-lab .rain-events{display:grid;gap:6px}.rain-lab .rain-event{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px;border-top:1px solid var(--line);font-size:13px}.rain-lab .rain-event button{min-height:32px;padding:5px 9px;font-size:12px}.rain-lab .rain-event small{display:block}.rain-lab .rain-note{font-size:13px;color:var(--muted)}.rain-lab .rain-metrics{overflow:auto}.rain-lab .rain-metrics td,.rain-lab .rain-metrics th{padding:8px;font-size:12px}.rain-lab .rain-metrics th{white-space:normal}.rain-lab .rain-metrics td{white-space:nowrap}@media(max-width:620px){.rain-lab .rain-controls{grid-template-columns:1fr}.rain-lab .rain-forecast-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.rain-lab .rain-event{align-items:flex-start}.rain-lab{padding:13px}}

.external-card{margin:15px 0;padding:20px}.external-card .section-head{align-items:flex-start;gap:10px}.external-card .outlook-badge{white-space:normal;text-align:center}.external-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}.external-grid>div{background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:13px;min-width:0}.external-grid strong{display:block;font-size:clamp(18px,2.2vw,25px);font-variant-numeric:tabular-nums;margin:3px 0;overflow-wrap:anywhere}.external-links{display:flex;flex-wrap:wrap;gap:9px 18px;font-size:12px;margin-top:10px;color:var(--mint)}.external-links a{text-decoration:underline;text-underline-offset:3px}.external-card .footnote{margin-top:10px}.external-card .rain-note{margin-bottom:7px}@media(max-width:620px){.external-card{padding:14px}.external-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.external-card .section-head{flex-wrap:wrap}}


.om-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(120deg,#122f32,#18262b);border:1px solid var(--line);padding:16px;border-radius:13px}.om-summary strong,.om-summary .hint{display:block}.om-summary strong{font-size:clamp(20px,3vw,29px);margin:4px 0}.om-heading{font-size:15px;margin:22px 0 9px}.om-table-wrap{overflow-x:auto}.om-table{width:100%;border-collapse:collapse;min-width:320px;font-size:13px;font-variant-numeric:tabular-nums}.om-table th,.om-table td{text-align:left;padding:11px 8px;border-bottom:1px solid var(--line)}.om-table thead th{color:#a7bcb9;font-size:11px}.om-table tbody th{font-weight:500}.om-table td:last-child{color:#9de3ce}.om-hours{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.om-hour{display:flex;flex-direction:column;gap:6px;background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:14px;min-width:0}.om-hour-time{font-weight:700;font-variant-numeric:tabular-nums}.om-hour strong{font-size:26px;color:#82d2ff}.om-hour small{line-height:1.4}.om-track{height:6px;background:#30464f;border-radius:6px;overflow:hidden;margin:2px 0 5px}.om-track i{display:block;height:100%;background:#62c6f4;border-radius:6px}@media(max-width:560px){.om-hours{grid-template-columns:1fr}.om-hour{padding:11px}.om-table th,.om-table td{padding:9px 5px;font-size:12px}.om-summary{padding:13px}}


.om-config{margin:12px 0 16px;border:1px solid var(--line);background:var(--surface2);border-radius:13px;padding:12px 14px}.om-config summary{cursor:pointer;font-weight:680;color:var(--mint)}.om-config .hint{margin:8px 0;color:var(--muted)}.om-search,.om-search-result{display:flex;gap:9px;align-items:end;flex-wrap:wrap;margin:10px 0}.om-search label,.om-search-result label{display:grid;gap:5px;font-size:12px;color:var(--muted);flex:1;min-width:130px}.om-search label:first-child{flex:2}.om-search input,.om-search select,.om-search-result select{width:100%;min-width:0}.om-search-result[hidden]{display:none}.om-config-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.om-config-footer button{font-size:12px}.om-config-footer .hint{overflow-wrap:anywhere}


.station-auto{display:inline-flex;align-items:center;min-height:40px;padding:8px 13px;border:1px solid #365b50;border-radius:9px;background:#142b27;color:var(--mint);font-weight:680}.station-auto[hidden]{display:none}.cmp-history{margin-top:25px;padding-top:18px;border-top:1px solid var(--line)}.cmp-history h3{font-size:16px}.cmp-period{display:grid;gap:4px;font-size:12px;color:var(--muted)}.cmp-legend{display:flex;flex-wrap:wrap;gap:12px;color:var(--muted);font-size:11px;margin:12px 0}.cmp-legend span{display:flex;align-items:center;gap:6px}.cmp-dot{display:block;width:10px;height:10px;border-radius:50%}.cmp-dot.local{background:#92e4be}.cmp-dot.model{background:#82c2ec}.cmp-dot.gust{background:#f0b56f}.cmp-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}.cmp-chart{min-width:0;border:1px solid var(--line);border-radius:12px;background:var(--surface2);padding:14px}.cmp-chart h4{font-size:14px;margin:0 0 6px}.cmp-chart p{min-height:28px;margin-bottom:8px}.cmp-chart canvas{display:block;width:100%;height:180px}.cmp-chart .cmp-legend{margin:3px 0 0}.cmp-history>.hint{margin-top:10px}.om-table td:last-child{font-variant-numeric:tabular-nums}@media(max-width:650px){.cmp-charts{grid-template-columns:1fr}.cmp-chart canvas{height:174px}.station-auto{font-size:12px}}


.metric-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.metric-grid .metric{min-height:145px}.open-compact{margin:12px 0 18px;padding:16px}.open-compact .section-head{margin-bottom:8px}.open-condition{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0 12px}.open-condition strong{display:block;font-size:19px;color:var(--ink)}.open-condition small{display:block;font-size:11px;color:var(--muted);margin-top:4px}.compact-compare{min-width:0;font-size:12px;font-variant-numeric:tabular-nums}.compact-compare th,.compact-compare td{padding:10px 5px}.compact-compare th:first-child{font-weight:600}.compact-compare td:last-child{color:var(--mint)}.open-wind{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:12px 0}.open-wind>div{padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--surface2)}.open-wind small{display:block;color:var(--muted);font-size:11px}.open-wind strong{display:block;font-size:clamp(14px,2.2vw,20px);margin-top:5px;overflow-wrap:anywhere}.open-status{padding:8px 0;font-size:12px;color:var(--muted)}.open-status[data-state=error]{color:var(--amber)}.open-status[data-state=ok]{color:var(--mint)}.small-details{margin-top:10px;border-top:1px solid var(--line);padding-top:10px}.small-details summary,.advanced-fold summary{font-weight:650;cursor:pointer;color:var(--muted);font-size:13px}.small-details[open] summary,.advanced-fold[open] summary{color:var(--mint);margin-bottom:10px}.om-config.small-details{background:none;padding:10px 0 0;border:0;border-top:1px solid var(--line);border-radius:0}.small-details .om-hours{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.small-details .om-hour{padding:9px;gap:4px}.small-details .om-hour strong{font-size:20px}.small-details .om-hour small{font-size:11px}.forecast .main-trends{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.forecast .trend{padding:10px}.forecast .trend strong{font-size:20px}.forecast .weather-icon{width:50px;height:50px;font-size:23px}.forecast .footnote{font-size:11px;margin-top:9px}.chart-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.chart-tabs button{flex:1;min-width:80px;color:var(--muted);font-size:12px}.chart-tabs button[aria-pressed=true]{color:var(--mint);border-color:#527b68;background:#19332a}.charts{display:block}.charts .chart-card{margin-bottom:12px;min-width:0}.charts .chart{height:236px}.advanced-fold{margin:12px 0;padding:14px}.advanced-fold .pressure-config{margin-bottom:0}.advanced-fold .history-info{margin-top:10px}.advanced-fold .station-tools{margin-top:12px}.advanced-fold #motionMetric{margin-bottom:10px;min-height:95px}.advanced-fold .health-grid{margin-top:10px}.rain-lab:not([open]){display:block}.history-summary{margin-top:8px}.history-toolbar .small-details{margin-top:12px}@media(max-width:620px){.metric-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.metric-grid .metric{padding:10px 8px;min-height:104px}.metric-grid .value{font-size:clamp(16px,4.7vw,25px);white-space:normal}.metric-grid .value .unit{font-size:11px}.metric-grid .metric-label{font-size:10px;line-height:1.2}.metric-grid .hint{font-size:9px}.metric-grid .metric-spark{height:18px}.metric-grid .track{margin-top:5px}.open-compact{padding:12px}.compact-compare th,.compact-compare td{font-size:11px;padding:8px 4px}.open-wind>div{padding:8px}.forecast .main-trends{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.forecast .trend strong{font-size:17px}.forecast .trend span{font-size:10px}.charts .chart{height:218px}.chart-tabs button{min-width:65px;padding:8px 6px}.advanced-fold{padding:11px}}

.main-trends{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:620px){.chart-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.forecast .main-trends{grid-template-columns:repeat(2,minmax(0,1fr))}}

.network-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px}.network-metric{padding:17px;min-height:145px}.network-metric .network-label{font-size:12px;color:var(--muted);font-weight:650}.network-metric strong{display:block;font-size:25px;line-height:1.2;letter-spacing:-.5px;margin:12px 0 6px;overflow-wrap:anywhere}.network-metric small{display:block;color:var(--muted);font-size:12px}.network-metric[data-state="online"]{border-color:#426f58}.network-metric[data-state="online"] strong{color:var(--mint)}.network-metric[data-state="waiting"] strong{color:var(--amber)}.network-metric[data-state="offline"] strong{color:var(--red)}.pc-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.pc-actions button{flex:1 1 120px;min-height:42px}#pcRemoteId{width:100%;margin:8px 0;box-sizing:border-box}.network-path{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:10px 0 13px;color:var(--muted)}.network-path span{padding:7px 10px;border-radius:9px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font-size:12px}.network-path i{font-style:normal;color:var(--mint)}.network-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}.network-summary>div{padding:12px;background:var(--surface2);border:1px solid var(--line);border-radius:10px;min-width:0}.network-summary strong{display:block;margin:6px 0 2px;font-size:20px;line-height:1.2;overflow-wrap:anywhere}.network-summary small{font-size:11px}.net-gap-table{min-width:550px}.net-gap-table th,.net-gap-table td{padding:10px 12px}.network-controls{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.network-controls select{min-width:120px}.network-current-gap{padding:11px;margin:12px 0;border:1px solid #785047;border-radius:10px;background:#352a23;color:#f5c397;font-size:13px}.network-note{font-size:12px;color:var(--muted);margin-top:10px;line-height:1.6}@media(max-width:620px){.network-grid{grid-template-columns:1fr 1fr;gap:8px}.network-metric{min-height:120px;padding:13px}.network-metric:last-child{grid-column:1/-1;min-height:0}.network-metric strong{font-size:22px}.network-summary{grid-template-columns:1fr 1fr}.network-summary>div:last-child{grid-column:1/-1}.network-controls{width:100%}.network-controls select{flex:1}}

</style>
</head>
<body>
<header class="header"><div class="wrap header-inner"><div class="brand-icon" aria-hidden="true"></div><div><div class="brand">Sentinela Cloud</div><div class="brand-sub">Monitoramento privado · Treevo</div></div><div class="header-end"><a class="site-link" href="/">Site da Treevo ↗</a><div id="status" class="status"><span class="dot"></span><span id="statusText">Conectando…</span></div></div></div></header>
<div class="wrap layout">
<nav class="sidebar" aria-label="Navegação do painel">
<div class="nav-label">Monitoramento</div>
<a class="nav-item active" href="#overview"><span class="nav-icon" aria-hidden="true">⊞</span>Visão geral</a>
<a class="nav-item" id="networkNav" href="#network"><span class="nav-icon" aria-hidden="true">⇄</span>Rede</a>
<a class="nav-item" href="#history"><span class="nav-icon" aria-hidden="true">⌁</span>Histórico</a>
<a class="nav-item" href="#diagnostics"><span class="nav-icon" aria-hidden="true">◉</span>Diagnóstico</a>
<hr class="nav-rule">
<a class="nav-item" href="#stations"><span class="nav-icon" aria-hidden="true">＋</span>Estações</a>
<div class="sidebar-foot">Sentinela Weather<br>Estação meteorológica e Wi-Fi sensing</div>
</nav>
<main class="main">
<section id="overview" class="section">
<div class="hero"><div class="hero-copy"><h1>Monitoramento ambiental</h1><p id="stationLocation">Selecione uma estação.</p></div><div class="hero-meta"><strong id="lastSeen">Aguardando dados</strong><span id="updated">Última transmissão —</span></div></div>
<div class="controls-bar"><div class="station-picker"><label for="device" id="stationPickerLabel">Estação</label><span id="stationAuto" class="station-auto" hidden></span><select id="device"><option value="">Nenhuma estação</option></select></div><div class="controls"><button id="auto" class="live-toggle" aria-pressed="true">Atualização automática</button><button id="refresh"><span class="refresh-icon" aria-hidden="true">↻</span>Atualizar</button></div></div>
<div id="error" class="notice" role="status" hidden></div>
<div id="empty" class="empty"><h2>Nenhuma medição ainda</h2><p>Cadastre uma estação e configure sua chave no ESP32 para começar a receber as medições.</p><a href="#stations">Gerenciar estações ↗</a></div>

<div id="liveMetrics" hidden>
<div class="metric-grid">
<article class="card metric temp"><div class="metric-label">Temperatura</div><div class="value" id="temperature">—</div><div class="hint" id="heatHint">Sensação térmica —</div><canvas id="sparkTemp" class="metric-spark" aria-hidden="true"></canvas></article>
<article class="card metric hum"><div class="metric-label">Umidade relativa</div><div class="value" id="humidity">—</div><div class="hint" id="dewHint">Ponto de orvalho —</div><div class="track" aria-hidden="true"><span id="humidityBar"></span></div></article>
<article id="pressureMetric" class="card metric press"><div class="metric-label">Pressão atmosférica local</div><div class="value" id="pressure">—</div><div class="hint" id="pressureHint">Pressão local —</div><canvas id="sparkPress" class="metric-spark" aria-hidden="true"></canvas></article>

</div>
<article id="weatherForecast" class="card forecast" data-level="unknown"><div class="forecast-main"><div><div class="weather-heading"><div id="weatherIcon" class="weather-icon" aria-hidden="true">⏳</div><div><div class="forecast-kicker">Tendência local · próximas horas</div><h2 id="weather">Coletando histórico</h2></div></div><p id="weatherDetail">Aguardando dados de pressão válidos.</p><p class="analysis-meta" id="forecastBasis">Origem: histórico de pressão da estação.</p><div id="weatherEvidence" class="weather-evidence"></div></div><span class="outlook-badge" id="forecastConfidence">Aguardando dados</span></div>
<div class="trend-grid main-trends"><div class="trend"><span>Últimas 3 h</span><strong id="trend3" class="unknown">—</strong><span id="trend3label">Sem histórico</span></div>
<div class="trend"><span>Últimas 6 h</span><strong id="trend6" class="unknown">—</strong><span id="trend6label">Sem histórico</span></div>
<div class="trend"><span>Últimas 12 h</span><strong id="trend12" class="unknown">—</strong><span id="trend12label">Sem histórico</span></div>
<div class="trend"><span>Últimas 24 h</span><strong id="trend24" class="unknown">—</strong><span id="trend24label">Sem histórico</span></div></div>
<details class="small-details"><summary>Mais detalhes da tendência local</summary><div class="weather-signals"><div><small>Temperatura · 30 min</small><strong id="tempChange">—</strong></div><div><small>Umidade · 30 min</small><strong id="humChange">—</strong></div><div><small>Diferença até o orvalho</small><strong id="dewGap">—</strong></div></div>
<div class="trend-grid"><div class="trend"><span>Últimos 15 min</span><strong id="trend15m" class="unknown">—</strong><span id="trend15mlabel">Sem histórico</span></div>
<div class="trend"><span>Últimos 30 min</span><strong id="trend30m" class="unknown">—</strong><span id="trend30mlabel">Sem histórico</span></div>
<div class="trend"><span>Última 1 h</span><strong id="trend1" class="unknown">—</strong><span id="trend1label">Sem histórico</span></div>
</div></details><p class="footnote">Estimativa experimental por pressão local, temperatura e umidade. Os ícones representam sinais, não observação do céu. Não confirma chuva, vento, raios ou tempestade; consulte os avisos meteorológicos oficiais. Limiares iniciais sujeitos a calibração com dados reais.</p><a class="report-link" href="#history">Ver histórico e medições ↓</a></article>
</div>


<article class="card open-compact" id="openMeteoWeather">
<div class="section-head"><div><h2>Open-Meteo</h2><p id="omLocationName">Carregando município…</p></div><span class="outlook-badge" id="omBadge">Consultando</span></div>
<div class="open-condition"><div><strong id="omCondition">—</strong><small id="omTime">Aguardando consulta</small></div><button id="omRefresh" type="button">Atualizar</button></div>
<div class="om-table-wrap"><table class="om-table compact-compare"><thead><tr><th>Medição</th><th>ESP32</th><th>Open-Meteo</th><th>Diferença</th></tr></thead><tbody>
<tr><th>Temperatura</th><td id="cmpLocalTemp">—</td><td id="cmpModelTemp">—</td><td id="cmpDiffTemp">—</td></tr>
<tr><th>Umidade</th><td id="cmpLocalHum">—</td><td id="cmpModelHum">—</td><td id="cmpDiffHum">—</td></tr>
<tr><th>Pressão local</th><td id="cmpLocalRawPressure">—</td><td id="cmpModelRawPressure">—</td><td id="cmpDiffRawPressure">—</td></tr>
<tr id="cmpMslRow" hidden><th>Pressão MSL</th><td id="cmpLocalPressure">—</td><td id="cmpModelPressure">—</td><td id="cmpDiffPressure">—</td></tr>
</tbody></table></div>
<div class="open-wind"><div><small>Vento · modelo</small><strong id="cmpModelWind">—</strong></div><div><small>Rajadas</small><strong id="cmpModelGust">—</strong></div><div><small>Direção</small><strong id="cmpModelDirection">—</strong></div></div>
<p class="hint" id="omCompareNote">Diferença = ESP32 − Open-Meteo. Vento sem sensor local.</p>
<p class="hint open-status" id="omStatus" role="status">Consultando Open-Meteo…</p>
<details class="small-details" id="omForecastDetails"><summary>Previsão das próximas 3 horas</summary><div id="omForecast" class="om-hours" aria-live="polite"></div><p class="footnote">Estimativas da Open-Meteo, não medições no sítio.</p></details>
<details class="om-config small-details" id="omConfig"><summary>Configurar município</summary>
<p class="hint">Local da estimativa meteorológica, salvo no site.</p>
<div class="om-search"><label for="omCitySearch">Município<input id="omCitySearch" type="search" maxlength="100" placeholder="Ex.: Novo Hamburgo" autocomplete="off"></label><label for="omCountry">País<select id="omCountry"><option value="BR">Brasil</option><option value="">Todos os países</option></select></label><button id="omSearch" type="button">Pesquisar</button></div>
<div class="om-search-result" id="omResultBox" hidden><label for="omResults">Escolher município<select id="omResults"><option value="">Selecione o resultado</option></select></label><button id="omSave" type="button" class="primary" disabled>Salvar localização</button></div>
<p id="omConfigStatus" class="hint" role="status"></p><div class="om-config-footer"><span id="omCoordinates" class="hint">Aguardando localização</span><button id="omReset" type="button">Voltar para Lomba Grande</button></div></details>
<details class="small-details" id="omDiagnostics"><summary>Detalhes da integração</summary><p class="hint" id="omSurface"></p><p class="hint" id="cmpTimes"></p><p class="hint">Consulta no servidor a cada 5 minutos. Se necessário, consulta direta à Open-Meteo pelo navegador. O modelo não é uma medição real e não entra no histórico do ESP32.</p><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Fonte: Open-Meteo (CC BY 4.0)</a></details>
</article>


</section>

<section id="network" class="section">
<div class="section-head"><div><h2>Sentinela Network</h2><p>Conexão da estação com a nuvem · dados reais do ESP32</p></div><div class="network-controls"><label for="networkPeriod" class="muted">Período</label><select id="networkPeriod"><option value="24">24 horas</option><option value="168">7 dias</option></select><button id="networkRefresh" type="button">Atualizar rede</button></div></div>
<div class="network-grid">
<article id="netEspCard" class="card network-metric" data-state="waiting"><div class="network-label">ESP32 · conexão</div><strong id="netEspState">Aguardando</strong><small id="netLastSeen">Última transmissão —</small><small id="netStationName">—</small></article>
<article class="card network-metric"><div class="network-label">Sinal Wi-Fi do ESP32</div><strong id="netRssi">—</strong><small id="netRssiLabel">Sem leitura</small><small id="netRssiStats">—</small></article>
<article id="pcCard" class="card network-metric" data-state="waiting"><div class="network-label">Computador de casa</div><strong id="pcState">Aguardando</strong><small id="pcDetail" role="status">Consultando o ESP32…</small><div class="pc-actions"><button id="pcWake" type="button" disabled>Ligar PC</button><button id="pcOpen" type="button">Acessar PC</button></div><details class="small-details"><summary>Configurar acesso</summary><label class="muted" for="pcRemoteId">ID do RustDesk do PC</label><input id="pcRemoteId" inputmode="text" autocomplete="off" maxlength="60" placeholder="Ex.: 123 456 789"><small>Fica salvo só neste aparelho. É preciso ter o aplicativo RustDesk instalado aqui também; a senha é pedida por ele.</small></details></article>
</div>
<article class="card"><h3>Comunicação da estação</h3><div class="network-path" aria-label="Caminho da transmissão"><span>ESP32</span><i>→</i><span>Wi-Fi / roteador</span><i>→</i><span>Internet</span><i>→</i><span>Sentinela Cloud</span></div><p class="network-note" id="netInterpretation">Aguardando transmissão para analisar a conexão.</p>
<div id="netCurrentGap" class="network-current-gap" hidden></div>
<div class="network-summary"><div><small>Registros recebidos</small><strong id="netSamples">—</strong><small id="netSampleSpan">No período selecionado</small></div><div><small>Intervalos de 10 min ou mais</small><strong id="netGapCount">—</strong><small>Entre envios registrados</small></div><div><small>Último retorno de sinal</small><strong id="netLastRecovery">—</strong><small id="netLastGapLength">Sem intervalo confirmado</small></div></div>
<p class="network-note" id="netHistoryStatus" role="status">Carregando registros de conexão…</p>
<details class="small-details" open><summary>Histórico de interrupções de transmissão</summary>
<div class="table-scroll"><table class="net-gap-table"><thead><tr><th>Último envio antes da pausa</th><th>Primeiro envio depois</th><th>Intervalo</th></tr></thead><tbody id="netGapRows"><tr><td colspan="3">Aguardando registros.</td></tr></tbody></table></div>
</details><p class="network-note">Um intervalo sem transmissão pode resultar de falta de energia, falha de Wi-Fi, internet, reinício do ESP32 ou falha no envio. Não comprova falta de luz nem que o computador esteja desligado. O ESP32 informa apenas se o PC respondeu na rede; o IP e o MAC do computador não são enviados ao servidor.</p>
</article>
</section>

<section id="history" class="section">
<div class="section-head"><div><h2>Histórico de medições</h2><p>Veja os registros armazenados e compare a evolução no tempo.</p></div></div>
<div class="card history-toolbar"><label class="muted" for="days">Período a analisar</label><select id="days" hidden aria-hidden="true" tabindex="-1"><option value="0.041666666666666664">1 h</option><option value="0.125">3 h</option><option value="0.25" selected>6 h</option><option value="0.5">12 h</option><option value="1">24 h</option><option value="7">7 dias</option><option value="30">30 dias</option></select>
<div class="periods" id="periods" aria-label="Período do histórico"><button data-days="0.041666666666666664" aria-pressed="false">1 h</button><button data-days="0.125" aria-pressed="false">3 h</button><button data-days="0.25" aria-pressed="true">6 h</button><button data-days="0.5" aria-pressed="false">12 h</button><button data-days="1" aria-pressed="false">24 h</button><button data-days="7" aria-pressed="false">7 d</button><button data-days="30" aria-pressed="false">30 d</button></div>
<details class="small-details"><summary>Consultar data ou exportar</summary><div class="history-controls"><div class="date-control"><label for="historyDate">Consultar data (até o fim do dia)</label><input type="date" id="historyDate" aria-label="Data final do histórico"></div><button id="historyNow">Até agora</button><button id="historyLast">Até último envio</button><button id="csv">Exportar CSV</button></div>
</details><div class="history-summary"><span id="historyCount">Nenhuma amostra</span><span id="historyInterval">—</span></div></div>
<div class="chart-tabs" id="chartTabs" aria-label="Gráfico do ESP32">
<button data-chart="Pressure" aria-pressed="true">Pressão</button><button data-chart="Temp" aria-pressed="false">Temperatura</button><button data-chart="Hum" aria-pressed="false">Umidade</button><button data-chart="Motion" aria-pressed="false">Movimento</button></div>
<div class="charts"><article id="historyChartPressure" class="card chart-card pressure-main" style="--accent:var(--mint)"><div class="chart-head"><h3 class="chart-label" id="pressureChartLabel">Pressão local</h3><select id="pressureMode" class="pressure-mode" aria-label="Tipo de pressão no gráfico"><option value="pressure">Pressão local</option><option value="pressureCorrected" disabled>Nível do mar (estimada)</option></select></div><p class="chart-help" id="pressureChartHelp">Pressão local em hPa · toque na linha para consultar valor e horário.</p><canvas class="chart" id="chartPress" role="img" aria-label="Histórico de pressão"></canvas><div class="chart-stats" id="statsPress"><span class="stat-empty">Sem dados</span></div></article>
<article id="historyChartTemp" class="card chart-card" hidden style="--accent:var(--amber)"><div class="chart-head"><h3 class="chart-label">Temperatura</h3><span class="chart-unit">°C</span></div><canvas class="chart" id="chartTemp" role="img" aria-label="Histórico de temperatura"></canvas><div class="chart-stats" id="statsTemp"><span class="stat-empty">Sem dados</span></div></article>
<article id="historyChartHum" class="card chart-card" hidden style="--accent:var(--blue)"><div class="chart-head"><h3 class="chart-label">Umidade relativa</h3><span class="chart-unit">%</span></div><canvas class="chart" id="chartHum" role="img" aria-label="Histórico de umidade"></canvas><div class="chart-stats" id="statsHum"><span class="stat-empty">Sem dados</span></div></article>

<article id="historyChartMotion" class="card chart-card" hidden style="--accent:var(--violet)"><div class="chart-head"><h3 class="chart-label">Intensidade de movimento</h3><span class="chart-unit">pontos</span></div><canvas class="chart" id="chartMotion" role="img" aria-label="Histórico de movimento"></canvas><div class="chart-stats" id="statsMotion"><span class="stat-empty">Sem dados</span></div></article>
</div>

<details class="card advanced-fold" id="historyDetails"><summary>Resumo do período e registros detalhados</summary><div class="history-info">
<div class="card"><small>Registros encontrados</small><strong id="totalSamples">—</strong><div class="sub" id="sampleRange">Aguardando histórico</div></div>
<div class="card"><small>Variação da pressão no período</small><strong id="periodDelta">—</strong><div class="sub" id="periodDeltaDetail">Entre primeiro e último registro válido</div></div>
<div class="card"><small>Variação da temperatura</small><strong id="periodTempDelta">—</strong><div class="sub" id="periodTempDetail">Entre primeiro e último registro válido</div></div>
</div>
<div class="card historical-summary"><h3 id="historicTitle">Resumo do período</h3><p id="historicDetails">Aguardando medições registradas.</p><p id="historyQuality" class="pressure-note"></p></div>
<p class="historical-note" id="historyCoverage">As linhas são interrompidas quando faltam registros.</p>
<div class="card table-card"><div class="table-head"><h3>Registros detalhados</h3><small id="tableDescription">Data e hora de cada registro · 20 por página</small></div><div class="table-scroll" tabindex="0" aria-label="Tabela de medições"><table><thead><tr><th>Data / hora</th><th>Temp.</th><th>Umid.</th><th>Pressão</th><th>Variação*</th><th>Movimento</th></tr></thead><tbody id="historyRows"><tr><td colspan="6" class="table-empty">Nenhuma medição registrada.</td></tr></tbody></table></div><div class="table-controls"><button id="tablePrev" disabled>← Anteriores</button><span id="tablePage">0 registros</span><button id="tableNext" disabled>Mais antigos →</button></div><div class="table-head"><small>* Diferença em hPa em relação ao registro imediatamente anterior disponível. Pressão local; grupos exibem médias.</small></div></div></details></section>
<details id="rainLab" class="card advanced-fold rain-lab" hidden><summary>Aprendizado local de chuva</summary><div class="section-head"><div><h2>Aprendizado de chuva</h2><p>Modelo local com validação por observações reais.</p></div><button id="mlTrain">Treinar agora</button></div>
<div id="mlStatus" class="rain-note" role="status">Carregando modelo e registros…</div>
<div class="rain-forecast-grid">
<div class="rain-prob"><small>Próximos 30 min</small><strong id="mlProb30">—</strong><div class="rain-bar"><i id="mlBar30"></i></div><small id="mlSamples30">Sem modelo</small></div>
<div class="rain-prob"><small>Próxima 1 h</small><strong id="mlProb60">—</strong><div class="rain-bar"><i id="mlBar60"></i></div><small id="mlSamples60">Sem modelo</small></div>
<div class="rain-prob"><small>Próximas 2 h</small><strong id="mlProb120">—</strong><div class="rain-bar"><i id="mlBar120"></i></div><small id="mlSamples120">Sem modelo</small></div>
<div class="rain-prob"><small>Próximas 3 h</small><strong id="mlProb180">—</strong><div class="rain-bar"><i id="mlBar180"></i></div><small id="mlSamples180">Sem modelo</small></div>
</div><div id="mlForecastTime" class="rain-note">Os percentuais aparecem somente após exemplos suficientes.</div>
<div class="rain-controls"><div class="rain-block"><h3>Registrar chuva</h3><p>Marque quando começou e quando terminou. O horário pode ser preenchido depois, se tu souber a hora real.</p><div class="rain-status" id="rainState">Verificando registros…</div><label class="field-label" for="rainTime">Horário do evento (vazio = agora)</label><input type="datetime-local" id="rainTime"><div class="field-row"><button id="rainStart" class="primary">Começou a chover</button><button id="rainEnd">Parou de chover</button></div></div>
<div class="rain-block"><h3>Confirmar tempo sem chuva</h3><p>Marque somente quando tu sabe que todo o intervalo ficou seco. Ausência de registro não significa que não choveu.</p><label class="field-label" for="dryDuration">Duração antes do horário acima</label><select id="dryDuration"><option value="30">30 min</option><option value="60">1 hora</option><option value="120">2 horas</option><option value="180" selected>3 horas</option><option value="360">6 horas</option><option value="720">12 horas</option></select><div class="field-row"><button id="rainDry">Confirmar período seco</button></div></div></div>
<div class="rain-block"><h3>Desempenho das previsões · últimos 30 dias</h3><p>Acertos reais são avaliados apenas quando existe confirmação do resultado. Previsões sem confirmação não entram na taxa. Brier: menor é melhor (0 = perfeito).</p><div class="rain-metrics"><table><thead><tr><th>Horizonte</th><th>Acertos / avaliadas</th><th>Taxa</th><th>Brier</th><th>Sem confirmação</th><th>Pendentes</th><th>Teste histórico*</th></tr></thead><tbody id="mlMetrics"></tbody></table></div><p>* Teste cronológico separado do treinamento. Taxas com poucos casos são instáveis e não garantem acertos futuros.</p></div>
<div class="rain-block"><h3>Observações confirmadas</h3><p id="rainCounts">—</p><div id="rainEvents" class="rain-events"></div></div>
<p class="rain-note">Treinamento diário automático e emissão de previsões a cada 30 minutos, inclusive com o painel fechado. Usa pressão local, tendência, temperatura, ponto de orvalho e umidade. Percentuais são estimativas experimentais não calibradas, sem garantia de chuva. Sensores externos de vento/chuva ainda não conectados. Consulte alertas oficiais.</p></details><section id="diagnostics" class="section">
<div class="section-head"><div><h2>Diagnóstico da estação</h2><p>Estado do sensor, conexão e atividade estimada.</p></div></div>
<details class="card advanced-fold"><summary>Ver diagnóstico e movimento</summary><details id="pressureConfig" class="card advanced-fold" hidden><summary>Configurar altitude e pressão ao nível do mar</summary><div class="pressure-config"><div><h3>Pressão ao nível do mar (estimada)</h3><div class="value" id="mslValue">—</div><div class="hint" id="mslInfo">Informe a altitude real do sensor para calcular.</div><div class="hint" id="firmwareMSL">Valor enviado pelo ESP32: —</div></div><div><label class="field-label" for="stationAltitude">Altitude do sensor acima do nível do mar (m)</label><div class="field-row"><input id="stationAltitude" type="number" min="-100" max="1500" step="0.1" placeholder="Ex.: 50" inputmode="decimal"><button id="saveAltitude" class="primary">Salvar altitude</button></div><div class="controls"><button id="clearAltitude" type="button">Limpar altitude</button></div><p class="hint" id="altitudeStatus" role="status">Configuração por estação, neste navegador. A pressão original permanece intacta.</p></div></div></details><article id="motionMetric" class="card metric motion"><div class="metric-label">Movimento estimado</div><div class="value" id="movement">—</div><div class="hint" id="motionHint">Estimativa por Wi-Fi</div><div class="track" aria-hidden="true"><span id="motionBar"></span></div></article><div class="health-grid">
<div class="card health"><small>Sensor instalado</small><strong id="sensor">—</strong><div class="hint" id="sensorHealth">Aguardando dados</div></div>
<div class="card health"><small>Sinal Wi-Fi</small><strong id="rssi">—</strong><div class="hint" id="signalQuality">Sem leitura</div><div class="signal-bars" id="signalBars" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
<div class="card health"><small>Eventos de movimento</small><strong id="events">—</strong><div class="hint">Desde o último reinício do ESP32. Não representa contagem de pessoas.</div></div>
<div class="card health"><small>Qualidade da pressão</small><strong id="qualityState">—</strong><div class="hint" id="qualityDetail">Verificação de faixa regional e disponibilidade.</div></div>
</div>
</details></section>
<section id="stations" class="section">
<div class="section-head"><div><h2>Gerenciar estações</h2><p>As chaves são privadas e os registros antigos são preservados.</p></div><button id="setup">Inicializar banco</button></div>
<details class="card advanced-fold"><summary>Gerenciar cadastro e chaves</summary><div class="station-tools">
<div class="card"><h3>Cadastrar um ESP32</h3><p class="muted" style="font-size:12px;margin-top:4px">Gere uma chave para a nova estação.</p><div class="field-row"><label class="field-label" for="newName" hidden>Nome da estação</label><input id="newName" maxlength="80" aria-label="Nome da nova estação" placeholder="Ex.: Estação do sítio"><button class="primary" id="create">Cadastrar</button></div>
<div id="tokenBox" class="token-holder" hidden><small>Copie a chave agora. Ela será exibida uma única vez.</small><div class="token" id="token"></div><div class="controls"><button id="copy">Copiar chave</button><button id="hideToken">Ocultar chave</button></div></div>
</div>
<div class="card"><div class="section-head" style="margin-bottom:2px"><h3>Estações ativas</h3><span id="stationCount" class="muted">0</span></div><div id="stationList" class="station-list"><p class="muted">Aguardando consulta…</p></div><div class="admin-actions"><button id="revoke" class="danger" disabled>Desativar selecionada</button><small>Interrompe novos envios, sem apagar os dados.</small></div></div>
</div>
</details></section>
<footer class="footer"><span>Sentinela Cloud · Dados da estação ESP32, armazenados na Cloudflare.</span><span>Uso experimental. Movimento por Wi-Fi não confirma ocupação ou identificação de pessoas.</span></footer>
</main>
</div>
<script>
'use strict';
const $=id=>document.getElementById(id),BASE='/sentinela-cloud/api/';
let devices=[],history=[],current=null,pressureSummary=null,currentDevice=null,loading=false,pending=false,listReady=false,auto=true,connectionError=false,interval=null,selectedPeriod=null,windowStart=null,windowEnd=null,endMode='now',anchorEnd=null,tablePage=0;
const hover={},finite=n=>typeof n==='number'&&Number.isFinite(n),validPressure=n=>finite(n)&&n>=850&&n<=1100;
const fmt=(n,d=1)=>finite(n)?n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const unit=(n,u,d=1)=>fmt(n,d)+(finite(n)?' '+u:'');
const date=t=>t?new Date(t).toLocaleString('pt-BR'):'—';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function set(id,v){$(id).textContent=v;}
function alertMsg(s){set('error',s||'');$('error').hidden=!s;}
function status(s,cls=''){$('status').className='status '+cls;set('statusText',s);}
function value(id,n,u,d=1){const el=$(id);el.textContent=fmt(n,d);if(finite(n)){const s=document.createElement('span');s.className='unit';s.textContent=u;el.append(s);}}
function bar(id,n){$(id).style.width=clamp(finite(n)?n:0,0,100)+'%';}
function ageText(ms){const s=Math.floor(Math.max(0,ms)/1000);return s<5?'Agora mesmo':s<60?'Há '+s+' s':s<3600?'Há '+Math.floor(s/60)+' min':s<86400?'Há '+Math.floor(s/3600)+' h':'Há '+Math.floor(s/86400)+' dias';}
function signal(n){return !finite(n)?0:n>=-55?4:n>=-67?3:n>=-75?2:1;}
let stationAltitude=null, altitudeDevice=null;
function pressureKey(){return $('pressureMode').value==='pressureCorrected'&&stationAltitude!==null?'pressureCorrected':'pressure';}
function validAltitude(n){return finite(n)&&n>=-100&&n<=1500;}
function correctedPressure(r,h){
 if(!r||!validPressure(r.pressure)||!validAltitude(h)||!finite(r.temperature)||r.temperature< -50||r.temperature>100)return null;
 const t=r.temperature,kelvin=t+273.15;
 const vapor=finite(r.humidity)&&r.humidity>=0&&r.humidity<=100?r.humidity/100*6.112*Math.exp(17.67*t/(t+243.5)):0;
 const virtual=kelvin/(1-0.378*vapor/r.pressure);
 const mean=virtual+0.00325*h;
 const p=r.pressure*Math.exp(9.80665*h/(287.05*mean));
 return finite(p)?p:null;
}
function altitudeKey(id){return 'sentinela.seaLevelAltitude.v1.'+id;}
function loadAltitude(){
 const id=currentDevice?.id||null;
 if(id===altitudeDevice)return;
 altitudeDevice=id;stationAltitude=null;
 if(id){try{const raw=localStorage.getItem(altitudeKey(id));if(raw!==null&&raw.trim()!==''&&validAltitude(Number(raw)))stationAltitude=Number(raw);}catch{}}
 $('stationAltitude').value=stationAltitude===null?'':stationAltitude;
 $('pressureMode').value='pressure';
 set('altitudeStatus','Configuração por estação, neste navegador. A pressão original permanece intacta.');
}
function derivePressure(){
 for(const r of history){r.pressureCorrected=correctedPressure(r,stationAltitude);r.pressureCorrectedCount=finite(r.pressureCorrected)?(r.pressureCount??1):0;}
}
function updatePressureConfig(){
 loadAltitude();$('pressureConfig').hidden=!currentDevice;
 const r=current,p=correctedPressure(r,stationAltitude);
 value('mslValue',p,'hPa');
 set('mslInfo',stationAltitude===null?'Informe a altitude real do sensor para calcular.':finite(p)?'Altitude: '+fmt(stationAltitude)+' m · ajuste '+signed(p-r.pressure,'hPa')+' · '+(finite(r.humidity)?'temperatura e umidade':'temperatura (sem umidade)'):'Aguardando pressão e temperatura válidas.');
 set('firmwareMSL','Valor enviado pelo ESP32: '+unit(validPressure(r?.pressureMSL)?r.pressureMSL:null,'hPa')+' (não recalculado)');
 $('pressureMode').options[1].disabled=stationAltitude===null;
 if(stationAltitude===null)$('pressureMode').value='pressure';
}
function updatePressureLabel(){
 const corrected=pressureKey()==='pressureCorrected';
 set('pressureChartLabel',corrected?'Pressão ao nível do mar (estimada)':'Pressão local');
 set('pressureChartHelp',corrected?'Estimativa em hPa com a altitude cadastrada; grupos usam médias de temperatura e pressão.':'Pressão local em hPa · toque na linha para consultar valor e horário.');
}
function applyAltitude(h){
 const id=currentDevice?.id;if(!id)return;
 try{if(h===null)localStorage.removeItem(altitudeKey(id));else localStorage.setItem(altitudeKey(id),String(h));}catch{alertMsg('Não foi possível salvar a altitude neste navegador.');return;}
 stationAltitude=h;$('stationAltitude').value=h===null?'':h;
 set('altitudeStatus',h===null?'Altitude removida.':'Altitude salva para esta estação neste navegador.');
 delete hover.chartPress;renderLatest();renderHistory();
}
function valid(r,key){return finite(r[key])&&(!(key==='pressure'||key==='pressureMSL')||(validPressure(r.pressure)&&validPressure(r[key])));}
function trend(id,n,hide){const el=$(id);el.className=!finite(n)||hide?'unknown':n>=.3?'up':n<=-.3?'down':'';el.textContent=hide||!finite(n)?'—':(n>0?'+':'')+fmt(n);if(!hide&&finite(n)){const s=document.createElement('span');s.className='small-unit';s.textContent='hPa';el.append(s);}set(id+'label',hide||!finite(n)?'Sem histórico':n>=.3?'↗ Subindo':n<=-.3?'↘ Caindo':'→ Estável');}
async function api(path,method='GET',data){const response=await fetch(BASE+path,{method,cache:'no-store',credentials:'same-origin',...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});let result;try{result=await response.json();}catch{throw Error('O servidor do Sentinela não respondeu.');}if(!response.ok)throw Error(result.erro||('Erro '+response.status));return result;}
function renderStations(){const box=$('stationList');box.replaceChildren();set('stationCount',devices.length+' ativa'+(devices.length===1?'':'s'));if(!devices.length){let p=document.createElement('p');p.className='muted';p.textContent='Nenhuma estação ativa. Cadastre um ESP32 para começar.';box.append(p);}for(const d of devices){const entry=document.createElement('div');entry.className='station-entry';const details=document.createElement('div'),name=document.createElement('div'),hint=document.createElement('small'),button=document.createElement('button');name.className='station-name';name.textContent=d.name;hint.textContent=(d.enabled?'Ativa':'Desativada')+(d.last_seen?' · '+date(d.last_seen):' · Sem envio');details.append(name,hint);button.textContent=d.id===$('device').value?'Selecionada':'Selecionar';button.disabled=d.id===$('device').value;button.onclick=()=>{$('device').value=d.id;selectStation();document.getElementById('overview').scrollIntoView();};entry.append(details,button);box.append(entry);}const d=devices.find(d=>d.id===$('device').value);$('revoke').disabled=!d||!d.enabled;}
async function list(){
 const r=await api('devices');
 devices=(Array.isArray(r.devices)?r.devices:[]).filter(d=>d.enabled===1||d.enabled===true).sort((a,b)=>(b.last_seen||0)-(a.last_seen||0)||(b.created_at||0)-(a.created_at||0)||String(a.id).localeCompare(String(b.id)));
 listReady=true;const old=$('device').value,sel=$('device');sel.replaceChildren();
 if(!devices.length)sel.add(new Option('Nenhuma estação ativa',''));
 for(const d of devices)sel.add(new Option(d.name,d.id));
 sel.value=devices.some(d=>d.id===old)?old:(devices[0]?.id||'');
 sel.hidden=devices.length===1;$('stationAuto').hidden=devices.length!==1;$('stationPickerLabel').hidden=devices.length===1;
 set('stationAuto',devices.length===1?devices[0].name+' · seleção automática':'');renderStations();
}
let weatherSnapshot=null,weatherRequest=null,weatherLastAttempt=0;
function windowMean(rows,key,end){
 const check=key==='pressure'?validPressure:key==='humidity'?v=>finite(v)&&v>=0&&v<=100:v=>finite(v)&&v>=-50&&v<=100;
 const a=rows.filter(r=>finite(r.ts)&&r.ts>=end-10*60000&&r.ts<=end&&check(r[key])).sort((a,b)=>a.ts-b.ts);
 if(a.length<2||a.at(-1).ts-a[0].ts<30000||end-a.at(-1).ts>360000)return null;
 return a.reduce((sum,r)=>sum+r[key],0)/a.length;
}
function wxDelta(rows,key,end,min){
 const now=windowMean(rows,key,end),prior=windowMean(rows,key,end-min*60000);return now===null||prior===null?null:Math.round((now-prior)*100)/100;
}
function estimateWeather(rows,r,p){
 const d15=wxDelta(rows,'pressure',r.ts,15),d30=wxDelta(rows,'pressure',r.ts,30),dT=wxDelta(rows,'temperature',r.ts,30),dH=wxDelta(rows,'humidity',r.ts,30);
 const d1=finite(p?.trend1)?p.trend1:null,d3=finite(p?.trend3)?p.trend3:null,d6=finite(p?.trend6)?p.trend6:null;
 const gap=finite(r.temperature)&&finite(r.dewPoint)&&r.dewPoint<=r.temperature+.2?Math.max(0,r.temperature-r.dewPoint):null;
 const humid=(finite(r.humidity)&&r.humidity>=85)||(gap!==null&&gap<=2.5);
 const rising=(d15!==null&&d15>=.8)||(d30!==null&&d30>=1.2)||(d1!==null&&d1>=2);
 const falling=(d15!==null&&d15<=-.8)||(d30!==null&&d30<=-1.2)||(d1!==null&&d1<=-2);
 const cooling=dT!==null&&dT<=-1.5,moistening=dH!==null&&dH>=5;
 const signals=[];
 if(rising)signals.push('Pressão subindo rapidamente');
 if(falling)signals.push('Pressão caindo rapidamente');
 if(cooling)signals.push('Temperatura em queda');
 if(moistening)signals.push('Umidade subindo');
 if(humid)signals.push('Ar muito úmido');
 if(d3!==null&&d3<=-2)signals.push('Queda de pressão em 3 h');
 if(d6!==null&&d6<=-3)signals.push('Queda de pressão em 6 h');
 const base={d15,d30,dT,dH,gap,signals};
 if(!validPressure(r.pressure))return {...base,level:'unknown',icon:'⚪',title:'Pressão em verificação',detail:'Leitura de pressão inválida; tendência suspensa.',badge:'Verificar sensor'};
 if(rising&&(cooling||humid||moistening))return {...base,level:'change',icon:'⛈️',title:'Mudança brusca · possível chuva',detail:cooling?'Pressão subindo e temperatura caindo: combinação compatível com chegada de ar frio ou rajadas de uma tempestade. Não confirma chuva.':'A pressão subiu rapidamente em condições úmidas. Pode indicar mudança do tempo, inclusive passagem de tempestade; a causa ainda é incerta.',badge:'Atenção à mudança'};
 if(falling&&(humid||moistening))return {...base,level:'change',icon:'🌧️',title:'Instabilidade · possível chuva',detail:'A pressão caiu rapidamente e o ar está úmido ou ficando mais úmido. Acompanhe a evolução nas próximas horas.',badge:'Atenção à mudança'};
 if(rising||falling)return {...base,level:'change',icon:'🌥️',title:'Mudança brusca de pressão',detail:'A pressão mudou rapidamente. Sem confirmação de outros sinais, não é possível concluir se haverá chuva ou melhora.',badge:'Atenção à mudança'};
 if((d3!==null&&d3<=-2)||(d6!==null&&d6<=-3)||(humid&&moistening))return {...base,level:'watch',icon:'🌦️',title:'Possível instabilidade',detail:'Há sinais que podem acompanhar instabilidade. Observe as próximas medições; ainda não há confirmação de chuva.',badge:'Monitorar'};
 if(humid)return {...base,level:'watch',icon:'☁️',title:'Ar muito úmido',detail:'O ar está próximo da saturação ou com umidade elevada. Isso favorece condensação, mas sozinho não indica chuva.',badge:'Monitorar'};
 if(d15===null&&d30===null&&d1===null&&d3===null)return {...base,level:'unknown',icon:'⏳',title:'Coletando histórico',detail:'Aguardando janelas de medições válidas para detectar mudanças de pressão e umidade.',badge:'Dados insuficientes'};
 if((d15!==null&&Math.abs(d15)<=.4)&&(d30!==null&&Math.abs(d30)<=.7)&&(d1!==null&&Math.abs(d1)<=1)&&!(d3!==null&&Math.abs(d3)>=2))return {...base,level:'stable',icon:'🌤️',title:'Condições relativamente estáveis',detail:'Pouca variação recente de pressão e ausência dos sinais combinados de instabilidade monitorados. Não garante sol.',badge:'Sem sinal brusco'};
 return {...base,level:'watch',icon:'🌥️',title:'Tendência a acompanhar',detail:'Os sinais são insuficientes para interpretar com segurança a evolução das próximas horas.',badge:'Monitorar'};
}
async function refreshWeather(){
 const id=currentDevice?.id;if(!id||!current||weatherRequest?.id===id||Date.now()-weatherLastAttempt<55000)return;
 weatherLastAttempt=Date.now();const request={id};weatherRequest=request;
 try{
  const a=await api('readings?device='+encodeURIComponent(id)+'&days='+encodeURIComponent(1/24));
  if(weatherRequest!==request||currentDevice?.id!==id)return;
  const r=a.latest;if(!r||!finite(r.ts))return;
  weatherSnapshot={id,ts:r.ts,analysis:estimateWeather(Array.isArray(a.history)?a.history:[],r,a.pressureSummary),summary:a.pressureSummary};
  updateClock();
 }catch{}finally{if(weatherRequest===request)weatherRequest=null;}
}
function showWeather(fresh,suspect,r){
 const w=weatherSnapshot?.id===currentDevice?.id&&Date.now()-weatherSnapshot?.ts<600000?weatherSnapshot:null;
 const a=fresh&&!suspect?w?.analysis:null;
 const p=w?.summary||pressureSummary;
 const fallback=!fresh?{icon:'⚪',title:'Previsão suspensa — sem dados recentes',detail:'A estação precisa voltar a transmitir.',badge:'Sem atualização'}:suspect?{icon:'⚪',title:'Pressão em verificação',detail:'A pressão está ausente ou fora da faixa de validação.',badge:'Verificar sensor'}:{icon:'⏳',title:'Analisando medições recentes',detail:'Aguardando atualização da análise local de curto prazo.',badge:'Coletando dados'};
 const display=a||fallback;
 $('weatherForecast').dataset.level=a?.level||'unknown';set('weatherIcon',display.icon);set('weather',display.title);set('weatherDetail',display.detail);set('forecastConfidence',display.badge);
 set('forecastBasis',a?'Análise até '+date(w.ts)+' · atualiza a cada minuto · janelas de 10 min (15 e 30 min) e 15 min (1 h ou mais).':'Aguardando análise recente independente do filtro de histórico.');
 const evidence=$('weatherEvidence');const signature=(a?.signals||[]).join('|');if(evidence.dataset.signature!==signature){evidence.replaceChildren();for(const signal of a?.signals||[]){const pill=document.createElement('span');pill.textContent=signal;evidence.append(pill);}evidence.dataset.signature=signature;}
 set('tempChange',signed(a?.dT,'°C'));set('humChange',signed(a?.dH,'p.p.'));set('dewGap',unit(a?.gap,'°C'));
 trend('trend15m',a?.d15,!a);trend('trend30m',a?.d30,!a);
 for(const k of ['trend1','trend3','trend6','trend12','trend24'])trend(k,p?.[k],!fresh||suspect);
}
function updateClock(){
 renderNetworkStatus();
 const r=current,d=currentDevice;
 if(!r){status(connectionError?'Indisponível':!d?'Sem estação':d.enabled?'Aguardando':'Desativada',connectionError||d&&!d.enabled?'offline':'waiting');set('lastSeen','Aguardando dados');set('updated','Última transmissão —');return;}
 const age=Date.now()-r.ts,fresh=age<600000&&d?.enabled&&!connectionError;
 status(connectionError?'Falha na conexão':!d?.enabled?'Desativada':age>=600000?'Sem sinal':!auto?'Pausado':'Estação online',!fresh?'offline':auto?'online':'waiting');
 set('lastSeen',ageText(age));set('updated','Última transmissão · '+date(r.ts));
 const suspect=!validPressure(r.pressure),detected=r.motionDetected===1||r.motionDetected===true,absent=r.motionDetected===0||r.motionDetected===false;
 set('movement',!fresh?'Sem sinal':detected?'Detectado':absent?'Não detectado':'—');$('motionMetric').classList.toggle('detected',!!fresh&&detected);bar('motionBar',fresh?r.motionScore:0);
 set('motionHint',fresh?'Intensidade '+fmt(r.motionScore,2)+' / 100':'Aguardando atualização');
 showWeather(fresh,suspect,r);

}
function renderLatest(){
 const r=current,d=currentDevice;$('empty').hidden=!!r;$('liveMetrics').hidden=!r;set('stationLocation',r?.cityName||d?.name||'Selecione uma estação.');
 const suspect=r&&!validPressure(r.pressure);
 value('temperature',r?.temperature,'°C');value('humidity',r?.humidity,'%');value('pressure',r?.pressure,'hPa');
 set('heatHint','Sensação térmica '+unit(r?.heatIndex,'°C'));set('dewHint','Ponto de orvalho '+unit(r?.dewPoint,'°C'));
 set('pressureHint',suspect?'Leitura suspeita · verificar sensor':'Pressão medida pelo sensor (sem correção)');
 $('pressureMetric').classList.toggle('problem',!!suspect);bar('humidityBar',r?.humidity);set('sensor',r?.sensorName||'—');set('sensorHealth',!r?'Aguardando dados':finite(r.temperature)&&finite(r.humidity)&&!suspect?'Leituras disponíveis':'Verifique as leituras');
 set('rssi',unit(r?.rssi,'dBm',0));const level=signal(r?.rssi);set('signalQuality',['Sem leitura','Fraco','Regular','Bom','Excelente'][level]);[...$('signalBars').children].forEach((el,i)=>el.classList.toggle('on',i<level));
 set('events',fmt(r?.motionEvents,0));set('qualityState',!r?'—':suspect?'Verificar':'Faixa válida');set('qualityDetail',!r?'Aguardando pressão':suspect?'Valor não utilizado na tendência meteorológica.':'Dentro da faixa de validação regional. Isso não confirma a calibração.');
 updatePressureConfig();updatePressureLabel();
 renderComparison();
 updateClock();
}
function aggregateStats(rows,key){
 let count=0,sum=0,min=Infinity,max=-Infinity;
 for(const r of rows){if(!valid(r,key))continue;const n=finite(r[key+'Count'])?r[key+'Count']:1;if(n<=0)continue;count+=n;sum+=r[key]*n;min=Math.min(min,finite(r[key+'Min'])?r[key+'Min']:r[key]);max=Math.max(max,finite(r[key+'Max'])?r[key+'Max']:r[key]);}
 return count?{min,max,avg:sum/count,count}:null;
}
function renderStats(id,rows,key,u){const el=$(id),stat=aggregateStats(rows,key);el.replaceChildren();if(!stat){const t=document.createElement('span');t.className='stat-empty';t.textContent='Sem dados válidos';el.append(t);return;}const a=rows.filter(r=>valid(r,key));const delta=a.length>=2?a.at(-1)[key]-a[0][key]:null;for(const [label,n] of [['Mínima',stat.min],['Média',stat.avg],['Máxima',stat.max],['Variação',delta]]){const box=document.createElement('div'),name=document.createElement('span'),v=document.createElement('strong'),suffix=document.createElement('span');name.className='stat-name';name.textContent=label;v.textContent=(label==='Variação'&&finite(n)&&n>0?'+':'')+fmt(n)+' ';suffix.className='stat-unit';suffix.textContent=u;v.append(suffix);box.append(name,v);el.append(box);}}
function dateShort(t,full=false){return new Date(t).toLocaleString('pt-BR',full?{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}:{hour:'2-digit',minute:'2-digit'});}
function gapLimit(){return Math.max(720000,(interval||0)*3);}
function signed(n,u){return finite(n)?(n>0?'+':'')+fmt(n)+' '+u:'—';}
function histBounds(){const fallbackEnd=windowEnd||anchorEnd||Date.now(),fallbackStart=windowStart||fallbackEnd-Number(selectedPeriod||$('days').value)*86400000;if(!history.length)return [fallbackStart,fallbackEnd];const first=history[0].firstTs||history[0].ts,last=history[history.length-1].ts;const span=last-first;if(span<1000)return [Math.max(fallbackStart,first-45000),Math.min(fallbackEnd,last+45000)];const pad=Math.max(1000,span*.018);return [Math.max(fallbackStart,first-pad),Math.min(fallbackEnd,last+pad)];}
function draw(id,key,color,unitLabel,statId){
 const c=$(id),box=c.getBoundingClientRect();if(!box.width)return;
 const w=box.width,h=box.height,ratio=Math.min(window.devicePixelRatio||1,2);c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
 const x=c.getContext('2d');x.scale(ratio,ratio);
 const data=history.filter(r=>valid(r,key)).sort((a,b)=>a.ts-b.ts);
 x.font='11px system-ui';x.fillStyle='#92a5a5';
 if(!data.length){x.textAlign='center';x.fillText('Sem medições para este período',w/2,h/2);return;}
 const vals=data.map(r=>r[key]),min=Math.min(...vals),max=Math.max(...vals),avg=vals.reduce((a,b)=>a+b,0)/vals.length;
 const left=46,right=w-12,top=17,bottom=h-32,pad=Math.max((max-min)*.14,.3);
 let lo=min-pad,hi=max+pad;if(key==='humidity'){lo=Math.max(0,lo);hi=Math.min(100,hi)}if(key==='motionScore'){lo=Math.max(0,lo);}
 if(hi<=lo)hi=lo+1;
 const days=Number(selectedPeriod||$('days').value),[begin,last]=histBounds(),finish=Math.max(begin+1000,last);
 const xx=t=>left+(right-left)*Math.max(0,Math.min(1,(t-begin)/(finish-begin))),yy=y=>bottom-(y-lo)*(bottom-top)/(hi-lo);
 const axisDate=t=>dateShort(t,false);const axisLabel=t=>days>1?new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):axisDate(t);
 x.textAlign='right';x.textBaseline='middle';
 for(let i=0;i<=4;i++){const val=lo+(hi-lo)*i/4,y=yy(val);x.strokeStyle='#314147';x.beginPath();x.moveTo(left,y);x.lineTo(right,y);x.stroke();x.fillStyle='#a4b7b8';x.fillText(fmt(val,1),left-7,y);}
 for(let i=0;i<=4;i++){const px=left+(right-left)*i/4,t=begin+(finish-begin)*i/4;
 x.strokeStyle='#27383d';x.beginPath();x.moveTo(px,top);x.lineTo(px,bottom);x.stroke();x.textAlign=i===0?'left':i===4?'right':'center';x.fillStyle='#a4b7b8';x.fillText(axisLabel(t),px,bottom+17);}
 const gap=gapLimit(),segments=[];let seg=[];
 for(const r of data){if(seg.length&&r.ts-seg[seg.length-1].ts>gap){segments.push(seg);seg=[];}seg.push(r);}if(seg.length)segments.push(seg);
 const gradient=x.createLinearGradient(0,top,0,bottom);gradient.addColorStop(0,color+'55');gradient.addColorStop(1,color+'00');
 for(const s of segments){if(s.length>1){
 x.beginPath();x.moveTo(xx(s[0].ts),bottom);for(const r of s)x.lineTo(xx(r.ts),yy(r[key]));x.lineTo(xx(s[s.length-1].ts),bottom);x.closePath();x.fillStyle=gradient;x.fill();
 x.beginPath();s.forEach((r,i)=>i?x.lineTo(xx(r.ts),yy(r[key])):x.moveTo(xx(r.ts),yy(r[key])));x.strokeStyle=color;x.lineWidth=2.5;x.lineJoin='round';x.lineCap='round';x.stroke();}
 else{x.fillStyle=color;x.beginPath();x.arc(xx(s[0].ts),yy(s[0][key]),3,0,Math.PI*2);x.fill();}}
 if(hover[id]!=null){const target=begin+(finish-begin)*Math.max(0,Math.min(1,(hover[id]*w-left)/(right-left)));const nearest=data.reduce((a,b)=>Math.abs(a.ts-target)<=Math.abs(b.ts-target)?a:b);
 const px=xx(nearest.ts),py=yy(nearest[key]);x.strokeStyle='#718a8e';x.setLineDash([4,4]);x.beginPath();x.moveTo(px,top);x.lineTo(px,bottom);x.stroke();x.setLineDash([]);
 x.fillStyle=color;x.beginPath();x.arc(px,py,5,0,Math.PI*2);x.fill();x.strokeStyle='#0e171a';x.lineWidth=2;x.stroke();
 const label=fmt(nearest[key])+' '+unitLabel+' · '+dateShort(nearest.ts,true);x.font='bold 12px system-ui';const tw=Math.min(w-8,x.measureText(label).width+20),tx=Math.min(w-tw-4,Math.max(4,px-tw/2)),ty=Math.max(3,py-35);
 x.fillStyle='#0b1519';x.fillRect(tx,ty,tw,27);x.fillStyle='#e7f0ef';x.textAlign='center';x.fillText(label,tx+tw/2,ty+14,tw-8);
 }
}

const specs=()=>[['chartTemp','temperature','#f0b56f','°C','statsTemp'],['chartHum','humidity','#82c2ec','%','statsHum'],['chartPress',pressureKey(),'#92e4be','hPa','statsPress'],['chartMotion','motionScore','#c4a5f1','pts','statsMotion']];
function spark(id,key,color){const c=$(id),rect=c.getBoundingClientRect();if(!rect.width)return;const w=rect.width,h=rect.height,dpr=Math.min(window.devicePixelRatio||1,2);c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const x=c.getContext('2d');x.scale(dpr,dpr);const a=history.filter(r=>valid(r,key)).slice(-40);if(!a.length)return;const nums=a.map(r=>r[key]),lo=Math.min(...nums),hi=Math.max(...nums);const first=a[0].ts,span=Math.max(1,a[a.length-1].ts-first),px=r=>3+(w-6)*(r.ts-first)/span,py=r=>hi===lo?h/2:4+(h-8)*(hi-r[key])/(hi-lo);x.strokeStyle=color;x.fillStyle=color;x.lineWidth=1.7;x.lineJoin='round';x.lineCap='round';if(a.length===1){x.beginPath();x.arc(w-5,h/2,2.5,0,Math.PI*2);x.fill();return;}const gap=gapLimit();x.beginPath();for(let i=0;i<a.length;i++){if(i===0||a[i].ts-a[i-1].ts>gap)x.moveTo(px(a[i]),py(a[i]));else x.lineTo(px(a[i]),py(a[i]));}x.stroke();x.beginPath();x.arc(px(a[a.length-1]),py(a[a.length-1]),2.5,0,Math.PI*2);x.fill();}
function graphs(stats=false){for(const s of specs()){draw(...s);if(stats)renderStats(s[4],history,s[1],s[3]);}spark('sparkTemp','temperature','#f0b56f');spark('sparkPress','pressure','#92e4be');}

function renderTable(){
 const tbody=$('historyRows');tbody.replaceChildren();
 const limit=20,pages=Math.max(1,Math.ceil(history.length/limit));tablePage=Math.max(0,Math.min(tablePage,pages-1));
 const offset=tablePage*limit;
 $('tablePrev').disabled=tablePage===0;$('tableNext').disabled=tablePage>=pages-1;
 set('tablePage',history.length?(offset+1)+'–'+Math.min(offset+limit,history.length)+' de '+history.length:'Nenhum registro');
 set('tableDescription',interval===0?'Registros individuais, mais recentes primeiro':'Médias dos intervalos, mais recentes primeiro');
 if(!history.length){const tr=tbody.insertRow(),td=tr.insertCell();td.colSpan=6;td.className='table-empty';td.textContent='Nenhuma medição no período. Tente outra data ou intervalo.';return;}
 for(let j=offset;j<Math.min(offset+limit,history.length);j++){
   const i=history.length-1-j,r=history[i],before=history[i-1],tr=tbody.insertRow(),dt=new Date(r.ts),td=tr.insertCell(),d=document.createElement('span'),time=document.createElement('span');
   d.textContent=dt.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});time.className='table-sub';time.textContent=dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});td.append(d,time);
   for(const k of ['temperature','humidity'])tr.insertCell().textContent=unit(r[k],k==='humidity'?'%':'°C');
   const pc=tr.insertCell();pc.textContent=validPressure(r.pressure)?unit(r.pressure,'hPa'):finite(r.pressureRaw)?unit(r.pressureRaw,'hPa'):'—';
   if(r.invalidPressureCount){const note=document.createElement('span');note.className='table-sub bad-reading';note.textContent=r.invalidPressureCount+' inválida'+(r.invalidPressureCount===1?'':'s');pc.append(note);if(!validPressure(r.pressure))pc.className='bad-reading';}
   if(r.sampleCount>1){const note=document.createElement('span');note.className='table-sub';note.textContent=r.sampleCount+' amostras';pc.append(note);}
   if(finite(r.pressureCorrected)){const note=document.createElement('span');note.className='table-sub';note.textContent='Nível do mar: '+unit(r.pressureCorrected,'hPa');pc.append(note);}
   const diff=tr.insertCell(),delta=validPressure(r.pressure)&&before&&validPressure(before.pressure)?r.pressure-before.pressure:null;
   diff.textContent=signed(delta,'');if(finite(delta))diff.className=delta>.05?'delta-up':delta<-.05?'delta-down':'';
   tr.insertCell().textContent=unit(r.motionScore,'pts',0);
 }
}
function spanLabel(ms){const minutes=Math.floor(Math.max(0,ms)/60000);if(minutes<1)return 'menos de 1 min';const days=Math.floor(minutes/1440),hours=Math.floor((minutes%1440)/60),min=minutes%60;return (days?days+' d ':'')+(hours?hours+' h ':'')+(min?min+' min':'')||'0 min';}
function renderHistory(){
 derivePressure();
 const total=history.reduce((n,r)=>n+(r.sampleCount||1),0);
 const validRows=history.filter(r=>validPressure(r.pressure)),tempRows=history.filter(r=>finite(r.temperature));
 const samples=validRows.reduce((n,r)=>n+(r.pressureCount??1),0),invalid=history.reduce((n,r)=>n+(r.invalidPressureCount||0),0);
 const p0=validRows[0],p1=validRows.at(-1),t0=tempRows[0],t1=tempRows.at(-1),first=history[0],last=history.at(-1);
 const pressureDelta=p0&&p1&&p0!==p1?p1.pressure-p0.pressure:null,tempDelta=t0&&t1&&t0!==t1?t1.temperature-t0.temperature:null;
 set('historyCount',total.toLocaleString('pt-BR')+(total===1?' registro salvo':' registros salvos'));
 set('historyInterval',history.length?(interval===0?'Registros individuais':history.length+' grupos · '+(interval<60000?interval/1000+' s':interval<3600000?interval/60000+' min':interval/3600000+' h')):'Sem dados no período');
 $('csv').disabled=!history.length;
 set('totalSamples',total.toLocaleString('pt-BR'));set('sampleRange',first?'De '+date(first.firstTs||first.ts)+' até '+date(last.ts):'Nenhum registro no período');
 set('periodDelta',signed(pressureDelta,'hPa'));set('periodDeltaDetail',p0&&p1&&p0!==p1?unit(p0.pressure,'hPa')+' → '+unit(p1.pressure,'hPa'):'São necessários pelo menos dois pontos válidos');
 set('periodTempDelta',signed(tempDelta,'°C'));set('periodTempDetail',t0&&t1&&t0!==t1?unit(t0.temperature,'°C')+' → '+unit(t1.temperature,'°C'):'São necessários pelo menos dois pontos válidos');
 const absent=Math.max(0,total-samples-invalid);
 const gaps=history.slice(1).reduce((n,r,i)=>n+(r.ts-history[i].ts>gapLimit()?1:0),0);
 const missing=Number(windowEnd)>0&&windowStart!=null&&first?Math.max(0,(first.firstTs||first.ts)-windowStart)+Math.max(0,windowEnd-last.ts):0;
 const incomplete=first&&missing>Math.max(gapLimit(),(windowEnd-windowStart)*.025);
 set('historyCoverage',first?'Período real de dados: '+spanLabel(last.ts-(first.firstTs||first.ts))+'. '+(gaps?gaps+' lacuna'+(gaps>1?'s':'')+' entre registros. ':'')+(incomplete?'O período solicitado tem trechos sem dados nas extremidades. O gráfico mostra somente a faixa com registros.':'O gráfico mostra a faixa com registros; linhas são interrompidas quando faltam amostras.'):endMode==='now'?'Sem dados neste período. Tente um período maior ou “Até último envio”.':'Sem dados na data e no intervalo selecionados.');
 const stats=aggregateStats(history,'pressure'),humid=aggregateStats(history,'humidity');
 let title='Resumo do período',detail='Sem registros para analisar.';
 if(first){
   if(!finite(pressureDelta)){title='Pressão sem comparação suficiente';detail=samples?'Há leitura válida, mas faltam dois pontos em horários diferentes.':'Não há pressão válida neste período.';}
   else{title=Math.abs(pressureDelta)<.3?'Pressão pouco variável no período':pressureDelta<0?'Pressão caiu no período':'Pressão subiu no período';detail='Do primeiro ao último ponto válido ('+spanLabel(p1.ts-p0.ts)+'), a pressão mudou '+signed(pressureDelta,'hPa')+'. Faixa medida: '+fmt(stats.min)+' a '+fmt(stats.max)+' hPa.';}
   if(humid)detail+=' Umidade média: '+unit(humid.avg,'%')+'.';
   if(gaps||incomplete)detail+=' Existem trechos sem medições; a variação não demonstra uma tendência contínua.';
   if(finite(pressureDelta)&&p1.ts-p0.ts>=3600000&&Math.abs(pressureDelta)>=.7)detail+=pressureDelta<0?' Queda pode acompanhar instabilidade.':'Elevação pode acompanhar melhora do tempo ou a chegada de ar frio e rajadas de uma tempestade.';
 }
 set('historicTitle',title);set('historicDetails',detail);
 set('historyQuality',total?'Pressão: '+samples+' leitura'+(samples===1?' válida':'s válidas')+(invalid?' · '+invalid+' fora da faixa (excluídas)':'')+(absent?' · '+absent+' sem leitura':'')+(interval===0?'. Registros individuais.':'. Valores agrupados não são medições individuais.'):'');
 updatePressureLabel();renderTable();graphs(true);
}
function clearHistory(){history=[];selectedPeriod=null;windowStart=null;windowEnd=null;tablePage=0;for(const k in hover)delete hover[k];renderHistory();}
function clearStation(){clearNetwork();clearRain();weatherSnapshot=null;weatherRequest=null;weatherLastAttempt=0;current=null;pressureSummary=null;currentDevice=devices.find(d=>d.id===$('device').value)||null;renderRain();anchorEnd=null;endMode='now';$('historyDate').value='';renderLatest();clearHistory();}
function endParam(){return endMode==='now'?'':endMode==='last'?String(anchorEnd||''):endMode==='date'&&$('historyDate').value?String(new Date($('historyDate').value+'T23:59:59.999').getTime()):'';}
function selectStation(){connectionError=false;clearStation();renderStations();refresh(false);}
async function refresh(relist=true,live=false){if(loading){if(!live)pending=true;return;}loading=true;$('refresh').disabled=true;try{if(relist||!listReady)await list();const selected=$('device').value,days=$('days').value;if(selected!==currentDevice?.id)clearStation();const end=endParam();if(selected){const result=await api('readings?device='+encodeURIComponent(selected)+'&days='+encodeURIComponent(days)+(end?'&end='+encodeURIComponent(end):'')+(live?'&live=1':''));if(selected===$('device').value&&days===$('days').value&&end===endParam()){const oldTs=current?.ts;connectionError=false;currentDevice=result.device;current=result.latest||null;if(Array.isArray(result.history)){history=result.history.slice().sort((a,b)=>a.ts-b.ts);pressureSummary=result.pressureSummary||null;interval=result.interval;selectedPeriod=days;windowStart=result.windowStart;windowEnd=result.windowEnd;}renderLatest();if(!live||oldTs==null)renderHistory();refreshWeather();refreshRain();refreshNetwork();}}else clearStation();connectionError=false;alertMsg('');updateClock();}catch(e){connectionError=true;alertMsg(e.message);updateClock();}finally{loading=false;$('refresh').disabled=false;if(pending){pending=false;refresh(false);}}}
let drawRequest=0;
for(const id of ['chartTemp','chartHum','chartPress','chartMotion']){const c=$(id),redraw=()=>{if(drawRequest)cancelAnimationFrame(drawRequest);drawRequest=requestAnimationFrame(()=>{drawRequest=0;const s=specs().find(s=>s[0]===id);if(s)draw(...s);});},move=e=>{const r=c.getBoundingClientRect();hover[id]=(e.clientX-r.left)/r.width;redraw();};c.addEventListener('pointermove',move);c.addEventListener('pointerdown',move);c.addEventListener('pointerleave',()=>{delete hover[id];redraw();});c.addEventListener('pointercancel',()=>{delete hover[id];redraw();});}
$('setup').onclick=async()=>{try{$('setup').disabled=true;await api('setup','POST',{});await refresh();}catch(e){alertMsg(e.message);}finally{$('setup').disabled=false;}};
$('create').onclick=async()=>{const name=$('newName').value.trim();if(!name){alertMsg('Informe o nome da estação.');$('newName').focus();return;}try{$('create').disabled=true;const r=await api('devices','POST',{name});set('token',r.token);$('tokenBox').hidden=false;set('copy','Copiar chave');$('newName').value='';await list();$('device').value=r.id;selectStation();}catch(e){alertMsg(e.message);}finally{$('create').disabled=false;}};
$('newName').addEventListener('keydown',e=>{if(e.key==='Enter')$('create').click();});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('token').textContent);set('copy','Copiada');}catch{alertMsg('Selecione e copie a chave manualmente.');}};
$('hideToken').onclick=()=>{set('token','');$('tokenBox').hidden=true;set('copy','Copiar chave');};
$('revoke').onclick=async()=>{const id=$('device').value;if(!id||!confirm('Desativar a chave desta estação? Ela deixará de enviar dados.'))return;try{$('revoke').disabled=true;await api('revoke','POST',{id});await refresh();}catch(e){alertMsg(e.message);}finally{renderStations();}};
$('saveAltitude').onclick=()=>{const input=$('stationAltitude'),h=input.valueAsNumber;if(input.value.trim()===''||!validAltitude(h)){set('altitudeStatus','Informe uma altitude válida entre -100 e 1.500 metros.');input.focus();return;}applyAltitude(h);};
$('stationAltitude').addEventListener('keydown',e=>{if(e.key==='Enter')$('saveAltitude').click();});
$('clearAltitude').onclick=()=>applyAltitude(null);
const chartNames=['Pressure','Temp','Hum','Motion'];
document.querySelectorAll('#chartTabs button').forEach(button=>button.onclick=()=>{
 const selected=button.dataset.chart;if(!chartNames.includes(selected))return;
 for(const name of chartNames)$('historyChart'+name).hidden=name!==selected;
 document.querySelectorAll('#chartTabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chart===selected)));
 requestAnimationFrame(()=>graphs(true));
});
$('pressureMode').onchange=()=>{delete hover.chartPress;updatePressureLabel();graphs(true);};
$('device').onchange=selectStation;
function selectPeriod(){document.querySelectorAll('#periods button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.days===$('days').value)));clearHistory();refresh(false);}
$('days').onchange=selectPeriod;
document.querySelectorAll('#periods button').forEach(b=>b.onclick=()=>{$('days').value=b.dataset.days;selectPeriod();});
{const d=new Date();$('historyDate').max=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
$('historyDate').onchange=()=>{endMode=$('historyDate').value?'date':'now';anchorEnd=null;clearHistory();refresh(false);};
$('historyNow').onclick=()=>{endMode='now';anchorEnd=null;$('historyDate').value='';clearHistory();refresh(false);};
$('historyLast').onclick=()=>{if(!current?.ts){alertMsg('A estação ainda não possui uma última transmissão.');return;}endMode='last';anchorEnd=current.ts;$('historyDate').value='';clearHistory();refresh(false);};
$('tablePrev').onclick=()=>{tablePage--;renderTable();};
$('tableNext').onclick=()=>{tablePage++;renderTable();};
$('refresh').onclick=()=>{refresh();refreshOpenMeteo(true);};
$('auto').onclick=()=>{auto=!auto;$('auto').setAttribute('aria-pressed',String(auto));set('auto',auto?'Atualização automática':'Atualização pausada');updateClock();if(auto){weatherLastAttempt=0;refresh();refreshOpenMeteo();}};
$('csv').onclick=()=>{if(!history.length){alertMsg('Não há dados para exportar.');return;}const keys=['ts','sampleCount','temperature','humidity','pressure','pressureMSL','pressureCorrected','altitudeCorrectionM','pressureRaw','invalidPressureCount','dewPoint','heatIndex','motionScore','motionDetected','rssi'];const csv=[keys.join(';'),...history.map(r=>keys.map(k=>k==='ts'?new Date(r.ts).toISOString():k==='pressureCorrected'?(finite(r[k])?r[k].toFixed(2):''):k==='altitudeCorrectionM'?(stationAltitude??''):r[k]??'').join(';'))].join('\n');const obj=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=obj;a.download='sentinela-historico.csv';a.click();setTimeout(()=>URL.revokeObjectURL(obj),1000);};
document.querySelectorAll('.nav-item').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',a===n));}));
if('IntersectionObserver'in window){const sections=[...document.querySelectorAll('.section')];const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(visible)document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.hash==='#'+visible.target.id));},{rootMargin:'-12% 0px -50% 0px'});sections.forEach(s=>observer.observe(s));}
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>graphs(false),100);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&auto){refresh();refreshOpenMeteo();}});
const rainHorizons=[30,60,120,180];let rainInfo=null,rainLoading=false,rainMutating=false,rainLast=0,rainStation=null,rainRequestSeq=0;
const pct=x=>finite(x)?Math.round(x*100)+'%':'—';
function rainTimeValue(){const raw=$('rainTime').value;if(!raw)return null;const at=new Date(raw).getTime();if(!Number.isFinite(at))throw Error('Informe um horário válido.');return at;}
function renderRain(){
 const id=currentDevice?.id;$('rainLab').hidden=!id;if(!id)return;
 const data=rainInfo,open=data?.open,loading=rainLoading||rainMutating;
 $('rainStart').disabled=loading||!data||!!open;$('rainEnd').disabled=loading||!open;$('rainDry').disabled=loading||!data;$('mlTrain').disabled=loading||!data;
 set('rainState',!data?'Aguardando consulta':open?'Chuva registrada desde '+date(open.start_ts):'Nenhuma chuva em aberto (não confirma tempo seco)');
 set('mlStatus',!data?'Carregando modelo…':data.trainedAt?'Último treinamento: '+date(data.trainedAt):'O modelo ainda não foi treinado.');
 const prediction=data?.prediction;let hasScores=false;
 for(const h of rainHorizons){
  const score=prediction?.scores?.[h],train=data?.training?.[h];hasScores=hasScores||finite(score);
  set('mlProb'+h,pct(score));$('mlBar'+h).style.width=(finite(score)?score*100:0)+'%';
  set('mlSamples'+h,train?train.samples+' exemplos · '+train.wet+' chuva / '+train.dry+' seco'+(!train.ready?' · coletando':''):'Sem treino');
 }
 set('mlForecastTime',hasScores?'Emitida em '+date(prediction.issuedAt)+' · próxima renovação a cada 30 min · modelo de '+date(prediction.modelAt):'A previsão numérica requer pelo menos 30 exemplos válidos por horizonte, 8 de cada classe e chuva/seco em pelo menos 2 dias cada. Também exige histórico recente completo.');
 const metrics=$('mlMetrics');metrics.replaceChildren();
 for(const h of rainHorizons){const m=data?.metrics?.[h],v=data?.training?.[h]?.holdout,tr=metrics.insertRow();for(const val of [h<60?h+' min':h/60+' h',m?m.correct+' / '+m.n:'—',pct(m?.accuracy),finite(m?.brier)?fmt(m.brier,3):'—',m?.unknown??'—',m?.pending??'—',v?pct(v.accuracy)+' ('+v.n+')':'—'])tr.insertCell().textContent=String(val);}
 const events=$('rainEvents');events.replaceChildren();set('rainCounts',data?data.counts.rain+' eventos de chuva · '+data.counts.dry+' períodos secos nos últimos 30 dias':'Aguardando registros');
 for(const r of data?.observations||[]){const item=document.createElement('div'),info=document.createElement('div'),label=document.createElement('strong'),when=document.createElement('small'),button=document.createElement('button');item.className='rain-event';label.textContent=r.kind==='rain'?'🌧 Chuva':'Período seco';when.textContent=date(r.start_ts)+' — '+(r.end_ts?date(r.end_ts):'em aberto');info.append(label,when);button.textContent='Corrigir / excluir';button.disabled=loading;button.onclick=()=>{if(confirm('Excluir esta observação incorreta? O modelo terá que ser treinado novamente.'))rainAction('record',{action:'remove',id:r.id});};item.append(info,button);events.append(item);}
 if(!data?.observations?.length){const p=document.createElement('p');p.className='rain-note';p.textContent='Nenhuma observação registrada ainda.';events.append(p);}
}
function clearRain(){rainRequestSeq++;rainInfo=null;rainLoading=false;rainMutating=false;rainLast=0;rainStation=null;$('rainTime').value='';}
async function refreshRain(force=false){
 const id=currentDevice?.id;if(!id){$('rainLab').hidden=true;return;}
 if(rainStation!==id){rainStation=id;rainInfo=null;rainLast=0;renderRain();}
 if(rainLoading||rainMutating||(!force&&Date.now()-rainLast<60000))return;
 const seq=++rainRequestSeq;rainLoading=true;rainLast=Date.now();if(!rainInfo)renderRain();
 try{const a=await api('rain?device='+encodeURIComponent(id));if(seq===rainRequestSeq&&currentDevice?.id===id){rainInfo=a;rainLoading=false;renderRain();}}
 catch(e){if(seq===rainRequestSeq&&currentDevice?.id===id){rainLoading=false;renderRain();set('mlStatus','Não foi possível consultar: '+e.message);}}
 finally{if(seq===rainRequestSeq)rainLoading=false;}
}
async function rainAction(operation,data={}){
 const id=currentDevice?.id;if(!id||rainMutating||rainLoading)return;
 rainMutating=true;renderRain();set('mlStatus',operation==='train'?'Treinando com exemplos confirmados…':'Salvando observação…');
 let success=false;
 try{await api('rain','POST',{device:id,operation,...data});success=true;if(currentDevice?.id===id&&operation==='record')$('rainTime').value='';}
 catch(e){if(currentDevice?.id===id){rainMutating=false;renderRain();set('mlStatus',e.message);}}
 finally{if(currentDevice?.id===id){rainMutating=false;if(success)await refreshRain(true);}}
}
$('rainStart').onclick=()=>{try{rainAction('record',{action:'start',at:rainTimeValue()});}catch(e){set('mlStatus',e.message);}};
$('rainEnd').onclick=()=>{try{rainAction('record',{action:'end',at:rainTimeValue()});}catch(e){set('mlStatus',e.message);}};
$('rainDry').onclick=()=>{try{if(confirm('Confirma que não choveu durante todo o período escolhido?'))rainAction('record',{action:'dry',duration:Number($('dryDuration').value),at:rainTimeValue()});}catch(e){set('mlStatus',e.message);}};
$('mlTrain').onclick=()=>rainAction('train');


let omData=null,omBusy=false,omLast=0,omLocation=null,omLocations=[],omSearching=false,omSaving=false,omSeq=0,omSearchSeq=0,omProvisional=false;
const omParams=${JSON.stringify(WEATHER_PARAMS)};
const omDefault=${JSON.stringify(DEFAULT_WEATHER_LOCATION)};
${OPEN_METEO_PARSER}
const omNormalize=normalizeOpenMeteo;
const OM_LOCATION_KEY='sentinela.openMeteo.location.v2',OM_SNAPSHOT_KEY='sentinela.openMeteo.snapshot.v2';
function omValidate(v){
 if(!v||typeof v.name!=='string'||!v.name.trim()||v.name.length>180||!finite(v.latitude)||Math.abs(v.latitude)>90||!finite(v.longitude)||Math.abs(v.longitude)>180)return null;
 let timezone=typeof v.timezone==='string'?v.timezone:'UTC';try{new Intl.DateTimeFormat('pt-BR',{timeZone:timezone});}catch{timezone='UTC';}
 return {name:v.name.trim(),latitude:Math.round(v.latitude*100000)/100000,longitude:Math.round(v.longitude*100000)/100000,timezone};
}
function omKey(loc){return loc?loc.latitude+','+loc.longitude:'';}
function omStorageGet(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
function omStorageSet(key,v){try{localStorage.setItem(key,JSON.stringify(v));}catch{}}
function omWeatherURL(loc,minimal=false){
 const p=new URLSearchParams({...omParams,latitude:String(loc.latitude),longitude:String(loc.longitude)});
 if(minimal){p.set('current','temperature_2m,relative_humidity_2m,pressure_msl,surface_pressure,wind_speed_10m,wind_gusts_10m,wind_direction_10m');p.delete('hourly');p.set('forecast_days','1');}
 return 'https://api.open-meteo.com/v1/forecast?'+p;
}
function omGeoURL(query,country){
 const p=new URLSearchParams({name:query,count:'12',language:'pt',format:'json'});if(country)p.set('countryCode',country);
 return 'https://geocoding-api.open-meteo.com/v1/search?'+p;
}
function omNormalizePlaces(raw){
 const rows=Array.isArray(raw?.results)?raw.results:[],out=[],seen=new Set();
 for(const r of rows){if(!r||typeof r.name!=='string')continue;
  const name=[r.name,r.admin1,r.country].filter(x=>typeof x==='string'&&x.trim()).join(' · ');
  const loc=omValidate({name,latitude:r.latitude,longitude:r.longitude,timezone:r.timezone});if(!loc)continue;
  const key=loc.name+'|'+omKey(loc);if(!seen.has(key)){out.push(loc);seen.add(key);}if(out.length>=12)break;
 }return out;
}
async function omExternalJSON(url){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);
 try{
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});
  if(!response.ok){const e=Error('HTTP '+response.status);e.weatherCode='http_'+response.status;throw e;}
  try{return await response.json();}catch{const e=Error('JSON inválido');e.weatherCode='invalid_response';throw e;}
 }finally{clearTimeout(timer);}
}
const omFailure=e=>e?.weatherCode||(e?.name==='AbortError'||e?.name==='TimeoutError'?'timeout':'network');
async function omDirectWeather(location){
 let data;
 try{data=omNormalize(await omExternalJSON(omWeatherURL(location)));}
 catch(e){data={ok:false,error:omFailure(e)};}
 if(!data.ok&&['http_400','invalid_response','no_current_data'].includes(data.error)){
  try{data=omNormalize(await omExternalJSON(omWeatherURL(location,true)));}
  catch(e){data={ok:false,error:omFailure(e)};}
 }
 const now=Date.now();return {...data,location,source:'browser',lastAttempt:now,nextSyncAt:now+300000,stale:false};
}
function renderOmLocation(){
 const loc=omLocation;
 set('omLocationName',loc?loc.name+(omProvisional?' · local padrão provisório':''):'Carregando município…');
 set('omCoordinates',loc?'Coordenadas: '+loc.latitude.toFixed(4)+', '+loc.longitude.toFixed(4)+' · '+loc.timezone:'Localização indisponível.');
}
function setOmLocation(loc,provisional=false){
 const valid=omValidate(loc);if(!valid)return false;
 const changed=omKey(valid)!==omKey(omLocation);omLocation=valid;omProvisional=provisional;
 if(!provisional)omStorageSet(OM_LOCATION_KEY,valid);
 if(changed)omData=null;
 renderOmLocation();if(changed)renderOpenMeteo();return true;
}
function syncOmControls(){
 $('omSearch').disabled=omSearching||omSaving;$('omReset').disabled=omSaving;
 $('omSave').disabled=omSearching||omSaving||$('omResults').value===''||!omLocations[Number($('omResults').value)];
}
function clearOmResults(){omLocations=[];$('omResults').replaceChildren(new Option('Selecione o resultado',''));$('omResultBox').hidden=true;syncOmControls();}
async function searchOmCity(){
 const query=$('omCitySearch').value.trim(),country=$('omCountry').value;
 if(query.length<2){set('omConfigStatus','Digite o nome do município.');return;}
 const seq=++omSearchSeq;omSearching=true;clearOmResults();set('omConfigStatus','Pesquisando na Open-Meteo…');
 try{
  let locations=null;
  try{const answer=await api('open-meteo/places?'+new URLSearchParams({q:query,country}));if(Array.isArray(answer.locations))locations=answer.locations;}catch{}
  if(locations===null)locations=omNormalizePlaces(await omExternalJSON(omGeoURL(query,country)));
  if(seq!==omSearchSeq)return;
  omLocations=locations.map(omValidate).filter(Boolean);omLocations.forEach((loc,i)=>$('omResults').add(new Option(loc.name,String(i))));
  $('omResultBox').hidden=!omLocations.length;set('omConfigStatus',omLocations.length?'Selecione o município e o estado corretos.':'Nenhum município encontrado.');
 }catch(e){if(seq===omSearchSeq)set('omConfigStatus','Busca indisponível: '+omErrorText(omFailure(e))+'.');}
 finally{if(seq===omSearchSeq){omSearching=false;syncOmControls();}}
}
async function saveOmLocation(reset=false){
 const loc=$('omResults').value===''?null:omLocations[Number($('omResults').value)];
 if(omSaving||(!reset&&!loc))return;omSaving=true;syncOmControls();set('omConfigStatus','Salvando localização…');
 try{
  const answer=await api('open-meteo/location','POST',reset?{reset:true}:{location:loc});
  if(!setOmLocation(answer.location))throw Error('Localização inválida.');
  ++omSeq;++omSearchSeq;omSearching=false;omBusy=false;omData=null;omLast=0;clearOmResults();
  set('omConfigStatus','Localização salva. Atualizando previsão.');renderOpenMeteo();await refreshOpenMeteo(true);
 }catch(e){set('omConfigStatus',e.message||'Não foi possível salvar a localização.');}
 finally{omSaving=false;syncOmControls();}
}
$('omSearch').onclick=searchOmCity;
$('omCitySearch').addEventListener('keydown',e=>{if(e.key==='Enter'&&!omSearching&&!omSaving){e.preventDefault();searchOmCity();}});
$('omResults').onchange=syncOmControls;
$('omCitySearch').oninput=$('omCountry').onchange=()=>{++omSearchSeq;omSearching=false;clearOmResults();set('omConfigStatus','');};
$('omSave').onclick=()=>saveOmLocation(false);$('omReset').onclick=()=>saveOmLocation(true);
const omClock=t=>new Date(t).toLocaleTimeString('pt-BR',{timeZone:omLocation?.timezone||'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
const omDate=t=>finite(t)?new Date(t).toLocaleString('pt-BR',{timeZone:omLocation?.timezone||'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
function omCondition(c){
 if(c===0)return 'Céu limpo';if(c===1)return 'Predomínio de céu limpo';if(c===2)return 'Parcialmente nublado';if(c===3)return 'Nublado';
 if([45,48].includes(c))return 'Neblina';if([51,53,55,56,57].includes(c))return 'Garoa';
 if([61,63,65,66,67,80,81,82].includes(c))return 'Chuva';if([71,73,75,77,85,86].includes(c))return 'Neve';
 if([95,96,99].includes(c))return 'Trovoadas';return 'Estimativa regional';
}
function omErrorText(code){
 if(code==='http_429')return 'limite de consultas da Open-Meteo (HTTP 429)';
 if(code==='http_400')return 'consulta rejeitada pela Open-Meteo (HTTP 400)';
 if(code==='http_403')return 'acesso recusado pela API (HTTP 403)';
 if(typeof code==='string'&&/^http_\d{3}$/.test(code))return 'Open-Meteo respondeu HTTP '+code.slice(5);
 return ({timeout:'tempo limite da conexão',network:'falha de conexão com a Open-Meteo',invalid_response:'resposta inválida',model_outdated_or_empty:'dados do modelo ausentes ou antigos',no_current_data:'API sem dados atuais',server_unavailable:'servidor do Sentinela indisponível'})[code]||'consulta temporariamente indisponível';
}
function omReading(){const r=omData?.reading;return r&&finite(r.ts)?r:null;}
function omRecent(){const r=omReading(),n=Date.now();return r&&!omData?.stale&&r.ts<=n+300000&&n-r.ts<=5400000?r:null;}
function renderComparison(){
 const r=omReading(),recent=omRecent(),s=current,n=Date.now();
 const localFresh=!!(s&&finite(s.ts)&&s.ts<=n+30000&&n-s.ts<=600000);
 const comparable=localFresh&&recent&&!omProvisional&&Math.abs(s.ts-r.ts)<=1800000;
 const t=localFresh&&finite(s.temperature)&&s.temperature>=-50&&s.temperature<=100?s.temperature:null;
 const h=localFresh&&finite(s.humidity)&&s.humidity>=0&&s.humidity<=100?s.humidity:null;
 const p=localFresh?correctedPressure(s,stationAltitude):null,rawP=localFresh&&validPressure(s.pressure)?s.pressure:null;
 for(const [key,local,model,u,d] of [['Temp',t,r?.temperature,'°C','°C'],['Hum',h,r?.humidity,'%','p.p.'],['RawPressure',rawP,r?.surfacePressure,'hPa','hPa'],['Pressure',p,r?.pressure,'hPa','hPa']]){
  set('cmpLocal'+key,unit(local,u));set('cmpModel'+key,unit(model,u));set('cmpDiff'+key,comparable&&finite(local)&&finite(model)?signed(local-model,d):'—');
 }
 $('cmpMslRow').hidden=!validAltitude(stationAltitude);
 const dirs=['N','NNE','NE','ENE','L','LSE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
 set('cmpModelWind',unit(r?.wind,'km/h'));set('cmpModelGust',unit(r?.gust,'km/h'));set('cmpModelDirection',finite(r?.direction)?dirs[Math.round(r.direction/22.5)%16]+' · '+fmt(r.direction,0)+'°':'—');
 set('omCompareNote',(!localFresh?'ESP32 sem leitura recente. ':!recent?'Modelo sem leitura recente. ':!comparable?'Horários ou locais não comparáveis. ':'Diferença: ESP32 − modelo. ')+'Vento sem sensor local.');
 set('cmpTimes','Horários · ESP32: '+omDate(s?.ts)+' · modelo: '+omDate(r?.ts));
 set('omSurface','Pressão local comparada à de superfície do modelo; a diferença depende também da altitude. '+(finite(r?.pressure)?'Pressão ao nível do mar da Open-Meteo: '+unit(r.pressure,'hPa')+'. ':'')+(finite(r?.elevation)?'Elevação estimada: '+fmt(r.elevation,0)+' m. ':'')+(validAltitude(stationAltitude)?'A linha MSL usa altitude cadastrada.':'Configure a altitude no diagnóstico para comparar ao nível do mar.'));
}
function renderOpenMeteo(){
 const r=omReading(),fresh=omRecent(),status=$('omStatus');
 set('omBadge',fresh?'Atualizado':r?'Última leitura':omBusy?'Consultando':'Sem dados');
 set('omCondition',r?omCondition(r.weatherCode):'Aguardando Open-Meteo');
 set('omTime',r?'Horário do modelo: '+omDate(r.ts)+(r.resolution==='hourly'?' · horário':''):'Sem horário de medição');
 const forecast=$('omForecast');forecast.replaceChildren();
 for(const f of (fresh&&Array.isArray(omData.forecast)?omData.forecast.filter(f=>f.ts>Date.now()):[])){
  const cell=document.createElement('div');cell.className='om-hour';
  const title=document.createElement('small');title.textContent=omClock(f.ts-3600000)+' – '+omClock(f.ts);
  const chance=document.createElement('strong');chance.textContent=unit(f.probability,'%',0);
  const condition=document.createElement('small');condition.textContent=omCondition(f.weatherCode);
  cell.append(title,chance,condition);forecast.append(cell);
 }
 if(!forecast.children.length){const p=document.createElement('p');p.className='hint';p.textContent='Previsão horária indisponível.';forecast.append(p);}
 status.dataset.state=fresh?'ok':omData?.error?'error':'';
 const method=omData?.source==='browser'?'navegador':'servidor';
 let message=omBusy&&!omData?'Consultando Open-Meteo…':fresh?'Sincronizado '+omDate(omData.checkedAt)+' · '+method+' · a cada 5 min.':r?'Últimos dados de '+omDate(omData.checkedAt)+'. ':'Sem dados externos. ';
 if(!fresh&&omData?.error)message+='Falha: '+omErrorText(omData.error)+'.';
 if(!fresh&&omData?.browserError&&omData.browserError!==omData.error)message+=' Navegador: '+omErrorText(omData.browserError)+'.';
 if(!fresh&&omData?.lastAttempt)message+=' Tentativa '+omClock(omData.lastAttempt)+'. Nova tentativa em 5 min.';
 if(omProvisional)message+=' Município padrão provisório.';
 set('omStatus',message);renderComparison();
}
function omCached(location){
 const cached=omStorageGet(OM_SNAPSHOT_KEY);
 return cached?.key===omKey(location)&&cached.data?.reading&&finite(cached.data.reading.ts)?cached.data:null;
}
async function refreshOpenMeteo(force=false){
 if(omBusy||(!force&&Date.now()-omLast<300000))return;
 const seq=++omSeq;omBusy=true;omLast=Date.now();$('omRefresh').disabled=true;renderOpenMeteo();
 try{
  let data=null,confirmed=false,serverError=null;
  try{data=await api('open-meteo'+(force?'?refresh=1':''));if(seq!==omSeq)return;if(data?.location)confirmed=setOmLocation(data.location);}catch{serverError='server_unavailable';}
  if(seq!==omSeq)return;
  if(!confirmed){
   try{const settings=await api('open-meteo/location');if(seq!==omSeq)return;confirmed=setOmLocation(settings.location);}catch{}
  }
  if(!confirmed&&!omLocation){const saved=omValidate(omStorageGet(OM_LOCATION_KEY));setOmLocation(saved||omDefault,!saved);}
  if(!data?.ok||data?.stale||data?.error){
   let direct;
   if(omLocation)direct=await omDirectWeather(omLocation);
   if(seq!==omSeq)return;
   if(direct?.ok)data=direct;
   else{
    const old=data?.reading?data:omCached(omLocation)||omData;
    const browserError=direct?.error||'network';
    data={...(old?.reading?old:{ok:false,reading:null,forecast:[]}),source:old?.source||'server',stale:true,error:data?.error||serverError||browserError,browserError,lastAttempt:Date.now()};
   }
  }
  if(seq!==omSeq)return;
  if(data?.ok&&!data.stale&&data.reading&&omLocation)omStorageSet(OM_SNAPSHOT_KEY,{key:omKey(omLocation),data});
  omData=data;
 }finally{if(seq===omSeq){omBusy=false;$('omRefresh').disabled=false;renderOpenMeteo();}}
}
$('omRefresh').onclick=()=>refreshOpenMeteo(true);


let networkData=null,networkRequest=null,networkLast=0,networkError=null;
const netDate=t=>finite(t)?new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date(t)):'—';
function renderNetworkStatus(){
 const d=currentDevice,r=current,age=finite(r?.ts)?Date.now()-r.ts:null;
 const fresh=!!(d?.enabled&&age!==null&&age>=-30000&&age<600000&&!connectionError);
 const state=!d?'Sem estação':connectionError?'Consulta indisponível':!d.enabled?'Desativada':age===null?'Sem transmissão':fresh?'Online':'Sem envio recente';
 $('netEspCard').dataset.state=fresh?'online':state==='Sem envio recente'?'offline':'waiting';
 set('netEspState',state);set('netStationName',d?.name||'—');
 set('netLastSeen',age===null?'Última transmissão —':netDate(r.ts)+' · '+ageText(age));
 set('netRssi',unit(r?.rssi,'dBm',0));
 set('netRssiLabel',finite(r?.rssi)?['Sem leitura','Fraco','Regular','Bom','Excelente'][signal(r.rssi)]+(fresh?'':' · última leitura recebida'):'Sinal não informado');
 set('netInterpretation',fresh?'O ESP32 conseguiu comunicar-se com o servidor recentemente. Isso confirma conectividade de saída da estação naquele horário, não verifica a conexão cabeada do computador.':connectionError?'O navegador não conseguiu atualizar o estado da estação. Confira a última transmissão salva.':age===null?'Não há transmissão confirmada para esta estação.':'Não chegou um envio recente. O motivo não pode ser identificado apenas pelos registros do ESP32.');
 const gap=$('netCurrentGap');gap.hidden=!(age!==null&&age>=600000&&d?.enabled);
 if(!gap.hidden)gap.textContent='Sem envio confirmado há '+spanLabel(age)+' · último envio em '+netDate(r.ts)+'.';
}
function renderNetworkHistory(){
 const data=networkData;
 set('netSamples',data?String(data.stats.samples.toLocaleString('pt-BR')):'—');
 set('netSampleSpan',data?.stats.first?'De '+netDate(data.stats.first)+' a '+netDate(data.stats.last):'Sem amostras no período');
 set('netGapCount',data?String(data.gapCount):'—');
 set('netRssiStats',finite(data?.stats.meanRssi)?'Média: '+unit(data.stats.meanRssi,'dBm',0)+' · mín. '+unit(data.stats.minRssi,'dBm',0):'Sem média no período');
 const recent=data?.gaps?.[0];
 set('netLastRecovery',recent?netDate(recent.nextTransmission):'—');
 set('netLastGapLength',recent?'Após intervalo de '+spanLabel(recent.durationMs):'Sem intervalo confirmado');
 const rows=$('netGapRows');rows.replaceChildren();
 if(!data?.gaps?.length){const tr=rows.insertRow(),td=tr.insertCell();td.colSpan=3;td.textContent=!data?'Aguardando registros.':data.stats.samples?'Nenhum intervalo entre registros atingiu 10 minutos no período.':'Sem registros no período para comparar.';}
 else for(const gap of data.gaps){const tr=rows.insertRow();[netDate(gap.lastTransmission),netDate(gap.nextTransmission),spanLabel(gap.durationMs)].forEach(v=>tr.insertCell().textContent=v);}
 let status=data?'Consulta realizada em '+netDate(data.checkedAt)+'. '+(data.gapCount>data.gaps.length?'Exibindo as '+data.gaps.length+' interrupções mais recentes.':'Histórico atualizado.'):'Aguardando histórico da estação.';
 if(networkError)status='Falha ao consultar histórico. '+(data?'Exibindo última consulta.':'Tente atualizar novamente.');
 else if(networkRequest)status='Consultando histórico de conexão…';
 set('netHistoryStatus',status);
}
function clearNetwork(){networkData=null;networkRequest=null;networkLast=0;networkError=null;$('networkRefresh').disabled=false;renderNetworkHistory();}
function networkVisible(){const r=$('network').getBoundingClientRect();return location.hash==='#network'||(r.top<window.innerHeight&&r.bottom>0);}
async function refreshNetwork(force=false){
 const id=currentDevice?.id,hours=Number($('networkPeriod').value);
 if(!id||!currentDevice.enabled||![24,168].includes(hours))return;
 if(!force&&(!auto||document.hidden||!networkVisible()||Date.now()-networkLast<60000))return;
 if(networkRequest?.id===id&&networkRequest?.hours===hours)return;
 if(networkData&&(networkData.device.id!==id||networkData.hours!==hours))networkData=null;
 const request={id,hours};networkRequest=request;networkLast=Date.now();networkError=null;$('networkRefresh').disabled=true;renderNetworkHistory();
 try{const data=await api('network?device='+encodeURIComponent(id)+'&hours='+hours);if(networkRequest!==request||currentDevice?.id!==id||Number($('networkPeriod').value)!==hours)return;networkData=data;}
 catch(e){if(networkRequest===request)networkError=e.message;}
 finally{if(networkRequest===request){networkRequest=null;$('networkRefresh').disabled=false;renderNetworkHistory();}}
}
$('networkRefresh').onclick=()=>refreshNetwork(true);
$('networkPeriod').onchange=()=>{clearNetwork();refreshNetwork(true);};
$('networkNav').addEventListener('click',()=>refreshNetwork(true));
window.addEventListener('hashchange',()=>{if(location.hash==='#network')refreshNetwork(true);});
setInterval(()=>refreshNetwork(),60000);

let pcData=null,pcDevice=null,pcBusy=false,pcError=null,pcLast=0;
function pcView(d,error){
 if(error)return ['waiting','Consulta indisponível',error,false];
 if(!d)return ['waiting','Aguardando','Consultando o ESP32…',false];
 const c=d.command,age=c?d.checkedAt-(c.sentAt||c.requestedAt):0;
 if(!d.ready)return ['waiting','Ainda não disponível',d.polledAt?'O ESP32 parou de responder em '+netDate(d.polledAt)+'.':'Falta gravar no ESP32 a versão que liga o PC.',false];
 if(d.pcOnline===true)return ['online','Ligado','Respondeu ao ESP32 na rede de casa.',false];
 if(c?.state==='pending')return ['waiting','Ligando…','Pedido enviado. O ESP32 busca em até 30 segundos.',false];
 if(c?.state==='sent'&&age<180000)return ['waiting','Ligando…','Sinal enviado ao PC em '+netDate(c.sentAt)+'. Aguardando o Windows iniciar.',true];
 const last=c?.state==='sent'?' Último sinal em '+netDate(c.sentAt)+', sem resposta.':c?.state==='expired'?' O último pedido venceu sem o ESP32 buscar.':'';
 return d.pcOnline===false?['offline','Sem resposta','Desligado, dormindo ou fora da rede.'+last,true]:['waiting','Pronto para ligar','O ESP32 não está configurado para verificar o PC.'+last,true];
}
function renderComputer(){
 const [state,title,detail,canWake]=pcView(pcData,pcError);
 $('pcCard').dataset.state=state;set('pcState',title);set('pcDetail',detail);$('pcWake').disabled=pcBusy||!canWake;
}
async function refreshComputer(force=false,wake=false){
 const id=currentDevice?.id;
 if(id!==pcDevice){pcDevice=id;pcData=null;pcError=null;pcLast=0;renderComputer();}
 if(!id||pcBusy)return;
 const active=pcData?.command&&pcData.pcOnline!==true&&pcData.checkedAt-pcData.command.requestedAt<300000;
 if(!force&&(document.hidden||!networkVisible()||Date.now()-pcLast<(active?5000:30000)))return;
 pcBusy=true;pcLast=Date.now();if(wake)renderComputer();
 try{const data=wake?await api('computer','POST',{device:id}):await api('computer?device='+encodeURIComponent(id));if(currentDevice?.id===id){pcData=data;pcError=null;}}
 catch(e){if(currentDevice?.id===id)pcError=e.message;}
 finally{pcBusy=false;renderComputer();}
}
const remoteId=v=>{const s=String(v||'').trim(),n=s.replace(/ /g,'');return /^[0-9]{6,12}$/.test(n)?n:/^[a-z][a-z0-9_-]{5,15}$/i.test(s)?s:'';};
try{$('pcRemoteId').value=localStorage.getItem('sentinela-rustdesk')||'';}catch{}
$('pcRemoteId').onchange=()=>{try{localStorage.setItem('sentinela-rustdesk',$('pcRemoteId').value.trim());}catch{}};
$('pcOpen').onclick=()=>{
 const target=remoteId($('pcRemoteId').value);
 if(!target){$('pcRemoteId').closest('details').open=true;$('pcRemoteId').focus();set('pcDetail','Informe o ID que aparece no RustDesk do PC.');return;}
 location.href='rustdesk://connection/new/'+target;
};
$('pcWake').onclick=()=>{if(confirm('Ligar o computador de casa agora?'))refreshComputer(true,true);};
$('networkRefresh').addEventListener('click',()=>refreshComputer(true));
$('networkNav').addEventListener('click',()=>refreshComputer(true));
setInterval(()=>refreshComputer(),5000);

refreshOpenMeteo(true);setInterval(()=>{if(auto&&!document.hidden)refreshOpenMeteo();},60000);
refresh();setInterval(()=>{if(auto&&!document.hidden)refresh(true,true);},60000);setInterval(updateClock,1000);setInterval(()=>{if(auto&&!document.hidden)refresh(false,true);},5000);
setInterval(()=>{if(auto&&!document.hidden&&endMode==='now'&&Number($('days').value)<=1)refresh(false);},30000);setInterval(()=>{if(auto&&!document.hidden&&(endMode!=='now'||Number($('days').value)>1))refresh(false);},300000);
</script></body></html>`;




