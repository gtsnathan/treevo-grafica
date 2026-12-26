// 1) Protege a área do admin (/admin e /admin.html) com usuário e senha.
// 2) Recebe as fichas de orçamento de quem não tem WhatsApp (/api/orcamento)
//    e manda para o seu e-mail pelo Resend.
// O resto do site continua aberto para todo mundo.
//
// Nada secreto fica aqui no código. Tudo é guardado como "secret" no Cloudflare
// (Worker → Settings → Variables and Secrets):
//   ADMIN_USUARIO, ADMIN_SENHA  → login da área do admin e da página de cobrança
//   MP_ACCESS_TOKEN             → Access Token de produção do Mercado Pago (para gerar links de pagamento)
//   RESEND_API_KEY (opcional)   → chave do Resend, usada só se o envio do Cloudflare falhar
//   EMAIL_DESTINO (opcional)    → o e-mail da sua conta no Resend
//   ENCAMINHAR_PARA             → seu e-mail pessoal (verificado no Email Routing). Recebe os pedidos do site
//                                 e a cópia dos e-mails do pedidos@. Só com ele o formulário já funciona.
//   RESPOSTA_IA (opcional)      → escreva "desligada" para pausar as respostas automáticas por e-mail
//   EMAIL_REMETENTE (opcional)  → ex.: Site Treevo <site@graficatreevo.com.br>, depois de verificar o domínio no Resend;
//                                 com ele o cliente também recebe a resposta automática
// Sem os secrets do admin, a área do admin fica sempre bloqueada.

import { sentinelaCloud, scheduledWeather } from './sentinela-cloud.js';
import { scheduledRain } from './sentinela-rain.js';
import { tratarEmail, prazoTexto } from './email-ia.js';
import { criarCobranca, webhookMP, paginaPix } from './mercadopago.js';

const enc = new TextEncoder();

// Compara sem vazar pelo tempo de resposta quantas letras estavam certas
function iguais(a, b) {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function autorizado(request, env) {
  const usuario = env.ADMIN_USUARIO, senha = env.ADMIN_SENHA;
  if (!usuario || !senha) return false;
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Basic ')) return false;
  let dados = '';
  try { dados = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0))); } catch { return false; }
  const i = dados.indexOf(':');
  if (i < 0) return false;
  const okUser = iguais(dados.slice(0, i), usuario);
  const okSenha = iguais(dados.slice(i + 1), senha);
  return !!(okUser & okSenha);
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

async function enviaResend(env, corpo) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  return r.ok;
}

// Envio pelo e-mail do próprio Cloudflare (binding EMAIL). Sem chave e sem serviço externo.
// No plano grátis ele só entrega para endereços verificados no Email Routing (o seu ENCAMINHAR_PARA).
async function enviaCloudflare(env, msg) {
  if (!env.EMAIL) return false;
  try { await env.EMAIL.send(msg); return true; }
  catch (e) { console.log('envio Cloudflare falhou', e?.code, e?.message); return false; }
}

