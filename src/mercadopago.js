// Cobranças pelo Mercado Pago (Checkout Pro)
//
// POST /admin-api/cobranca  (protegido pela senha do admin)
//   cria um link de pagamento com o valor e a descrição do pedido.
// POST /api/mp-webhook      (chamado pelo Mercado Pago)
//   quando um pagamento é aprovado, avisa você por e-mail (ENCAMINHAR_PARA).
//
// Secret necessário: MP_ACCESS_TOKEN (Mercado Pago → Suas integrações → Credenciais de produção → Access Token).
// O token nunca vai para o navegador: só o Worker usa.

const MP = 'https://api.mercadopago.com';
// Aceita também o nome digitado com um "C" só (MP_ACESS_TOKEN)
const tokenMP = env => env.MP_ACCESS_TOKEN || env.MP_ACESS_TOKEN || '';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const limpa = (s, max) => String(s ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Assinatura curta do link da página de Pix: só quem recebeu o link certo consegue abrir aquele pagamento
async function assinatura(env, id) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode('pix-link:' + tokenMP(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(String(id))));
  return btoa(String.fromCharCode(...sig.slice(0, 9))).replace(/\+/g, '-').replace(/\//g, '_');
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Página pública do Pix: /pix/<id>.<assinatura> — QR Code, valor e botão de copiar o código
export async function paginaPix(request, env) {
  const m = new URL(request.url).pathname.match(/^\/pix\/(\d{5,20})\.([A-Za-z0-9_-]{12})\/?$/);
  const pagina = (titulo, corpo, status = 200) => new Response(htmlPix(titulo, corpo), { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
  const invalido = () => pagina('Link inválido', '<h1>Link de pagamento inválido</h1><p>Confira se o link chegou inteiro ou peça um novo para a Treevo Gráfica.</p>', 404);
  if (!m || !tokenMP(env)) return invalido();
  const [, id, sig] = m;
  const esperado = await assinatura(env, id);
  let dif = sig.length ^ esperado.length;
  for (let i = 0; i < esperado.length; i++) dif |= (sig.charCodeAt(i) || 0) ^ esperado.charCodeAt(i);
  if (dif) return invalido();

  let p;
  try {
    const r = await fetch(`${MP}/v1/payments/${id}`, { headers: { 'Authorization': `Bearer ${tokenMP(env)}` } });
    if (!r.ok) return invalido();
    p = await r.json();
  } catch { return pagina('Tente de novo', '<h1>Não foi possível carregar o Pix</h1><p>Tente de novo em instantes.</p>', 502); }
  if (p.payment_method_id !== 'pix' || !String(p.external_reference || '').startsWith('TRV-')) return invalido();

  const valor = brl(Number(p.transaction_amount) || 0);
  const desc = esc(p.description || 'Pedido Treevo Gráfica');
  if (p.status === 'approved') {
    return pagina('Pagamento confirmado', `<div class="ok">✓</div><h1>Pagamento confirmado!</h1><p class="v">${esc(valor)}</p><p>${desc}</p><p>Obrigado! A Treevo Gráfica já recebeu o seu pagamento.</p>`);
  }
  const t = p.point_of_interaction?.transaction_data || {};
  const vencido = p.status === 'cancelled' || p.status === 'rejected' || (p.date_of_expiration && new Date(p.date_of_expiration) < new Date());
  if (vencido || !t.qr_code) {
    return pagina('Pix vencido', `<h1>Este Pix venceu</h1><p>${desc} · ${esc(valor)}</p><p>Peça um novo link para a Treevo Gráfica pelo WhatsApp.</p>`);
  }
  const qr = String(t.qr_code_base64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const venc = p.date_of_expiration ? new Date(p.date_of_expiration).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : '';
  return pagina('Pagar com Pix', `
    <h1>Pague com Pix</h1>
    <p class="v">${esc(valor)}</p>
    <p class="d">${desc}</p>
    <button id="copiar" type="button">Copiar código Pix</button>
    <p class="dica" id="dica">Depois de copiar, abra o app do seu banco, escolha <b>Pix copia e cola</b> e cole o código.</p>
    ${qr ? `<p class="ou">ou escaneie o QR Code</p><img src="data:image/png;base64,${qr}" alt="QR Code Pix" width="230" height="230">` : ''}
    <textarea id="codigo" readonly aria-label="Código Pix copia e cola">${esc(t.qr_code)}</textarea>
    ${venc ? `<p class="dica">Este Pix vale até ${esc(venc)}.</p>` : ''}
    <script>
    {const b=document.getElementById('copiar'),c=document.getElementById('codigo');
     b.addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(c.value);ok=true}catch{}
       if(!ok){c.focus();c.select();c.setSelectionRange(0,c.value.length);try{ok=document.execCommand('copy')}catch{}}
       b.textContent=ok?'Código copiado! Agora cole no seu banco':'Toque e segure no código abaixo para copiar';b.classList.toggle('feito',ok)});}
    </script>`);
}

function htmlPix(titulo, corpo) {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(titulo)} · Treevo Gráfica</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0a2414;color:#0a1f12;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:24px 16px}
header{color:#fff;font:800 22px system-ui;letter-spacing:.02em;margin-bottom:18px}header span{color:#b4e31a}
main{background:#fff;border-radius:22px;padding:28px 22px;max-width:420px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}
h1{margin:0 0 6px;font-size:24px}.v{font-size:36px;font-weight:800;margin:4px 0}.d{color:#53665a;margin:0 0 18px}
button{width:100%;min-height:58px;border:0;border-radius:999px;background:#32bcad;color:#fff;font:700 18px system-ui;cursor:pointer}
button.feito{background:#1fa83a}button:focus-visible{outline:3px solid #ec008c;outline-offset:3px}
.dica{font-size:14px;color:#53665a;margin:10px 0}.ou{margin:22px 0 8px;color:#53665a;font-size:14px}
img{display:block;margin:0 auto;width:230px;height:230px;image-rendering:pixelated}
textarea{width:100%;margin-top:16px;min-height:86px;font:13px ui-monospace,monospace;border:1.5px solid #dfe7e0;border-radius:12px;padding:10px;resize:none;color:#0a1f12;word-break:break-all}
.ok{width:72px;height:72px;border-radius:50%;background:#1fa83a;color:#fff;font-size:40px;line-height:72px;margin:0 auto 12px}
footer{color:#b9cfbf;font-size:13px;margin-top:18px}
</style></head><body><header>TREEVO <span>GRÁFICA</span></header><main>${corpo}</main><footer>Pagamento processado pelo Mercado Pago</footer></body></html>`;
}

// data no fuso de Brasília no formato que o Mercado Pago pede: 2026-12-20T23:59:59.000-03:00
function dataBR(d) {
  const b = new Date(d.getTime() - 3 * 3600e3);
  const p = n => String(n).padStart(2, '0');
  return `${b.getUTCFullYear()}-${p(b.getUTCMonth() + 1)}-${p(b.getUTCDate())}T${p(b.getUTCHours())}:${p(b.getUTCMinutes())}:${p(b.getUTCSeconds())}.000-03:00`;
}

export async function criarCobranca(request, env) {
  if (request.method !== 'POST') return json({ ok: false, erro: 'Use POST.' }, 405);
  if (!tokenMP(env)) return json({ ok: false, erro: 'Falta configurar o MP_ACCESS_TOKEN no Cloudflare.' }, 503);
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, erro: 'Dados inválidos.' }, 400); }

  const cliente = limpa(d.cliente, 80), descricao = limpa(d.descricao, 240), whatsapp = limpa(d.whatsapp, 30).replace(/\D/g, '');
  const valor = Math.round(Number(String(d.valor ?? '').replace(/\s|R\$/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) * 100) / 100;
  const dias = Math.min(Math.max(parseInt(d.dias, 10) || 7, 1), 60);
  const parcelas = Math.min(Math.max(parseInt(d.parcelas, 10) || 1, 1), 12);
  if (!descricao) return json({ ok: false, erro: 'Escreva o que foi pedido.' }, 400);
  if (!(valor >= 1) || valor > 100000) return json({ ok: false, erro: 'Valor inválido. Use, por exemplo, 150,00.' }, 400);

  const agora = new Date();
  const ref = `TRV-${dataBR(agora).slice(2, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const origem = new URL(request.url).origin;
  const corpo = {
    items: [{ id: ref, title: descricao, quantity: 1, unit_price: valor, currency_id: 'BRL' }],
    external_reference: ref,
    statement_descriptor: 'TREEVOGRAFICA',
    expires: true,
    expiration_date_from: dataBR(new Date(agora.getTime() - 60e3)),
    expiration_date_to: dataBR(new Date(agora.getTime() + dias * 86400e3)),
    notification_url: `${origem}/api/mp-webhook`,
    metadata: { cliente, whatsapp, descricao },
    ...(cliente ? { payer: { name: cliente } } : {}),
    // Número máximo de parcelas no cartão (1 = só à vista)
    payment_methods: { installments: parcelas, default_installments: 1 },
  };
  let r;
  try {
    r = await fetch(`${MP}/checkout/preferences`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenMP(env)}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': ref },
      body: JSON.stringify(corpo),
    });
  } catch { return json({ ok: false, erro: 'Não consegui falar com o Mercado Pago. Tente de novo.' }, 502); }
  const p = await r.json().catch(() => ({}));
  if (!r.ok || !p.init_point) {
    const erro = r.status === 401 ? 'O MP_ACCESS_TOKEN está errado ou vencido.' : `O Mercado Pago recusou (${r.status}). ${limpa(p.message, 120)}`;
    return json({ ok: false, erro }, 502);
  }
  // Pix direto (QR Code + copia e cola). Se falhar, o link do Mercado Pago continua valendo.
  let pix = null;
  if (d.pix !== false) {
    pix = await criarPix(env, { valor, descricao, ref, origem, dias, cliente, whatsapp, email: limpa(d.email, 160) });
  }
  return json({ ok: true, link: p.init_point, ref, valor, valorTexto: brl(valor), validade: dataBR(new Date(agora.getTime() + dias * 86400e3)).slice(0, 10), pix });
}

async function criarPix(env, { valor, descricao, ref, origem, dias, cliente, whatsapp, email }) {
  const dominio = (env.DOMINIO || 'graficatreevo.com.br').toLowerCase();
  const emailOk = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email) ? email : `pix@${dominio}`;
  const nome = cliente.split(' ');
  const expira = new Date(Date.now() + Math.min(dias, 30) * 86400e3);
  const corpo = {
    transaction_amount: valor,
    description: descricao,
    payment_method_id: 'pix',
    external_reference: ref,
    notification_url: `${origem}/api/mp-webhook`,
    date_of_expiration: dataBR(expira),
    metadata: { cliente, whatsapp, descricao },
    payer: { email: emailOk, ...(nome[0] ? { first_name: nome[0] } : {}), ...(nome.length > 1 ? { last_name: nome.slice(1).join(' ') } : {}) },
  };
  try {
    const r = await fetch(`${MP}/v1/payments`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenMP(env)}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': `${ref}-pix` },
      body: JSON.stringify(corpo),
    });
    const p = await r.json().catch(() => ({}));
    const t = p?.point_of_interaction?.transaction_data || {};
    if (!r.ok || !t.qr_code) {
      const detalhe = [p.message, ...(Array.isArray(p.cause) ? p.cause.map(c => c?.description) : [])].join(' ');
      const motivo = /key|chave|qr render|financial identity/i.test(detalhe) ? 'Cadastre uma chave Pix na sua conta do Mercado Pago.' : `O Mercado Pago recusou o Pix (${r.status}).`;
      return { erro: motivo };
    }
    const site = (env.SITE_URL || 'https://graficatreevo.com.br').replace(/\/+$/, '');
    const paginaPix = `${site}/pix/${p.id}.${await assinatura(env, p.id)}`;
    return { copiaECola: t.qr_code, qrBase64: String(t.qr_code_base64 || '').replace(/[^A-Za-z0-9+/=]/g, ''), ticketUrl: /^https:\/\//.test(t.ticket_url || '') ? t.ticket_url : '', paginaPix, id: p.id, expira: dataBR(expira).slice(0, 10) };
  } catch {
    return { erro: 'Não consegui gerar o Pix agora.' };
  }
}

// Aviso de pagamento aprovado
export async function webhookMP(request, env, ctx) {
  const url = new URL(request.url);
  let corpo = {};
  try { corpo = await request.json(); } catch { /* algumas notificações vêm só na URL */ }
  const tipo = corpo.type || corpo.topic || url.searchParams.get('type') || url.searchParams.get('topic');
  const id = String(corpo?.data?.id || url.searchParams.get('data.id') || url.searchParams.get('id') || '').replace(/\D/g, '');
  if (tipo === 'payment' && id && tokenMP(env)) ctx.waitUntil(avisarPagamento(id, env));
  return new Response('ok'); // responde rápido para o Mercado Pago não reenviar
}

async function avisarPagamento(id, env) {
  try {
    // Confere direto no Mercado Pago (assim ninguém consegue forjar um aviso)
    const r = await fetch(`${MP}/v1/payments/${id}`, { headers: { 'Authorization': `Bearer ${tokenMP(env)}` } });
    if (!r.ok) return;
    const p = await r.json();
    if (p.status !== 'approved' || !env.EMAIL || !env.ENCAMINHAR_PARA) return;
    const md = p.metadata || {};
    const desc = p.description || p.additional_info?.items?.[0]?.title || md.descricao || '-';
    const pagador = [p.payer?.first_name, p.payer?.last_name].filter(Boolean).join(' ') || md.cliente || p.payer?.email || '-';
    const metodo = { pix: 'Pix', credit_card: 'Cartão de crédito', debit_card: 'Cartão de débito', ticket: 'Boleto', account_money: 'Saldo Mercado Pago' }[p.payment_type_id] || p.payment_type_id || '-';
    const texto = [
      'Pagamento aprovado no Mercado Pago ✅',
      '',
      `Pedido: ${desc}`,
      `Valor: ${brl(Number(p.transaction_amount) || 0)}`,
      `Cliente: ${md.cliente || pagador}`,
      md.whatsapp ? `WhatsApp do cliente: ${md.whatsapp}` : null,
      `Forma de pagamento: ${metodo}`,
      `Código: ${p.external_reference || '-'} (pagamento ${p.id})`,
      '',
      'Já pode iniciar a produção.',
    ].filter(l => l !== null).join('\n');
    const dominio = (env.DOMINIO || 'graficatreevo.com.br').toLowerCase();
    await env.EMAIL.send({
      from: { email: `site@${dominio}`, name: 'Site Treevo' }, to: env.ENCAMINHAR_PARA,
      subject: `Pagamento aprovado: ${brl(Number(p.transaction_amount) || 0)} - ${md.cliente || pagador}`.slice(0, 150), text: texto,
    });
  } catch (e) { console.log('aviso de pagamento falhou', e?.message); }
}
