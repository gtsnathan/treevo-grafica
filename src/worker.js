// 1) Protege a área do admin (/admin e /admin.html) com usuário e senha.
// 2) Recebe as fichas de orçamento de quem não tem WhatsApp (/api/orcamento)
//    e manda para o seu e-mail pelo Resend.
// O resto do site continua aberto para todo mundo.
//
// Nada secreto fica aqui no código. Tudo é guardado como "secret" no Cloudflare
// (Worker → Settings → Variables and Secrets):
//   ADMIN_USUARIO, ADMIN_SENHA  → login da área do admin
//   RESEND_API_KEY              → chave do Resend (resend.com → API Keys)
//   EMAIL_DESTINO               → o e-mail da SUA conta no Resend, onde os pedidos chegam
//   EMAIL_REMETENTE (opcional)  → ex.: Site Treevo <site@graficatreevo.com.br>, depois de verificar o domínio no Resend;
//                                 com ele o cliente também recebe a resposta automática
// Sem os secrets do admin, a área do admin fica sempre bloqueada.

const enc = new TextEncoder();

// Compara sem vazar pelo tempo de resposta quantas letras estavam certas
function iguais(a, b) {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function negar() {
  return new Response('Área restrita da Treevo Gráfica.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Admin Treevo", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}


const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const limpa = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

const PRAZO_DIAS = 10;
// Feriados nacionais fixos + Sexta-feira Santa (não contam como dia útil)
const FERIADOS = ['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'];
function sextaSanta(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1; const p=new Date(Date.UTC(y,mes-1,dia-2)); return String(p.getUTCMonth()+1).padStart(2,'0')+'-'+String(p.getUTCDate()).padStart(2,'0'); }

function prazoTexto() {
  const d = new Date(Date.now() - 3 * 3600e3); // horário de Brasília
  let k = 0;
  while (k < PRAZO_DIAS) {
    d.setUTCDate(d.getUTCDate() + 1);
    const w = d.getUTCDay(), md = String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
    if (w !== 0 && w !== 6 && !FERIADOS.includes(md) && md !== sextaSanta(d.getUTCFullYear())) k++;
  }
  return `${PRAZO_DIAS} dias úteis (por volta de ${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')})`;
}

async function enviaResend(env, corpo) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  return r.ok;
}

async function orcamento(request, env) {
  if (request.method !== 'POST') return json({ ok: false, erro: 'Use POST.' }, 405);
  const origem = request.headers.get('Origin');
  if (origem && origem !== new URL(request.url).origin) return json({ ok: false, erro: 'Origem não permitida.' }, 403);
  if (!env.RESEND_API_KEY || !env.EMAIL_DESTINO) return json({ ok: false, erro: 'Envio por e-mail ainda não configurado.' }, 503);
  if (Number(request.headers.get('Content-Length') || 0) > 15_000_000) return json({ ok: false, erro: 'Arquivo grande demais (máximo 10 MB).' }, 413);

  let d;
  try { d = await request.json(); } catch { return json({ ok: false, erro: 'Dados inválidos.' }, 400); }
  if (limpa(d.site, 200)) return json({ ok: true }); // armadilha anti-robô: finge que deu certo

  const nome = limpa(d.nome, 120), email = limpa(d.email, 160), tel = limpa(d.telefone, 40);
  const serv = limpa(d.servico, 120), qtd = limpa(d.quantidade, 40), msg = limpa(d.mensagem, 3000), arte = limpa(d.arte, 200);
  if (!nome || !msg) return json({ ok: false, erro: 'Preencha nome e mensagem.' }, 400);
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return json({ ok: false, erro: 'E-mail inválido.' }, 400);
  const prazo = prazoTexto();

  // Anexo da arte (opcional, até 10 MB)
  let anexos;
  const anexo = typeof d.anexo === 'string' ? d.anexo.replace(/[^A-Za-z0-9+/=]/g, '') : '';
  if (anexo) {
    if (anexo.length > 14_000_000) return json({ ok: false, erro: 'Arquivo grande demais (máximo 10 MB).' }, 413);
    const nomeArq = limpa(d.anexoNome, 120).replace(/[\\/:*?"<>|]/g, '_') || 'arte';
    anexos = [{ filename: nomeArq, content: anexo }];
  }

  const texto = [
    'Novo pedido de orçamento pelo site da Treevo Gráfica',
    '',
    `Nome: ${nome}`,
    `E-mail: ${email}`,
    tel ? `Telefone: ${tel}` : null,
    `Serviço: ${serv || '-'}`,
    qtd ? `Quantidade: ${qtd}` : null,
    `Arte: ${arte || '-'}${anexos ? ' (arquivo em anexo)' : ''}`,
    `Previsão informada ao cliente: ${prazo}`,
    '',
    'Mensagem:',
    msg,
    '',
    'Para responder, é só usar "Responder" neste e-mail.',
  ].filter(l => l !== null).join('\n');

  const remetente = env.EMAIL_REMETENTE || 'Site Treevo <onboarding@resend.dev>';
  const ok = await enviaResend(env, {
    from: remetente,
    to: [env.EMAIL_DESTINO],
    reply_to: email,
    subject: `Orçamento pelo site: ${nome}${serv ? ' - ' + serv : ''}`.slice(0, 150),
    text: texto,
    ...(anexos ? { attachments: anexos } : {}),
  });
  if (!ok) return json({ ok: false, erro: 'Não foi possível enviar agora.' }, 502);

  // Resposta automática para o cliente: só funciona com domínio próprio verificado no Resend (EMAIL_REMETENTE)
  if (env.EMAIL_REMETENTE) {
    const temArte = /^já tenho/i.test(arte);
    const resposta = [
      `Olá, ${nome}! Recebemos o seu pedido de orçamento na Treevo Gráfica.`,
      '',
      temArte
        ? (anexos ? 'Recebemos também o arquivo da sua arte.' : 'Como você já tem a arte, responda este e-mail com o arquivo em anexo (PDF, PNG, JPG, CDR ou AI).')
        : 'Como você ainda não tem a arte, a nossa equipe vai criar e enviar a prova para você aprovar. Se tiver logo, fotos ou referências, responda este e-mail com os arquivos em anexo.',
      '',
      `Previsão de produção: ${prazo}.`,
      '',
      'Em breve mandamos o orçamento. Obrigado!',
      'Treevo Gráfica',
    ].join('\n');
    await enviaResend(env, { from: remetente, to: [email], reply_to: env.EMAIL_DESTINO, subject: 'Recebemos o seu pedido - Treevo Gráfica', text: resposta });
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ehAdmin = /^\/admin(\.html)?\/?$/i.test(url.pathname);

    if (ehAdmin) {
      const usuario = env.ADMIN_USUARIO, senha = env.ADMIN_SENHA;
      if (!usuario || !senha) return negar();

      const auth = request.headers.get('Authorization') || '';
      if (!auth.startsWith('Basic ')) return negar();
      let dados = '';
      try { dados = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0))); } catch { return negar(); }
      const i = dados.indexOf(':');
      if (i < 0) return negar();
      const okUser = iguais(dados.slice(0, i), usuario);
      const okSenha = iguais(dados.slice(i + 1), senha);
      if (!(okUser & okSenha)) return negar();

      const resp = await env.ASSETS.fetch(request);
      const r = new Response(resp.body, resp);
      r.headers.set('Cache-Control', 'no-store');
      r.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return r;
    }

    if (url.pathname === '/api/orcamento') return orcamento(request, env);

    return env.ASSETS.fetch(request);
  },
};
