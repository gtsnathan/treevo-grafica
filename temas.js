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
// figura = personagem grande da abertura | modo, passa, chao, luz, lousa = cena animada (explicadas em "Cena de cada data")
// Se duas datas se cruzarem, vale a que estiver primeiro na lista.
const TEMAS = [
  {id:'ano-novo', nome:'Ano Novo', quando:a=>[dia(a-1,12,27),dia(a,1,6)], frase:a=>`Feliz ${a}!`, titulo:a=>['Imprima','o seu',`${a}.`], fundo:'#0b1a3f', cor:'#ffd34d', logo:'ano', cai:[], fx:'fogos'},
  {id:'carnaval', nome:'Carnaval', quando:a=>[mais(pascoa(a),-51),mais(pascoa(a),-46)], frase:'Bom Carnaval!', titulo:['Imprima','a sua','folia.'], fundo:'#3a0f52', cor:'#ffe600', logo:'mascara', cai:['mascara','estrela'], fx:'confete'},
  {id:'volta-as-aulas', nome:'Volta às aulas', quando:fixo(1,15,2,10), frase:'Boa volta às aulas!', titulo:['Imprima','o seu','caderno.'], fundo:'#123f5c', cor:'#ffe600', logo:'mochila', cai:['lapis','caderno','mochila']},
  {id:'mulher', nome:'Dia da Mulher', quando:fixo(3,5,3,8), frase:'Feliz Dia da Mulher!', titulo:['Imprima','a sua','força.'], fundo:'#4a1040', cor:'#ffa6d3', logo:'venus', cai:['borboleta'], modo:'voa', figura:'venus'},
  // Novo Hamburgo: emancipação em 5/4/1927; no centenário, em 2027, o tema fica mais tempo.
  {id:'novo-hamburgo', nome:'Aniversário de Novo Hamburgo', quando:a=>a===2027?[dia(a,3,29),dia(a,4,11)]:[dia(a,4,3),dia(a,4,5)], frase:a=>`Novo Hamburgo, ${a-1927} anos!`, titulo:['Imprima','a nossa','história.'], fundo:'#0d3b2a', cor:'#ffe600', logo:'enxaimel', cai:['enxaimel','estrela'], fx:'confete'},
  {id:'ascensao', nome:'Ascensão do Senhor (feriado municipal)', quando:ate(a=>mais(pascoa(a),39),0), frase:'Ascensão do Senhor', titulo:['Imprima','a sua','paz.'], fundo:'#1d3f63', cor:'#ffe9a8', logo:'cruzluz', cai:[], luz:true, figura:'cruzluz', flutua:true},
  {id:'corpus-christi', nome:'Corpus Christi (feriado municipal)', quando:ate(a=>mais(pascoa(a),60),1), frase:'Corpus Christi', titulo:['Imprima','a sua','fé.'], fundo:'#4a2a12', cor:'#ffe08a', logo:'calice', cai:['calice', 'trigo', 'uva'], luz:true, figura:'cristo', chao:'tapete'},
  {id:'pascoa', nome:'Páscoa', quando:ate(pascoa,7), frase:'Feliz Páscoa!', titulo:['Imprima','a sua','Páscoa.'], fundo:'#3d2014', cor:'#ffe08a', logo:'ovochoco', cai:['ovinhos', 'ovinhos', 'cenoura'], figura:'ovochoco', chao:'grama', passa:{fig:['coelho'], n:2, h:96, v:58, passo:5.2, pulo:46, gira:.1, junto:.62, deixa:'ovinhos'}},
  {id:'maes', nome:'Dia das Mães', quando:ate(a=>segundoDomingo(a,5),10), frase:'Feliz Dia das Mães!', titulo:['Imprima','o seu','carinho.'], fundo:'#541030', cor:'#ffb3cf', logo:'coracao', cai:['canecamae', 'sapatinho', 'cartinha', 'coracao'], modo:'sobe', figura:'maefilho'},
  {id:'namorados', nome:'Dia dos Namorados', quando:fixo(6,3,6,12), frase:'Feliz Dia dos Namorados!', titulo:['Imprima','o seu','amor.'], fundo:'#560d1e', cor:'#ff9fb2', logo:'coracao', cai:['coracao', 'cartinha'], modo:'sobe'},
  {id:'festa-junina', nome:'Festa Junina', quando:fixo(6,13,6,30), frase:'Viva São João!', titulo:['Imprima','o seu','arraiá.'], fundo:'#182a5c', cor:'#ffe600', logo:'fogueira', cai:['bandA','bandB','bandC']},
  {id:'imigracao', nome:'Imigração Alemã', quando:fixo(7,19,7,25), frase:'25 de Julho, Dia da Imigração Alemã', titulo:['Imprima','a sua','raiz.'], fundo:'#3a2412', cor:'#ffd34d', logo:'enxaimel', cai:['pretzel','enxaimel']},
  {id:'pais', nome:'Dia dos Pais', quando:ate(a=>segundoDomingo(a,8),10), frase:'Feliz Dia dos Pais!', titulo:['Imprima','o seu','herói.'], fundo:'#0b3047', cor:'#8fdcff', logo:'ferramentas', cai:['ferramentas', 'espeto', 'bolafut'], modo:'quica', figura:'paifilho'},
  {id:'independencia', nome:'Independência', quando:fixo(9,4,9,7), frase:'7 de Setembro', titulo:['Imprima','o seu','Brasil.'], fundo:'#0b3d1e', cor:'#ffe600', logo:'brasil', cai:['brasil','estrela']},
  {id:'farroupilha', nome:'Semana Farroupilha', quando:fixo(9,13,9,20), frase:'Viva o 20 de Setembro, tchê!', titulo:['Imprima','o seu','orgulho.'], fundo:'#3f1414', cor:'#ffe08a', logo:'bandeirars', cai:['bandeirars', 'cuia', 'chapeugaucho'], figura:'lanceiro', segunda:'bandeirars', chao:'faixas', passa:{fig:['lanceiro'], n:4, h:132, v:92, passo:8, pulo:9, gira:.05, junto:.24}},
  {id:'criancas', nome:'Dia das Crianças', quando:fixo(10,5,10,12), frase:'Feliz Dia das Crianças!', titulo:['Imprima','a sua','alegria.'], fundo:'#123a63', cor:'#ffe600', logo:'ursinho', cai:['blocos', 'peao', 'bolafut', 'ursinho'], modo:'quica', figura:'ursinho', chao:'grama', passa:{fig:['carrinho'], n:2, h:74, v:120, passo:14, pulo:3, gira:.03, junto:.7}},
  {id:'professores', nome:'Dia dos Professores', quando:fixo(10,13,10,15), frase:'Obrigado, professores!', titulo:['Imprima','a sua','lição.'], fundo:'#173f2c', cor:'#ffe600', logo:'livros', cai:[], lousa:true, chao:'giz', figura:'livros', segunda:'globo'},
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
#tema-fx{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}.brand .tema-logo img{object-fit:contain}
.tema-figura{position:absolute;z-index:3;left:-96px;bottom:-34px;height:clamp(220px,23vw,330px);pointer-events:none;filter:drop-shadow(0 16px 16px rgba(0,0,0,.45));transform-origin:50% 100%;animation:tema-chega .9s .25s cubic-bezier(.3,1.5,.5,1) backwards}.hero .tema-figura img{height:100%;width:auto;max-width:none;aspect-ratio:auto;object-fit:contain;display:block;transform-origin:50% 100%;animation:tema-vive 4.5s ease-in-out infinite alternate}.tema-figura.b{left:auto;right:-46px;bottom:auto;top:-70px;height:clamp(130px,13vw,190px)}.hero .tema-figura.flutua img{animation-name:tema-flutua}
@keyframes tema-chega{from{opacity:0;transform:translateY(40px) scale(.7)}}@keyframes tema-vive{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}@keyframes tema-flutua{to{transform:translateY(-18px)}}
.tema-figura.cel{display:none}html[data-figura] .sheet .note{visibility:hidden}html[data-chao] .hero .w{padding-bottom:150px}
@media(max-width:900px){.tema-figura{display:none}.tema-figura.cel{display:block;left:auto;right:14px;top:172px;bottom:auto;height:clamp(140px,40vw,230px);max-width:40vw}.hero .tema-figura.cel img{max-width:38vw;object-fit:contain;object-position:100% 50%}html[data-chao] .hero .w{padding-bottom:210px}}
@media(prefers-reduced-motion:reduce){.tema-figura,.hero .tema-figura img{animation:none}}`;
document.head.append(css);

const h1 = hero.querySelector('h1'), linhas = v(tema.titulo);
h1.setAttribute('aria-label', linhas.join(' ').replace(/\.$/,''));
h1.querySelectorAll('span').forEach((s,k)=>{ s.textContent = linhas[k]; if(k && /[\u0300-\u0326]/.test(linhas[k].normalize('NFD'))) s.classList.add('acento'); });
const fr = document.createElement('p'); fr.className='tema-frase hand'; fr.textContent = v(tema.frase); h1.before(fr);
const marca = document.querySelector('header .brand');
if(marca){ const o=document.createElement('span'); o.className='tema-logo'; o.setAttribute('aria-hidden','true'); if(tema.logo==='ano'){ o.classList.add('tema-ano'); o.innerHTML=[...String(ano)].map(n=>`<img src="ano/${n}.webp" alt="">`).join(''); } else o.innerHTML=fig(tema.logo); marca.append(o); }

if(tema.chao) document.documentElement.dataset.chao = tema.chao;
if(tema.figura){ // no computador a figura fica ao lado da foto; no celular, ao lado do título
  document.documentElement.dataset.figura = '';
  const poe = (pai,k,classe) => { const o=document.createElement('span'); o.className='tema-figura '+classe+(tema.flutua?' flutua':''); o.setAttribute('aria-hidden','true'); o.innerHTML=`<img src="3d/g/${k}.webp" alt="">`; pai?.append(o); };
  poe(hero.querySelector('.sheet'),tema.figura,''); if(tema.segunda) poe(hero.querySelector('.sheet'),tema.segunda,'b'); poe(hero,tema.figura,'cel');
}

// ===== Animação de fundo da abertura =====
const cv = document.createElement('canvas'); cv.id='tema-fx'; cv.setAttribute('aria-hidden','true');
document.getElementById('dots').after(cv);
const c = cv.getContext('2d'), R = (a,b) => a+Math.random()*(b-a);
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CORES = ['#00aeef','#ec008c','#ffe600','#b4e31a','#ffffff'];
const figs = tema.cai.map(k=>{ const im=new Image(); im.onload=()=>parado&&pinta(0); im.src=`3d/${k}.webp`; return im; });
let W=0, H=0, ps=[], fogos=[], prox=0, ant=0, raf=0, vis=false;
const nova = topo => { const conf = tema.fx==='confete' && Math.random()<.7; return {x:R(0,W), y:topo?(tema.modo==='sobe'?H+50:-50):R(0,H*(tema.modo==='quica'?.7:1)), vy:conf?R(50,95):R(22,48), s:conf?R(7,12):tema.figura?R(44,W<821?62:80):R(28,54), g:R(0,6.3), vg:R(-.9,.9), f:R(0,6.3), cor:conf?CORES[Math.floor(R(0,5))]:'', im:figs[Math.floor(R(0,figs.length))]}; };
function estoura(t){ const cor=CORES[Math.floor(R(0,5))], n=34, r=R(70,W<600?120:190); fogos.push({x:R(.08,.92)*W, y:R(.1,.55)*H, r, n, cor, t, g:R(0,1)}); }
// ===== Cena de cada data =====
// modo: 'cai' (padrão), 'voa' (borboletas), 'sobe' (flutua) ou 'quica' (bate no chão) | passa = quem atravessa a tela | chao = faixa de baixo
// luz = raios de luz | lousa = desenhos a giz. Figuras grandes ficam em 3d/g/.
const fotos = {}, foto = (k,g) => fotos[g+k] ??= (()=>{ const im=new Image(); im.onload=()=>parado&&pinta(0); im.src=`3d/${g}${k}.webp`; return im; })();
const pronta = im => im && im.complete && im.naturalWidth;
const ALT = {estrada:38, tapete:46, faixas:18, grama:20, giz:18}, alt = () => (ALT[tema.chao]||0)*(W<821?.8:1);
let fila=[], ovos=[], poeira=[], gizes=[], slot=0;
const por2 = (im,x,y,h,g=0) => { if(!pronta(im)) return 0; const w=h*im.naturalWidth/im.naturalHeight; c.save(); c.translate(x,y); c.rotate(g); c.drawImage(im,-w/2,-h,w,h); c.restore(); return w; }; // y = pé da figura
function montaCena(){
  const P=tema.passa; fila=[]; ovos=[]; gizes=[]; slot=0;
  if(P) for(let k=0;k<P.n;k++) fila.push({im:foto(P.fig[k%P.fig.length],'g/'), x:W*(.3+k*(P.junto||.5)), f:k*1.9, h:P.h*(W<821?.72:1)*(1-.06*(k%3))});
  poeira = tema.luz ? Array.from({length:W<821?26:60},()=>({x:R(0,W),y:R(0,H),r:R(1,2.8),v:R(10,34),f:R(0,6)})) : [];
}
function chao(){
  const a=alt(), y=H-a; if(!a) return; c.save();
  if(tema.chao==='estrada'){ c.fillStyle='#25272b'; c.fillRect(0,y,W,a); c.fillStyle='#fff'; c.fillRect(0,y+3,W,2); c.fillStyle='#ffc400'; for(let x=10;x<W;x+=64) c.fillRect(x,y+a*.58,34,4); }
  if(tema.chao==='faixas') ['#00833e','#d8121a','#ffd500'].forEach((k,i)=>{ c.fillStyle=k; c.fillRect(0,y+i*a/3,W,a/3+1); });
  if(tema.chao==='grama'){ c.fillStyle='#4f9e35'; c.beginPath(); c.moveTo(0,H); for(let x=0;x<=W+8;x+=8) c.lineTo(x,y+((x/8)%2?a*.55:0)+Math.sin(x)*3); c.lineTo(W,H); c.fill(); }
  if(tema.chao==='giz'){ c.fillStyle='#8a5a2c'; c.fillRect(0,y,W,a); c.fillStyle='#b98046'; c.fillRect(0,y,W,4); [['#fff',.08,46],['#ffd34d',.16,34],['#ff9fc0',.62,40],['#8fdcff',.71,30]].forEach(([k,x,w])=>{ c.fillStyle=k; c.beginPath(); c.roundRect(W*x,y-7,w,8,3); c.fill(); }); }
  if(tema.chao==='tapete'){ // tapete de serragem das procissões
    const t=a*1.5, F=['#b3202c','#1f5fae','#2f8a45','#7a2f8f']; c.fillStyle='#f4ecd8'; c.fillRect(0,y,W,a);
    for(let k=0,x=0;x<W;x+=t,k++){ const cx=x+t/2, cy=y+a/2, q=a*.3; c.fillStyle=F[k%4]; c.fillRect(x+3,y+5,t-6,a-10); c.fillStyle='#ffd34d';
      if(k%3===0){ c.fillRect(cx-q*.2,cy-q,q*.4,q*2); c.fillRect(cx-q*.7,cy-q*.45,q*1.4,q*.4); }
      else if(k%3===1){ c.beginPath(); c.moveTo(cx-q*.7,cy-q); c.quadraticCurveTo(cx,cy+q,cx+q*.7,cy-q); c.fill(); c.fillRect(cx-q*.1,cy-q*.1,q*.2,q); c.fillRect(cx-q*.45,cy+q*.8,q*.9,q*.2); c.fillStyle='#fff'; c.beginPath(); c.arc(cx,cy-q*.95,q*.4,0,6.3); c.fill(); }
      else { c.beginPath(); for(let j=0;j<16;j++){ const r=j%2?q*.45:q, n=j*.3927; c.lineTo(cx+Math.cos(n)*r,cy+Math.sin(n)*r); } c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(cx,cy,q*.3,0,6.3); c.fill(); } }
    c.fillStyle='#ffd34d'; c.fillRect(0,y,W,3); c.fillRect(0,H-3,W,3); }
  c.restore();
}
function raios(){
  const [x,y]=foco(), r=Math.hypot(W,H), g=c.createRadialGradient(x,y,0,x,y,r*.75); g.addColorStop(0,'rgba(255,236,170,.34)'); g.addColorStop(.35,'rgba(255,236,170,.13)'); g.addColorStop(1,'rgba(255,236,170,0)');
  c.fillStyle=g; for(let k=0;k<14;k++){ const a=k*.4488+ant*.00003, l=.1+.05*Math.sin(k*2.3+ant*.0004); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a-l)*r,y+Math.sin(a-l)*r); c.lineTo(x+Math.cos(a+l)*r,y+Math.sin(a+l)*r); c.fill(); }
}
// desenhos a giz: cada um é uma lista de traços (pontos de 0 a 1) ou um texto
const arco = (x,y,rx,ry,a=0,b=6.3,g=0) => Array.from({length:33},(_,k)=>{ const t=a+(b-a)*k/32, u=Math.cos(t)*rx, v=Math.sin(t)*ry; return [x+u*Math.cos(g)-v*Math.sin(g), y+u*Math.sin(g)+v*Math.cos(g)]; });
const GIZ = ['2 + 2 = 4', [arco(.5,.5,.48,.17),arco(.5,.5,.48,.17,0,6.3,1.05),arco(.5,.5,.48,.17,0,6.3,2.1),arco(.5,.5,.05,.05)], 'a² + b² = c²', [[[.1,.9],[.9,.9],[.1,.15],[.1,.9]],[[.1,.78],[.22,.78],[.22,.9]]], 'A B C', [arco(.5,.5,.2,.2),...Array.from({length:8},(_,k)=>[[.5+Math.cos(k*.785)*.28,.5+Math.sin(k*.785)*.28],[.5+Math.cos(k*.785)*.45,.5+Math.sin(k*.785)*.45]])], 'E = mc²', [[[.08,.5],[.5,.15],[.92,.5]],[[.2,.42],[.2,.92],[.8,.92],[.8,.42]],[[.42,.92],[.42,.62],[.58,.62],[.58,.92]]], 'Obrigado, prof!'];
const LUGAR = () => W<821 ? [[.62,.36],[.3,.55],[.68,.465],[.5,.945]] : [[.51,.24],[.9,.16],[.53,.47],[.5,.72],[.72,.9],[.935,.86],[.3,.945]];
function lousa(){
  const L=LUGAR(); if(parado){ if(!gizes.length) gizes=L.map((l,k)=>({d:GIZ[k],l,t:-3000})); }
  else if(ant>prox){ const usados=gizes.map(g=>g.l.join()), l=L.find((_,k)=>!usados.includes(L[(k+slot)%L.length].join())); if(l){ let k=slot; while(usados.includes(L[k%L.length].join())) k++; gizes.push({d:GIZ[slot%GIZ.length],l:L[k%L.length],t:ant}); slot++; } prox=ant+1300; }
  gizes=gizes.filter(g=>parado||ant-g.t<11000); const e=W<821?62:96;
  for(const g of gizes){ const t=ant-g.t, k=parado?1:Math.min(1,t/2200); c.save(); c.globalAlpha=(parado?1:Math.min(1,(11000-t)/1200))*(W<821?.34:.6); c.strokeStyle=c.fillStyle='#f7f7ee'; c.lineWidth=W<821?2:3; c.lineCap=c.lineJoin='round'; c.translate(g.l[0]*W,g.l[1]*H); c.rotate(-.06);
    if(typeof g.d==='string'){ c.font=`700 ${e*.42}px Caveat, cursive`; const w=c.measureText(g.d).width; c.beginPath(); c.rect(-w/2-4,-e,(w+8)*k,e*2); c.clip(); c.fillText(g.d,-w/2,e*.12); }
    else { let falta=k*g.d.reduce((s,p)=>s+p.length-1,0); for(const p of g.d){ if(falta<=0) break; c.beginPath(); c.moveTo((p[0][0]-.5)*e,(p[0][1]-.5)*e); for(let j=1;j<p.length&&falta>0;j++,falta--){ const f=Math.min(1,falta); c.lineTo((p[j-1][0]+(p[j][0]-p[j-1][0])*f-.5)*e,(p[j-1][1]+(p[j][1]-p[j-1][1])*f-.5)*e); } c.stroke(); } }
    c.restore(); }
}
function fundoCena(dt){
  if(tema.luz){ raios(); c.fillStyle='#ffe9a8'; for(const p of poeira){ p.y-=p.v*dt; p.f+=dt; if(p.y<-5){ p.y=H+5; p.x=R(0,W); } c.globalAlpha=.35+.35*Math.sin(p.f*2); c.beginPath(); c.arc(p.x+Math.sin(p.f)*8,p.y,p.r,0,6.3); c.fill(); } c.globalAlpha=1; }
  if(tema.lousa) lousa();
}
function frenteCena(dt){
  chao(); const P=tema.passa; if(!P) return; const y=H-alt()*(tema.chao==='estrada'?.42:.7);
  ovos=ovos.filter(o=>(o.t-=dt)>0); for(const o of ovos){ c.globalAlpha=Math.min(1,o.t); por2(foto(P.deixa,''),o.x,y+6,34); } c.globalAlpha=1;
  for(const q of fila){ q.x-=P.v*(W<821?.7:1)*dt; q.f+=dt*(P.passo||0); const s=Math.sin(q.f), pulo=Math.abs(s)*(P.pulo||0), w=por2(q.im,q.x,y-pulo,q.h,Math.cos(q.f)*(P.gira||0));
    if(P.deixa && q.s && Math.sign(q.s)!==Math.sign(s) && q.x>0 && (q.n=(q.n||0)+1)%3===0) ovos.push({x:q.x+q.h*.5,t:7}); q.s=s;
    if(q.x<-(w||q.h)) q.x=Math.max(W,...fila.map(o=>o.x))+W*(P.junto||.5)*R(.8,1.2); }
}
// um passo de cada figurinha, conforme o modo
function anda(p,dt){
  const m=p.cor?'':tema.modo; p.f+=dt;
  if(m==='sobe'){ p.y-=p.vy*dt; p.g+=p.vg*dt; return p.y<-60; }
  if(m==='voa'){ p.a??=R(0,6.3); p.a+=Math.sin(p.f*.9)*dt*1.3; p.x+=Math.cos(p.a)*55*dt; p.y+=Math.sin(p.a)*34*dt+Math.sin(p.f*5)*.5; const [a,b]=zona(); if(p.x<-50) p.x=b+40; if(p.x>b+50) p.x=-40; if(p.y<a-50) p.y=H+30; if(p.y>H+50) p.y=a-30; return false; }
  if(m==='quica'){ p.vx??=R(-26,26); if(!parado){ p.q=(p.q||0)+520*dt; p.y+=p.q*dt; p.x+=p.vx*dt; p.g+=p.vx*dt*.06; } const y=H-alt()-p.s*.45; if(p.y>y){ p.y=y; if(p.q>90) p.q*=-.66; else { p.q=0; p.fim=(p.fim||0)+dt; } } return p.fim>1.6; }
  p.y+=p.vy*dt; p.g+=p.vg*dt; return p.y>H+50;
}
function desenha(p){
  c.save(); c.globalAlpha=p.cor?.6:Math.min(.95,Math.max(0,1.6-(p.fim||0)));
  if(p.cor){ c.translate(p.x+Math.sin(p.f)*16,p.y); c.rotate(p.g*3); c.fillStyle=p.cor; c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); }
  else if(pronta(p.im)){ const m=tema.modo; c.translate(p.x+(m&&m!=='sobe'?0:Math.sin(p.f)*16),p.y);
    if(m==='voa'){ c.rotate(Math.cos(p.a||0)*.5); c.scale(.3+.7*Math.abs(Math.cos(p.f*7)),1); } else c.rotate(m==='quica'?Math.sin(p.g)*.9:Math.sin(p.g)*.45);
    c.drawImage(p.im,-p.s/2,-p.s/2,p.s,p.s); }
  c.restore();
}
const zona = () => [0,W], foco = () => W<901 ? [W*.78,H*.2] : [W*.74,H*.5];
function tamanho(){ const b=hero.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); W=b.width; H=b.height; cv.width=W*d; cv.height=H*d; c.setTransform(d,0,0,d,0,0);
  let n = tema.fx==='fogos' ? 0 : Math.round(Math.min(34,Math.max(14,W/42))*(tema.fx==='confete'?1.8:tema.figura?.6:1)); if(!figs.length&&tema.fx!=='confete') n=0; ps = Array.from({length:n},()=>nova(false)); montaCena(); if(parado) pinta(0); }
function pinta(dt){
  c.clearRect(0,0,W,H);
  fundoCena(dt);
  for(let k=0;k<ps.length;k++){ let p=ps[k]; if(anda(p,dt)) p=ps[k]=nova(true); desenha(p); }
  frenteCena(dt);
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
