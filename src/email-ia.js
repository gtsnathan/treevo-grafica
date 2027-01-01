// Atendimento automático por e-mail com IA (Cloudflare Email Routing + Workers AI)
//
// Quando chega um e-mail no endereço ligado a este Worker (ex.: pedidos@graficatreevo.com.br):
//  1. ele é encaminhado para a sua caixa (secret ENCAMINHAR_PARA);
//  2. a IA lê o e-mail, vê se veio arquivo de arte anexado e responde o cliente:
//     - com anexo: confirma que recebeu a arte;
//     - sem anexo: pergunta se ele já tem a arte e pede para mandar em anexo
//       (ou avisa que a equipe cria, se ele não tiver);
//     - sempre informa a previsão de produção de 10 dias úteis.
// Respostas automáticas, newsletters e e-mails do próprio domínio não recebem resposta (evita loop).

export const PRAZO_DIAS = 10;
// Nacionais, estadual (20/9) e municipais de Novo Hamburgo (5/4, Sexta-feira Santa, Ascensão e Corpus Christi: Lei 3.250/2020)
const FERIADOS = ['01-01', '04-05', '04-21', '05-01', '09-07', '09-20', '10-12', '11-02', '11-15', '11-20', '12-25'];
function feriadosMoveis(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return [-2, 39, 60].map(n => new Date(Date.UTC(y, mes - 1, dia + n)).toISOString().slice(5, 10));
}
export function prazoTexto() {
  const d = new Date(Date.now() - 3 * 3600e3); // horário de Brasília
  let k = 0;
  while (k < PRAZO_DIAS) {
    d.setUTCDate(d.getUTCDate() + 1);
    const w = d.getUTCDay(), md = String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
    if (w !== 0 && w !== 6 && !FERIADOS.includes(md) && !feriadosMoveis(d.getUTCFullYear()).includes(md)) k++;
  }
  return `${PRAZO_DIAS} dias úteis (por volta de ${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')})`;
}