async function orcamento(request, env) {
  if (request.method !== 'POST') return json({ ok: false, erro: 'Use POST.' }, 405);
  const origem = request.headers.get('Origin');
  if (origem && origem !== new URL(request.url).origin) return json({ ok: false, erro: 'Origem não permitida.' }, 403);
  const temCloudflare = !!(env.EMAIL && env.ENCAMINHAR_PARA), temResend = !!(env.RESEND_API_KEY && env.EMAIL_DESTINO);
  if (!temCloudflare && !temResend) return json({ ok: false, erro: 'Envio por e-mail ainda não configurado.' }, 503);
  if (Number(request.headers.get('Content-Length') || 0) > 15_000_000) return json({ ok: false, erro: 'Arquivo grande demais (máximo 10 MB).' }, 413);

  let d;
  try { d = await request.json(); } catch { return json({ ok: false, erro: 'Dados inválidos.' }, 400); }
  if (limpa(d.site, 200)) return json({ ok: true }); // armadilha anti-robô: finge que deu certo

  const nome = limpa(d.nome, 120), email = limpa(d.email, 160), tel = limpa(d.telefone, 40);
  const serv = limpa(d.servico, 120), qtd = limpa(d.quantidade, 40), msg = limpa(d.mensagem, 3000), arte = limpa(d.arte, 200);
  if (!nome || !msg) return json({ ok: false, erro: 'Preencha nome e mensagem.' }, 400);
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return json({ ok: false, erro: 'E-mail inválido.' }, 400);
  const prazo = prazoTexto();
  const dominio = (env.DOMINIO || 'graficatreevo.com.br').toLowerCase();

  // Anexo da arte (opcional, até 10 MB)
  let anexo = typeof d.anexo === 'string' ? d.anexo.replace(/[^A-Za-z0-9+/=]/g, '') : '';
  if (anexo.length > 14_000_000) return json({ ok: false, erro: 'Arquivo grande demais (máximo 10 MB).' }, 413);
  const nomeArq = limpa(d.anexoNome, 120).replace(/[\\/:*?"<>|]/g, '_') || 'arte';
  const tipoArq = /^[\w.+-]+\/[\w.+-]+$/.test(String(d.anexoTipo || '')) ? d.anexoTipo : 'application/octet-stream';

  const texto = [
    'Novo pedido de orçamento pelo site da Treevo Gráfica',
    '',
    `Nome: ${nome}`,
    `E-mail: ${email}`,
    tel ? `Telefone: ${tel}` : null,
    `Serviço: ${serv || '-'}`,
    qtd ? `Quantidade: ${qtd}` : null,
    `Arte: ${arte || '-'}${anexo ? ' (arquivo em anexo)' : ''}`,
    `Previsão informada ao cliente: ${prazo}`,
    '',
    'Mensagem:',
    msg,
    '',
    'Para responder, é só usar "Responder" neste e-mail.',
  ].filter(l => l !== null).join('\n');
  const assunto = `Orçamento pelo site: ${nome}${serv ? ' - ' + serv : ''}`.slice(0, 150);

  // 1) Aviso para você
  let ok = false;
  if (temCloudflare) {
    const base = { from: { email: `site@${dominio}`, name: 'Site Treevo' }, to: env.ENCAMINHAR_PARA, replyTo: email, subject: assunto, text: texto };
    ok = await enviaCloudflare(env, anexo ? { ...base, attachments: [{ content: anexo, filename: nomeArq, type: tipoArq, disposition: 'attachment' }] } : base);
    if (!ok && anexo) ok = await enviaCloudflare(env, { ...base, text: texto + '\n\n(O arquivo da arte não pôde ir junto. Peça para o cliente mandar por e-mail.)' });
  }
  if (!ok && temResend) {
    ok = await enviaResend(env, {
      from: env.EMAIL_REMETENTE || 'Site Treevo <onboarding@resend.dev>', to: [env.EMAIL_DESTINO], reply_to: email, subject: assunto, text: texto,
      ...(anexo ? { attachments: [{ filename: nomeArq, content: anexo }] } : {}),
    });
  }
  if (!ok) return json({ ok: false, erro: 'Não foi possível enviar agora.' }, 502);

  // 2) Confirmação automática para o cliente (pode não sair no plano grátis do Cloudflare; o pedido já foi entregue a você)
  const temArte = /^já tenho/i.test(arte);
  const resposta = [
    `Olá, ${nome}! Recebemos o seu pedido de orçamento na Treevo Gráfica.`,
    '',
    temArte
      ? (anexo ? 'Recebemos também o arquivo da sua arte. A nossa equipe vai conferir e enviar a prova junto com o orçamento.' : 'Como você já tem a arte, responda este e-mail com o arquivo em anexo (PDF, PNG, JPG, CDR ou AI).')
      : 'Como você ainda não tem a arte, a nossa equipe vai criar e enviar a prova para você aprovar. Se tiver logo, fotos ou referências, responda este e-mail com os arquivos em anexo.',
    '',
    `Previsão de produção: ${prazo}.`,
    '',
    'Em breve mandamos o orçamento. Obrigado!',
    'Equipe Treevo Gráfica',
  ].join('\n');
  let confirmado = false;
  if (env.EMAIL) confirmado = await enviaCloudflare(env, { from: { email: `pedidos@${dominio}`, name: 'Treevo Gráfica' }, to: email, replyTo: `pedidos@${dominio}`, subject: 'Recebemos o seu pedido - Treevo Gráfica', text: resposta });
  if (!confirmado && temResend && env.EMAIL_REMETENTE) confirmado = await enviaResend(env, { from: env.EMAIL_REMETENTE, to: [email], reply_to: `pedidos@${dominio}`, subject: 'Recebemos o seu pedido - Treevo Gráfica', text: resposta });
  return json({ ok: true, confirmado });
}

export default {
  async scheduled(controller, env, ctx) {
    if(controller.cron==='*/5 * * * *') await scheduledWeather(env.SENTINELA_DB);
    else await scheduledRain(env.SENTINELA_DB, controller.scheduledTime);
  },
  // E-mails que chegam no endereço ligado a este Worker (Email Routing): resposta automática com IA
  async email(message, env, ctx) {
    await tratarEmail(message, env);
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/sentinela-cloud' || url.pathname.startsWith('/sentinela-cloud/')) return sentinelaCloud(request, env, autorizado);
    const paginaRestrita = /^\/(admin|cobranca)(\.html)?\/?$/i.test(url.pathname);
    const apiRestrita = /^\/admin-api\//i.test(url.pathname);

    if (paginaRestrita || apiRestrita) {
      if (!autorizado(request, env)) return negar();
      if (apiRestrita) {
        if (url.pathname === '/admin-api/cobranca') return criarCobranca(request, env);
        return new Response('Não encontrado', { status: 404 });
      }
      const resp = await env.ASSETS.fetch(request);
      const r = new Response(resp.body, resp);
      r.headers.set('Cache-Control', 'no-store');
      r.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return r;
    }

    if (url.pathname === '/api/mp-webhook') return webhookMP(request, env, ctx);
    if (url.pathname.startsWith('/pix/')) return paginaPix(request, env);
    if (url.pathname === '/api/orcamento') return orcamento(request, env);

    return env.ASSETS.fetch(request);
  },
};

