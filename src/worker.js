// Protege a área do admin (/admin e /admin.html) com usuário e senha.
// O resto do site continua aberto para todo mundo.
//
// A senha NÃO fica aqui no código: ela é guardada como "secret" no Cloudflare
// (Worker → Settings → Variables and Secrets): ADMIN_USUARIO e ADMIN_SENHA.
// Sem esses secrets, a área do admin fica sempre bloqueada.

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

    return env.ASSETS.fetch(request);
  },
};
