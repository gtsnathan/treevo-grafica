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

async function orcamento(request, env) {
  if (request.method !== 'POST') return json({ ok: false, erro: 'Use POST.' }, 405);
  const origem = request.headers.get('Origin');
  if (origem && origem !== new URL(request.url).origin) return json({ ok: false, erro: 'Origem não permitida.' }, 403);
  if (!env.RESEND_API_KEY || !env.EMAIL_DESTINO) return json({ ok: false, erro: 'Envio por e-mail ainda não configurado.' }, 503);
  if (Number(request.headers.get('Content-Length') || 0) > 20000) return json({ ok: false, erro: 'Mensagem grande demais.' }, 413);

  let d;
  try { d = await request.json(); } catch { return json({ ok: false, erro: 'Dados inválidos.' }, 400); }
  if (limpa(d.site, 200)) return json({ ok: true }); // armadilha anti-robô: finge que deu certo

  const nome = limpa(d.nome, 120), email = limpa(d.email, 160), tel = limpa(d.telefone, 40);
  const serv = limpa(d.servico, 120), qtd = limpa(d.quantidade, 40), msg = limpa(d.mensagem, 3000);
  if (!nome || !msg) return json({ ok: false, erro: 'Preencha nome e mensagem.' }, 400);
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return json({ ok: false, erro: 'E-mail inválido.' }, 400);

  const texto = [
    'Novo pedido de orçamento pelo site da Treevo Gráfica',
    '',
    `Nome: ${nome}`,
    `E-mail: ${email}`,
    tel ? `Telefone: ${tel}` : null,
    `Serviço: ${serv || '-'}`,
    qtd ? `Quantidade: ${qtd}` : null,
    '',
    'Mensagem:',
    msg,
    '',
    'Para responder, é só usar "Responder" neste e-mail.',
  ].filter(l => l !== null).join('\n');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_REMETENTE || 'Site Treevo <onboarding@resend.dev>',
      to: [env.EMAIL_DESTINO],
      reply_to: email,
      subject: `Orçamento pelo site: ${nome}${serv ? ' - ' + serv : ''}`.slice(0, 150),
      text: texto,
    }),
  });
  if (!r.ok) return json({ ok: false, erro: 'Não foi possível enviar agora.' }, 502);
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
