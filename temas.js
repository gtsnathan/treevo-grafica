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

// ===== Calendário =====
// titulo = as 3 linhas da abertura | frase = recado acima do título | fundo e cor = abertura
// logo = figura 3D da pasta 3d/ no logo ('ano' = balões dourados, pasta ano/) | cai = figuras que caem | fx = 'fogos' ou 'confete' (opcional)
// Se duas datas se cruzarem, vale a que estiver primeiro na lista.
const TEMAS = [
  {id:'ano-novo', nome:'Ano Novo', quando:a=>[dia(a-1,12,27),dia(a,1,6)], frase:a=>`Feliz ${a}!`, titulo:a=>['Imprima','o seu',`${a}.`], fundo:'#0b1a3f', cor:'#ffd34d', logo:'ano', cai:[], fx:'fogos'},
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
globalThis.TreevoTemas = {TEMAS, temaDe, dia, pascoa, segundoDomingo};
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
const fig = k => `<img src="3d/${k}.webp" alt="">`; // enfeites renderizados em 3D, pasta 3d/

document.documentElement.dataset.tema = tema.id;
const css = document.createElement('style');
css.textContent = `html[data-tema] .hero{background:${tema.fundo}}html[data-tema] .hero h1 span{animation-fill-mode:backwards}html[data-tema] .hero h1 span:nth-child(3){color:${tema.cor}}.hero h1 span.acento{margin-top:.2em}
.brand{position:relative}.tema-logo{position:absolute;right:-31px;top:-4px;width:42px;height:42px;rotate:12deg;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}.brand .tema-logo img{width:100%;height:100%;display:block}.brand .tema-ano{display:flex;width:max-content;height:30px;right:auto;left:calc(100% - 3px);top:auto;bottom:0;rotate:-3deg}.brand .tema-logo.tema-ano img{flex:none;height:30px;width:auto;margin-right:-1.5px}
.tema-frase{margin:0 0 14px;color:${tema.cor};font-size:clamp(32px,4vw,46px);line-height:1.1;rotate:-2deg;transform-origin:0 50%}
#tema-fx{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}`;
document.head.append(css);

const h1 = hero.querySelector('h1'), linhas = v(tema.titulo);
h1.setAttribute('aria-label', linhas.join(' ').replace(/\.$/,''));
h1.querySelectorAll('span').forEach((s,k)=>{ s.textContent = linhas[k]; if(k && /[\u0300-\u0326]/.test(linhas[k].normalize('NFD'))) s.classList.add('acento'); });
const fr = document.createElement('p'); fr.className='tema-frase hand'; fr.textContent = v(tema.frase); h1.before(fr);
const marca = document.querySelector('header .brand');
if(marca){ const o=document.createElement('span'); o.className='tema-logo'; o.setAttribute('aria-hidden','true'); if(tema.logo==='ano'){ o.classList.add('tema-ano'); o.innerHTML=[...String(ano)].map(n=>`<img src="ano/${n}.webp" alt="">`).join(''); } else o.innerHTML=fig(tema.logo); marca.append(o); }

// ===== Animação de fundo da abertura =====
const cv = document.createElement('canvas'); cv.id='tema-fx'; cv.setAttribute('aria-hidden','true');
document.getElementById('dots').after(cv);
const c = cv.getContext('2d'), R = (a,b) => a+Math.random()*(b-a);
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CORES = ['#00aeef','#ec008c','#ffe600','#b4e31a','#ffffff'];
const figs = tema.cai.map(k=>{ const im=new Image(); im.onload=()=>parado&&pinta(0); im.src=`3d/${k}.webp`; return im; });
let W=0, H=0, ps=[], fogos=[], prox=0, ant=0, raf=0, vis=false;
const nova = topo => { const conf = tema.fx==='confete' && Math.random()<.7; return {x:R(0,W), y:topo?-50:R(0,H), vy:conf?R(50,95):R(22,48), s:conf?R(7,12):R(28,54), g:R(0,6.3), vg:R(-.9,.9), f:R(0,6.3), cor:conf?CORES[Math.floor(R(0,5))]:'', im:figs[Math.floor(R(0,figs.length))]}; };
function estoura(t){ const cor=CORES[Math.floor(R(0,5))], n=34, r=R(70,W<600?120:190); fogos.push({x:R(.08,.92)*W, y:R(.1,.55)*H, r, n, cor, t, g:R(0,1)}); }
function tamanho(){ const b=hero.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); W=b.width; H=b.height; cv.width=W*d; cv.height=H*d; c.setTransform(d,0,0,d,0,0);
  const n = tema.fx==='fogos' ? 0 : Math.round(Math.min(34,Math.max(14,W/42))*(tema.fx==='confete'?1.8:1)); ps = Array.from({length:n},()=>nova(false)); if(parado) pinta(0); }
function pinta(dt){
  c.clearRect(0,0,W,H);
  for(let k=0;k<ps.length;k++){ let p=ps[k]; p.y+=p.vy*dt; p.g+=p.vg*dt; p.f+=dt; if(p.y>H+50) p=ps[k]=nova(true);
    c.save(); c.globalAlpha=p.cor?.6:.85; c.translate(p.x+Math.sin(p.f)*16,p.y); c.rotate(p.cor?p.g*3:Math.sin(p.g)*.5);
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