// ---------- leitura simples do e-mail (MIME) ----------
const td = (bytes, charset) => { try { return new TextDecoder((charset || 'utf-8').toLowerCase()).decode(bytes); } catch { return new TextDecoder('utf-8').decode(bytes); } };
const b64bytes = s => { try { return Uint8Array.from(atob(s.replace(/[^A-Za-z0-9+/=]/g, '')), c => c.charCodeAt(0)); } catch { return new Uint8Array(); } };
function qpBytes(s) {
  s = s.replace(/=\r?\n/g, '');
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(s.substr(i + 1, 2))) { out.push(parseInt(s.substr(i + 1, 2), 16)); i += 2; }
    else { const c = s.charCodeAt(i); if (c < 128) out.push(c); else out.push(...new TextEncoder().encode(s[i])); }
  }
  return new Uint8Array(out);
}
export function decodeWords(s) {
  return String(s || '').replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (_, cs, enc, txt) =>
    td(enc.toUpperCase() === 'B' ? b64bytes(txt) : qpBytes(txt.replace(/_/g, ' ')), cs)).replace(/\?=\s+=\?/g, '');
}
function splitHead(raw) {
  const m = raw.match(/\r?\n\r?\n/);
  const head = m ? raw.slice(0, m.index) : raw, body = m ? raw.slice(m.index + m[0].length) : '';
  const h = {};
  for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
    const i = line.indexOf(':'); if (i > 0) h[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return { h, body };
}
const param = (v, name) => { const m = String(v || '').match(new RegExp(name + '\\*?=\\s*(?:"([^"]*)"|([^;\\s]+))', 'i')); return m ? decodeWords(m[1] ?? m[2]).replace(/^utf-8''/i, '') : ''; };

export function parseEmail(raw, depth = 0) {
  const { h, body } = splitHead(raw);
  const ct = h['content-type'] || 'text/plain', disp = h['content-disposition'] || '';
  const res = { texto: '', html: '', anexos: [] };
  if (/^multipart\//i.test(ct) && depth < 6) {
    const bd = param(ct, 'boundary');
    if (bd) for (const part of body.split('--' + bd).slice(1)) {
      if (part.startsWith('--')) break;
      const r = parseEmail(part.replace(/^\r?\n/, ''), depth + 1);
      res.texto ||= r.texto; res.html ||= r.html; res.anexos.push(...r.anexos);
    }
    return res;
  }
  if (/^message\/rfc822/i.test(ct)) return res;
  const nome = param(disp, 'filename') || param(ct, 'name');
  if (nome || /^attachment/i.test(disp)) { res.anexos.push(nome || 'arquivo'); return res; }
  const enc = (h['content-transfer-encoding'] || '').toLowerCase();
  const bytes = enc === 'base64' ? b64bytes(body) : enc === 'quoted-printable' ? qpBytes(body) : new TextEncoder().encode(body);
  const txt = td(bytes, param(ct, 'charset'));
  if (/^text\/html/i.test(ct)) res.html = txt; else if (/^text\/plain/i.test(ct)) res.texto = txt;
  return res;
}
const htmlParaTexto = s => s.replace(/<(style|script)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
// tira a parte citada de respostas anteriores
const semCitacao = s => s.split(/\r?\n/).filter(l => !/^\s*>/.test(l)).join('\n').split(/\n\s*(?:Em .{5,120} escreveu:|On .{5,120} wrote:|-{2,} ?Mensagem original|-{2,} ?Original Message)/i)[0];

const EXT_ARTE = /\.(pdf|png|jpe?g|webp|svg|cdr|ai|eps|psd|tiff?|zip|rar|heic)$/i;

// ---------- montagem da resposta ----------
function respostaPadrao(nome, anexosArte, prazo) {
  const oi = nome ? `Olá, ${nome}!` : 'Olá!';
  const meio = anexosArte.length
    ? `Recebemos o seu e-mail e o arquivo da arte (${anexosArte.join(', ')}). A nossa equipe vai conferir e enviar a prova junto com o orçamento.`
    : 'Recebemos o seu e-mail. Você já tem a arte? Se tiver, responda este e-mail com o arquivo em anexo (PDF, PNG, JPG, CDR ou AI). Se ainda não tiver, sem problema: a nossa equipe cria e envia a prova para você aprovar.';
  return `${oi}\n\nObrigado por falar com a Treevo Gráfica.\n\n${meio}\n\nPrevisão de produção: ${prazo}.\n\nEm breve retornamos com o orçamento.\n\nEquipe Treevo Gráfica`;
}

async function respostaIA(env, { nome, assunto, texto, anexosArte, outrosAnexos, prazo }) {
  if (!env.AI) return null;
  const sistema = `Você é o atendimento por e-mail da Treevo Gráfica, uma gráfica brasileira (cadernos personalizados, papelaria, cartões, panfletos, banners, adesivos, convites, cardápios e ímãs).
Escreva SOMENTE o corpo da resposta ao cliente, em português do Brasil, simpático e direto, com no máximo 130 palavras, em texto simples (sem markdown, sem asteriscos).
Regras obrigatórias:
- Comece cumprimentando o cliente pelo primeiro nome, se souber.
- ${anexosArte.length ? `O cliente ENVIOU arquivo(s) de arte: ${anexosArte.join(', ')}. Confirme que recebeu e diga que a equipe vai conferir e enviar a prova junto com o orçamento.` : 'O cliente NÃO enviou arquivo de arte. Pergunte se ele já tem a arte; se tiver, peça para responder este e-mail com o arquivo em anexo (PDF, PNG, JPG, CDR ou AI); se não tiver, diga que a equipe cria e envia a prova para aprovação.'}
- Informe a previsão de produção exatamente assim: "Previsão de produção: ${prazo}."
- Nunca informe preços, valores, descontos, formas de pagamento, endereço ou prazos diferentes. Se o cliente perguntar algo assim, diga que a equipe responde junto com o orçamento.
- Não invente informações sobre a gráfica e não prometa nada além do que está aqui.
- Termine com "Equipe Treevo Gráfica".`;
  const usuario = `Nome do cliente: ${nome || '(não informado)'}\nAssunto: ${assunto || '(sem assunto)'}\n${outrosAnexos.length ? `Outros anexos: ${outrosAnexos.join(', ')}\n` : ''}\nMensagem do cliente:\n${texto.slice(0, 4000) || '(vazia)'}`;
  try {
    const r = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }],
      max_tokens: 400, temperature: 0.4,
    });
    let out = String(r?.response || '').replace(/\*\*/g, '').trim();
    // garantias: o texto precisa ter o prazo e não pode falar de valores
    if (out.length < 40 || out.length > 2500 || !out.includes(`${PRAZO_DIAS} dias úteis`) || /R\$\s?\d/.test(out)) return null;
    return out;
  } catch { return null; }
}

