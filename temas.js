// Temas comemorativos do site: trocam sozinhos conforme a data (horário de Brasília).
// Para ver um tema fora da época: abra o site com ?tema=natal (ou outro id da lista).
// Para desligar tudo: troque LIGADO para false.
(() => {
const LIGADO = true;

// ===== Datas =====
const dia = (a, m, d) => new Date(Date.UTC(a, m - 1, d));
const mais = (dt, n) => new Date(dt.getTime() + n * 864e5);
function pascoa(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114; return dia(y,Math.floor(n/31),n%31+1); }
const segundoDomingo = (a, m) => dia(a, m, 8 + (7 - dia(a, m, 1).getUTCDay()) % 7);
const fixo = (m1, d1, m2, d2) => a => [dia(a, m1, d1), dia(a, m2, d2)];
const ate = (fim, antes) => a => [mais(fim(a), -antes), fim(a)];

// ===== Desenhos (48x48) =====
const I = {
  enxaimel:'<path d="M8 22h32v22H8z" fill="#fff7e6"/><path d="M3 23L24 4l21 19z" fill="#c8452f"/><path d="M8 24h32M8 43h32M10 23v20M38 23v20M24 23v20M10 42l13-18M38 42L25 24" stroke="#6b3a1e" stroke-width="3" fill="none"/>',
  pretzel:'<path d="M15 40C30 32 38 24 38 16c0-7-10-9-14 0-4-9-14-7-14 0 0 8 8 16 23 24" stroke="#c77a2c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M12 14l1 1M35 13l1 1M24 30l1 1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  pomba:'<path d="M5 15c9-1 14 3 17 8 1-9 7-16 18-18-1 8-3 12-7 16 3-1 6 0 9 3-4 1-6 3-8 7-4 7-13 9-21 6l-7 5 2-9C6 29 4 22 5 15z" fill="#fff"/><circle cx="36" cy="24" r="1.600" fill="#15171a"/>',
  chapeu:'<path d="M24 6 40 42H8z" fill="#ec008c"/><path d="M19 17l11 3M15 27l18 5" stroke="#ffe600" stroke-width="4"/><circle cx="24" cy="7" r="5" fill="#ffe600"/><path d="M7 42h34" stroke="#00aeef" stroke-width="5" stroke-linecap="round"/>',
  estrela:'<path d="M24 4l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 19l14-2z" fill="#ffd34d"/>',
  mascara:'<path d="M4 15c8-4 15-2 20 2 5-4 12-6 20-2 1 12-3 20-11 20-5 0-7-4-9-7-2 3-4 7-9 7C7 35 3 27 4 15z" fill="#b14be0"/><path d="M10 22q5-4 9 2-5 3-9-2zM38 22q-5-4-9 2 5 3 9-2z" fill="#fff"/><path d="M24 15c-2-5-1-9 0-12 1 3 2 7 0 12z" fill="#ffe600"/>',
  flor:'<g fill="#ff8ac4"><circle cx="24" cy="12" r="8"/><circle cx="35" cy="20" r="8"/><circle cx="31" cy="33" r="8"/><circle cx="17" cy="33" r="8"/><circle cx="13" cy="20" r="8"/></g><circle cx="24" cy="24" r="7" fill="#ffe600"/>',
  coracao:'<path d="M24 42C8 30 4 22 4 15a10 10 0 0 1 20-3 10 10 0 0 1 20 3c0 7-4 15-20 27z" fill="#ff3d6e"/><path d="M11 15q1-5 6-5" stroke="#ffc2d1" stroke-width="3" fill="none" stroke-linecap="round"/>',
  ovo:'<path d="M24 4c9 0 15 14 15 24a15 15 0 0 1-30 0C9 18 15 4 24 4z" fill="#00aeef"/><path d="M10 23l5-4 5 4 5-4 5 4 5-4 3 3M9 32l5-4 5 4 5-4 5 4 5-4 5 4" stroke="#ffe600" stroke-width="3" fill="none"/>',
  coelho:'<g fill="#fff"><ellipse cx="17" cy="14" rx="5" ry="12"/><ellipse cx="31" cy="14" rx="5" ry="12"/><circle cx="24" cy="32" r="13"/></g><g fill="#ff9cc4"><ellipse cx="17" cy="14" rx="2" ry="8"/><ellipse cx="31" cy="14" rx="2" ry="8"/><circle cx="24" cy="34" r="2.5"/></g><circle cx="19" cy="29" r="2" fill="#0a2414"/><circle cx="29" cy="29" r="2" fill="#0a2414"/>',
  bandA:'<path d="M9 5h30v38L24 32 9 43z" fill="#ff7a1a"/>', bandB:'<path d="M9 5h30v38L24 32 9 43z" fill="#ffe600"/>', bandC:'<path d="M9 5h30v38L24 32 9 43z" fill="#00aeef"/>',
  fogueira:'<path d="M24 4c2 9 13 14 11 25a11 11 0 0 1-22 0c0-7 5-8 6-14 3 2 4 5 4 7 3-5 2-12 1-18z" fill="#ff7a1a"/><path d="M24 22c1 5 6 6 5 11a5 5 0 0 1-10 0c0-4 4-6 5-11z" fill="#ffe600"/><path d="M8 44l32-7M8 37l32 7" stroke="#a5652e" stroke-width="5" stroke-linecap="round"/>',
  gravata:'<path d="M17 4h14l-4 9h-6z" fill="#0087bd"/><path d="M21 13h6l7 23-10 9-10-9z" fill="#00aeef"/><path d="M18 24l12 6M16 31l11 6" stroke="#fff" stroke-width="3"/>',
  bigode:'<path d="M24 20c5-6 11-4 13 1 1 3 4 4 7 2-1 8-14 12-20 4-6 8-19 4-20-4 3 2 6 1 7-2 2-5 8-7 13-1z" fill="#ffd34d"/>',
  cuia:'<path d="M35 4L25 20" stroke="#dfe6ea" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="23" cy="18" rx="13" ry="5" fill="#67a83a"/><path d="M10 18c0 5 4 7 4 11 0 9 4 14 9 14s9-5 9-14c0-4 4-6 4-11-4 5-22 5-26 0z" fill="#a5652e"/><path d="M10 18c4 5 22 5 26 0" stroke="#dfe6ea" stroke-width="3" fill="none"/>',
  lencoA:'<path d="M4 12h40L24 40z" fill="#d8232a"/>', lencoB:'<path d="M4 12h40L24 40z" fill="#fff"/>',
  brasil:'<path d="M3 9h42v30H3z" fill="#1fa83a"/><path d="M24 12l17 12-17 12L7 24z" fill="#ffe600"/><circle cx="24" cy="24" r="7" fill="#1b3f94"/>',
  pipa:'<path d="M24 3l14 17-14 17-14-17z" fill="#ec008c"/><path d="M24 3v34M10 20h28" stroke="#ffe600" stroke-width="2.5"/><path d="M24 37q6 3 0 8" stroke="#fff" stroke-width="2.5" fill="none"/>',
  balao:'<path d="M24 4c9 0 14 7 14 15S31 35 24 35 10 27 10 19 15 4 24 4z" fill="#00aeef"/><path d="M20 39l4-5 4 5z" fill="#00aeef"/><path d="M24 39v7" stroke="#fff" stroke-width="2"/><path d="M16 17q1-6 6-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  maca:'<path d="M24 14c6-5 17-2 17 10 0 10-7 20-12 20-2 0-3-1-5-1s-3 1-5 1C14 44 7 34 7 24 7 12 18 9 24 14z" fill="#e8313a"/><path d="M24 14c0-4 1-7 4-10" stroke="#8a5a2b" stroke-width="3" fill="none"/><path d="M27 9c4-5 9-4 11-3-2 5-7 6-11 3z" fill="#8fd14f"/>',
  lapis:'<path d="M33 5l10 10-25 25L5 43l3-13z" fill="#ffe600"/><path d="M33 5l10 10-5 5-10-10z" fill="#ff8ac4"/><path d="M5 43l1.500-6.500 5 5z" fill="#0a2414"/>',
  mochila:'<path d="M17 11q0-7 7-7t7 7" stroke="#ffd34d" stroke-width="3.500" fill="none"/><path d="M9 22c0-8 6-12 15-12s15 4 15 12v22H9z" fill="#ec008c"/><rect x="14" y="27" width="20" height="13" rx="3" fill="#ff8ac4"/><path d="M14 32h20M17 19h14" stroke="#ffe600" stroke-width="3"/>',
  caderno:'<rect x="11" y="5" width="29" height="38" rx="3" fill="#00aeef"/><rect x="18" y="12" width="17" height="10" rx="2" fill="#fff"/><path d="M7 11h9M7 19h9M7 27h9M7 35h9" stroke="#dfe6ea" stroke-width="3" stroke-linecap="round"/>',
  abobora:'<g fill="#ff7a1a"><ellipse cx="15" cy="28" rx="11" ry="14"/><ellipse cx="33" cy="28" rx="11" ry="14"/><ellipse cx="24" cy="28" rx="10" ry="15"/></g><path d="M24 13q0-6 5-8" stroke="#67a83a" stroke-width="4" fill="none"/><path d="M13 24l5-5 3 6zM35 24l-5-5-3 6zM12 31l5 2 3-2 4 3 4-3 3 2 5-2q-4 8-12 8t-12-8z" fill="#241033"/>',
  morcego:'<path d="M24 18l3-4 1 5c6-5 12-6 18-4-4 3-5 7-5 11-4-2-7-1-9 2-3-1-6 1-8 5-2-4-5-6-8-5-2-3-5-4-9-2 0-4-1-8-5-11 6-2 12-1 18 4l1-5z" fill="#b99be0"/>',
  gorro:'<path d="M8 36C8 18 20 7 31 9c6 1 9 6 10 13l-6-3c3 6 4 11 4 17z" fill="#e8313a"/><rect x="4" y="33" width="39" height="10" rx="5" fill="#fff"/><circle cx="41" cy="24" r="5" fill="#fff"/>',
  floco:'<path d="M24 4v40M7 14l34 20M41 14L7 34M19 7l5 5 5-5M19 41l5-5 5 5" stroke="#e6f6ff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  bola:'<circle cx="24" cy="28" r="15" fill="#e8313a"/><rect x="20" y="8" width="8" height="6" fill="#ffd34d"/><path d="M10 25q14 7 28 0" stroke="#ffd34d" stroke-width="3" fill="none"/>'
};

// ===== Calendário =====
// titulo = as 3 linhas da abertura | frase = recado acima do título | fundo e cor = abertura
// logo = enfeite no logo | cai = desenhos que caem | fx = 'fogos' ou 'confete' (opcional)
// Se duas datas se cruzarem, vale a que estiver primeiro na lista.
const TEMAS = [
  {id:'ano-novo', nome:'Ano Novo', quando:a=>[dia(a-1,12,27),dia(a,1,6)], frase:a=>`Feliz ${a}!`, titulo:a=>['Imprima','o seu',`${a}.`], fundo:'#0b1a3f', cor:'#ffd34d', logo:'chapeu', cai:[], fx:'fogos'},
  {id:'carnaval', nome:'Carnaval', quando:a=>[mais(pascoa(a),-51),mais(pascoa(a),-46)], frase:'Bom Carnaval!', titulo:['Imprima','a sua','folia.'], fundo:'#3a0f52', cor:'#ffe600', logo:'mascara', cai:['mascara','estrela'], fx:'confete'},
  {id:'volta-as-aulas', nome:'Volta às aulas', quando:fixo(1,15,2,10), frase:'Boa volta às aulas!', titulo:['Imprima','o seu','caderno.'], fundo:'#123f5c', cor:'#ffe600', logo:'mochila', cai:['lapis','caderno','mochila']},
  {id:'mulher', nome:'Dia da Mulher', quando:fixo(3,5,3,8), frase:'Feliz Dia da Mulher!', titulo:['Imprima','a sua','força.'], fundo:'#4a1040', cor:'#ffa6d3', logo:'flor', cai:['flor']},
  // Novo Hamburgo: emancipação em 5/4/1927; no centenário, em 2027, o tema fica mais tempo.
  {id:'novo-hamburgo', nome:'Aniversário de Novo Hamburgo', quando:a=>a===2027?[dia(a,3,29),dia(a,4,11)]:[dia(a,4,3),dia(a,4,5)], frase:a=>`Novo Hamburgo, ${a-1927} anos!`, titulo:['Imprima','a nossa','história.'], fundo:'#0d3b2a', cor:'#ffe600', logo:'enxaimel', cai:['enxaimel','estrela'], fx:'confete'},
  {id:'ascensao', nome:'Ascensão do Senhor (feriado municipal)', quando:ate(a=>mais(pascoa(a),39),0), frase:'Ascensão do Senhor', titulo:['Imprima','a sua','paz.'], fundo:'#1d3f63', cor:'#ffe9a8', logo:'pomba', cai:['pomba']},
  {id:'corpus-christi', nome:'Corpus Christi (feriado municipal)', quando:ate(a=>mais(pascoa(a),60),1), frase:'Corpus Christi', titulo:['Imprima','a sua','fé.'], fundo:'#4a2a12', cor:'#ffe08a', logo:'pomba', cai:['flor']},
  {id:'pascoa', nome:'Páscoa', quando:ate(pascoa,7), frase:'Feliz Páscoa!', titulo:['Imprima','a sua','Páscoa.'], fundo:'#3d2014', cor:'#ffe08a', logo:'coelho', cai:['ovo','flor']},
  {id:'maes', nome:'Dia das Mães', quando:ate(a=>segundoDomingo(a,5),10), frase:'Feliz Dia das Mães!', titulo:['Imprima','o seu','carinho.'], fundo:'#541030', cor:'#ffb3cf', logo:'coracao', cai:['coracao','flor']},
  {id:'namorados', nome:'Dia dos Namorados', quando:fixo(6,3,6,12), frase:'Feliz Dia dos Namorados!', titulo:['Imprima','o seu','amor.'], fundo:'#560d1e', cor:'#ff9fb2', logo:'coracao', cai:['coracao']},
  {id:'festa-junina', nome:'Festa Junina', quando:fixo(6,13,6,30), frase:'Viva São João!', titulo:['Imprima','o seu','arraiá.'], fundo:'#182a5c', cor:'#ffe600', logo:'fogueira', cai:['bandA','bandB','bandC']},
  {id:'imigracao', nome:'Imigração Alemã', quando:fixo(7,19,7,25), frase:'25 de Julho, Dia da Imigração Alemã', titulo:['Imprima','a sua','raiz.'], fundo:'#3a2412', cor:'#ffd34d', logo:'enxaimel', cai:['pretzel','enxaimel']},
  {id:'pais', nome:'Dia dos Pais', quando:ate(a=>segundoDomingo(a,8),10), frase:'Feliz Dia dos Pais!', titulo:['Imprima','o seu','herói.'], fundo:'#0b3047', cor:'#8fdcff', logo:'gravata', cai:['gravata','bigode']},
  {id:'independencia', nome:'Independência', quando:fixo(9,4,9,7), frase:'7 de Setembro', titulo:['Imprima','o seu','Brasil.'], fundo:'#0b3d1e', cor:'#ffe600', logo:'brasil', cai:['brasil','estrela']},
  {id:'farroupilha', nome:'Semana Farroupilha', quando:fixo(9,13,9,20), frase:'Viva o 20 de Setembro, tchê!', titulo:['Imprima','o seu','orgulho.'], fundo:'#3f1414', cor:'#ffe08a', logo:'cuia', cai:['lencoA','lencoB','cuia']},
  {id:'criancas', nome:'Dia das Crianças', quando:fixo(10,5,10,12), frase:'Feliz Dia das Crianças!', titulo:['Imprima','a sua','alegria.'], fundo:'#123a63', cor:'#ffe600', logo:'balao', cai:['pipa','balao','estrela']},
  {id:'professores', nome:'Dia dos Professores', quando:fixo(10,13,10,15), frase:'Obrigado, professores!', titulo:['Imprima','a sua','lição.'], fundo:'#173f2c', cor:'#ffe600', logo:'maca', cai:['lapis','maca']},
  {id:'halloween', nome:'Halloween', quando:fixo(10,27,10,31), frase:'Gostosuras ou travessuras?', titulo:['Imprima','o seu','susto.'], fundo:'#241033', cor:'#ff9a3d', logo:'abobora', cai:['morcego','abobora']},
  {id:'natal', nome:'Natal', quando:fixo(12,1,12,26), frase:'Feliz Natal!', titulo:['Imprima','o seu','Natal.'], fundo:'#4f0d14', cor:'#ffd34d', logo:'gorro', cai:['floco','floco','bola']}
];

function hojeBR(){ const [a,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number); return dia(a,m,d); }
// Devolve {tema, ano} para a data. Olha também o ano seguinte, porque o Ano Novo começa em dezembro.
function temaDe(data){
  const y = data.getUTCFullYear();
  for(const a of [y, y+1]) for(const t of TEMAS){ const [i,f]=t.quando(a); if(data>=i && data<=f) return {tema:t, ano:a}; }
  return null;
}
globalThis.TreevoTemas = {TEMAS, temaDe, dia, pascoa, segundoDomingo, I};
if(typeof document === 'undefined') return;

// ===== Aplicar na página =====
const pedido = new URLSearchParams(location.search).get('tema');
const hoje = hojeBR();
let achado = null;
if(pedido){ const t=TEMAS.find(x=>x.id===pedido); if(t){ let a=hoje.getUTCFullYear(); if(t.quando(a)[1]<hoje) a++; achado={tema:t, ano:a}; } }
else if(LIGADO) achado = temaDe(hoje);
const hero = document.getElementById('inicio');
if(!achado || !hero) return;
const {tema, ano} = achado, v = x => typeof x==='function' ? x(ano) : x;
const svg = k => `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48">${I[k]}</svg>`;

document.documentElement.dataset.tema = tema.id;
const css = document.createElement('style');
css.textContent = `html[data-tema] .hero{background:${tema.fundo}}html[data-tema] .hero h1 span{animation-fill-mode:backwards}html[data-tema] .hero h1 span:nth-child(3){color:${tema.cor}}.hero h1 span.acento{margin-top:.2em}
.brand{position:relative}.tema-logo{position:absolute;right:-20px;top:-5px;width:38px;height:38px;rotate:16deg;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}.tema-logo svg{width:100%;height:100%;display:block}
.tema-frase{margin:0 0 14px;color:${tema.cor};font-size:clamp(32px,4vw,46px);line-height:1.1;rotate:-2deg;transform-origin:0 50%}
#tema-fx{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}`;
document.head.append(css);

const h1 = hero.querySelector('h1'), linhas = v(tema.titulo);
h1.setAttribute('aria-label', linhas.join(' ').replace(/\.$/,''));
h1.querySelectorAll('span').forEach((s,k)=>{ s.textContent = linhas[k]; if(k && /[\u0300-\u0326]/.test(linhas[k].normalize('NFD'))) s.classList.add('acento'); });
const fr = document.createElement('p'); fr.className='tema-frase hand'; fr.textContent = v(tema.frase); h1.before(fr);
const marca = document.querySelector('header .brand');
if(marca){ const o=document.createElement('span'); o.className='tema-logo'; o.setAttribute('aria-hidden','true'); o.innerHTML=svg(tema.logo); marca.append(o); }

// ===== Animação de fundo da abertura =====
const cv = document.createElement('canvas'); cv.id='tema-fx'; cv.setAttribute('aria-hidden','true');
document.getElementById('dots').after(cv);
const c = cv.getContext('2d'), R = (a,b) => a+Math.random()*(b-a);
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CORES = ['#00aeef','#ec008c','#ffe600','#b4e31a','#ffffff'];
const figs = tema.cai.map(k=>{ const im=new Image(); im.onload=()=>parado&&pinta(0); im.src='data:image/svg+xml,'+encodeURIComponent(svg(k)); return im; });
let W=0, H=0, ps=[], fogos=[], prox=0, ant=0, raf=0, vis=false;
const nova = topo => { const conf = tema.fx==='confete' && Math.random()<.7; return {x:R(0,W), y:topo?-50:R(0,H), vy:conf?R(50,95):R(22,48), s:conf?R(7,12):R(20,38), g:R(0,6.3), vg:R(-.9,.9), f:R(0,6.3), cor:conf?CORES[Math.floor(R(0,5))]:'', im:figs[Math.floor(R(0,figs.length))]}; };
function estoura(t){ const cor=CORES[Math.floor(R(0,5))], n=34, r=R(70,W<600?120:190); fogos.push({x:R(.08,.92)*W, y:R(.1,.55)*H, r, n, cor, t, g:R(0,1)}); }
function tamanho(){ const b=hero.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); W=b.width; H=b.height; cv.width=W*d; cv.height=H*d; c.setTransform(d,0,0,d,0,0);
  const n = tema.fx==='fogos' ? 0 : Math.round(Math.min(34,Math.max(14,W/42))*(tema.fx==='confete'?1.8:1)); ps = Array.from({length:n},()=>nova(false)); if(parado) pinta(0); }
function pinta(dt){
  c.clearRect(0,0,W,H);
  for(let k=0;k<ps.length;k++){ let p=ps[k]; p.y+=p.vy*dt; p.g+=p.vg*dt; p.f+=dt; if(p.y>H+50) p=ps[k]=nova(true);
    c.save(); c.globalAlpha=.6; c.translate(p.x+Math.sin(p.f)*16,p.y); c.rotate(p.cor?p.g*3:Math.sin(p.g)*.5);
    if(p.cor){ c.fillStyle=p.cor; c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); } else if(p.im&&p.im.complete&&p.im.naturalWidth) c.drawImage(p.im,-p.s/2,-p.s/2,p.s,p.s);
    c.restore(); }
  if(tema.fx==='fogos'){
    const t=ant; if(parado && !fogos.length){ for(let k=0;k<4;k++) estoura(t-700); } else if(!parado && t>prox){ estoura(t); prox=t+R(450,1100); }
    fogos = fogos.filter(f=>t-f.t<2000);
    for(const f of fogos){ const k=(t-f.t)/2000, e=1-Math.pow(1-k,3); c.globalAlpha=Math.max(0,1-k)*.85; c.strokeStyle=c.fillStyle=f.cor; c.lineWidth=2; c.lineCap='round';
      for(let j=0;j<f.n;j++){ const an=f.g+j*6.283/f.n, r=f.r*e*(j%2?1:.62), r0=r*(.55+.4*k), q=k*k*46; c.beginPath(); c.moveTo(f.x+Math.cos(an)*r0,f.y+Math.sin(an)*r0+q*.8); c.lineTo(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r+q); c.stroke(); c.beginPath(); c.arc(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r+q,2.4,0,6.283); c.fill(); } }
    c.globalAlpha=1; }
}
function gira(t){ const dt=Math.min(.05,(t-ant)/1000); ant=t; pinta(dt); raf = vis ? requestAnimationFrame(gira) : 0; }
addEventListener('resize',()=>{ const b=hero.getBoundingClientRect(); if(Math.abs(b.width-W)>1||Math.abs(b.height-H)>1) tamanho(); });
tamanho();
if(!parado) new IntersectionObserver(es=>{ vis=es[es.length-1].isIntersecting; if(vis&&!raf) raf=requestAnimationFrame(gira); }).observe(hero);
})();
