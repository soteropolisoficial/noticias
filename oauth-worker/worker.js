/**
 * ╔══════════════════════════════════════════════════════════╗
 * ║  GitHub OAuth Proxy para Decap CMS — Cloudflare Worker  ║
 * ║  Deploy: https://workers.cloudflare.com                  ║
 * ╠══════════════════════════════════════════════════════════╣
 * ║  Variáveis obrigatórias no painel do Worker:             ║
 * ║    GITHUB_CLIENT_ID     → Client ID do OAuth App         ║
 * ║    GITHUB_CLIENT_SECRET → Client Secret do OAuth App     ║
 * ║    ALLOWED_GITHUB_USER  → MarcosDias                     ║
 * ║    SITE_ORIGIN          → https://MarcosDias.github.io   ║
 * ╚══════════════════════════════════════════════════════════╝
 *
 * Rotas:
 *   GET  /auth      → redireciona para GitHub OAuth
 *   GET  /callback  → troca code por token e devolve ao Decap via postMessage
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/auth')     return handleAuth(url, env);
    if (url.pathname === '/callback') return handleCallback(url, env);

    return new Response('Decap CMS OAuth Proxy — OK', { status: 200 });
  }
};

// ─── /auth ───────────────────────────────────────────────────────────────────
function handleAuth(url, env) {
  const params = new URLSearchParams({
    client_id:    env.GITHUB_CLIENT_ID,
    redirect_uri: `${url.origin}/callback`,
    scope:        'repo,user',
    state:        crypto.randomUUID()
  });
  return Response.redirect(
    `https://github.com/login/oauth/authorize?${params}`,
    302
  );
}

// ─── /callback ────────────────────────────────────────────────────────────────
async function handleCallback(url, env) {
  const code = url.searchParams.get('code');
  if (!code) return errorPage('Parâmetro "code" ausente.');

  // Troca o code pelo access_token
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Accept':        'application/json',
    },
    body: JSON.stringify({
      client_id:     env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri:  `${url.origin}/callback`,
    })
  });

  const tokenData = await tokenRes.json();
  if (tokenData.error) return errorPage(`GitHub OAuth: ${tokenData.error_description}`);

  const accessToken = tokenData.access_token;

  // ── Verifica se o usuário autenticado é o permitido ──────────────────────
  if (env.ALLOWED_GITHUB_USER) {
    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'User-Agent':  'DecapCMS-OAuth-Proxy'
      }
    });
    const userData = await userRes.json();
    if (userData.login?.toLowerCase() !== env.ALLOWED_GITHUB_USER.toLowerCase()) {
      return errorPage(`Acesso negado. Apenas o usuário "${env.ALLOWED_GITHUB_USER}" pode editar este site.`);
    }
  }

  // ── Devolve o token ao Decap CMS via postMessage ─────────────────────────
  const siteOrigin = env.SITE_ORIGIN || '*';
  const html = `<!doctype html>
<html><head><title>Autenticando…</title></head>
<body>
<script>
  (function() {
    const token = ${JSON.stringify(accessToken)};
    const msg   = JSON.stringify({
      token,
      provider: 'github'
    });
    // Decap CMS espera esta mensagem exata no window.opener
    if (window.opener) {
      window.opener.postMessage(
        'authorization:github:success:' + msg,
        ${JSON.stringify(siteOrigin)}
      );
    }
    window.close();
  })();
<\/script>
<p>Autenticação concluída. Fechando…</p>
</body></html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html;charset=UTF-8' }
  });
}

// ─── Página de erro ──────────────────────────────────────────────────────────
function errorPage(msg) {
  return new Response(
    `<!doctype html><html><body><h2>Erro de autenticação</h2><p>${msg}</p></body></html>`,
    { status: 403, headers: { 'Content-Type': 'text/html;charset=UTF-8' } }
  );
}