const enc8 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const cabUtf8 = s => /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${enc8(s)}?=`;
const linhas76 = s => s.replace(/.{1,76}/g, '$&\r\n');

export function montaMime({ de, para, assunto, corpo, inReplyTo, references, dominio }) {
  const id = `<${crypto.randomUUID()}@${dominio}>`;
  const refs = [references, inReplyTo].filter(Boolean).join(' ').trim();
  return [
    `From: ${cabUtf8('Treevo Gráfica')} <${de}>`,
    `To: <${para}>`,
    `Subject: ${cabUtf8(assunto)}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: ${id}`,
    inReplyTo ? `In-Reply-To: ${inReplyTo}` : null,
    refs ? `References: ${refs}` : null,
    'MIME-Version: 1.0',
    'Auto-Submitted: auto-replied',
    'X-Auto-Response-Suppress: All',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    linhas76(enc8(corpo.replace(/\r?\n/g, '\r\n'))),
  ].filter(l => l !== null).join('\r\n');
}

export function deveResponder(message, dominio) {
  const h = n => (message.headers.get(n) || '').toLowerCase();
  const de = String(message.from || '').toLowerCase();
  if (!de || de.endsWith('@' + dominio)) return false;
  if (/(^|[._-])(no-?reply|nao-?responda|mailer-daemon|postmaster|bounce|notifica)/.test(de.split('@')[0])) return false;
  if (/formsubmit|resend\.dev|amazonses|sendgrid|mailchimp|mcsv\.net/.test(de)) return false;
  if (h('auto-submitted') && h('auto-submitted') !== 'no') return false;
  if (/bulk|list|junk|auto_reply/.test(h('precedence')) || h('list-id') || h('list-unsubscribe') || h('x-autoreply') || h('x-autorespond')) return false;
  if ((h('references').match(/</g) || []).length > 20) return false;
  return true;
}

export async function tratarEmail(message, env) {
  // 1) sempre guarda uma cópia na sua caixa
  if (env.ENCAMINHAR_PARA) {
    try { await message.forward(env.ENCAMINHAR_PARA); } catch (e) { console.log('forward falhou', e?.message); }
  }
  const dominio = String(message.to).split('@')[1]?.toLowerCase() || 'graficatreevo.com.br';
  if (env.RESPOSTA_IA === 'desligada' || !deveResponder(message, dominio)) return;

  // 2) lê o e-mail (até 3 MB para não estourar a memória)
  let raw = '';
  try {
    const reader = message.raw.getReader(), chunks = []; let total = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); total += value.length; if (total > 3_000_000) break; }
    const all = new Uint8Array(total); let o = 0; for (const c of chunks) { all.set(c.subarray(0, Math.min(c.length, total - o)), o); o += c.length; if (o >= total) break; }
    raw = new TextDecoder('latin1').decode(all);
  } catch { /* segue só com os cabeçalhos */ }
  const em = parseEmail(raw);
  const texto = semCitacao((em.texto || htmlParaTexto(em.html || '')).replace(/\r/g, '')).trim();
  const anexosArte = em.anexos.filter(n => EXT_ARTE.test(n));
  const outrosAnexos = em.anexos.filter(n => !EXT_ARTE.test(n));
  const deCab = decodeWords(message.headers.get('from') || '');
  const nome = (deCab.match(/^\s*"?([^"<@]+?)"?\s*</)?.[1] || '').trim().split(/\s+/)[0] || '';
  const assunto = decodeWords(message.headers.get('subject') || '');
  const prazo = prazoTexto();

  // 3) resposta: IA, ou o texto padrão se a IA falhar
  const corpo = (await respostaIA(env, { nome, assunto, texto, anexosArte, outrosAnexos, prazo })) || respostaPadrao(nome, anexosArte, prazo);
  const mime = montaMime({
    de: message.to, para: message.from, dominio, corpo,
    assunto: /^re:/i.test(assunto) ? assunto : `Re: ${assunto || 'Seu pedido na Treevo Gráfica'}`,
    inReplyTo: message.headers.get('message-id') || '', references: message.headers.get('references') || '',
  });
  try {
    const { EmailMessage } = await import('cloudflare:email');
    await message.reply(new EmailMessage(message.to, message.from, mime));
  } catch (e) { console.log('resposta não enviada', e?.message); }
}
