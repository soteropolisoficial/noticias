/**
 * blog.js — Motor do Blog de Notícias
 *
 * ── CONFIGURAÇÃO ──────────────────────────────────────────
 * Troque as 2 linhas abaixo pelo seu usuário e repositório.
 * Quando aberto em file://, usa posts de demonstração locais.
 */
const GITHUB_USER   = 'MarcosDias';   // ⚠️ seu usuário GitHub
const GITHUB_REPO   = 'meu-blog';     // ⚠️ seu repositório
const GITHUB_BRANCH = 'main';

// ─── Detecta ambiente ────────────────────────────────────
const IS_LOCAL = location.protocol === 'file:';

const RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/${GITHUB_BRANCH}`;
const API_BASE = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents`;

// ─── Posts de demonstração (usados em file://) ───────────
const DEMO_POSTS = [
  {
    slug: 'bem-vindo-ao-blog',
    title: 'Bem-vindo ao seu Blog de Notícias!',
    excerpt: 'Tudo pronto para publicar. Acesse /admin após hospedar no GitHub Pages para criar e editar conteúdo.',
    cover: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
    coverAlt: 'Redação de jornal',
    category: 'Geral',
    tags: ['tutorial', 'boas-vindas'],
    author: 'MarcosDias',
    date: '2025-06-01',
    featured: true,
    content: `## Seu blog está pronto! 🎉\n\nEste post de demonstração aparece quando o site é aberto localmente (file://).\n\n### Próximos passos\n\n1. Faça o upload do projeto para o GitHub\n2. Ative o **GitHub Pages** nas configurações do repositório\n3. Configure o **Cloudflare Worker** para autenticação OAuth\n4. Acesse **/admin** e comece a publicar!\n\n> O conteúdo real é carregado automaticamente assim que o site estiver no GitHub Pages.`
  },
  {
    slug: 'como-usar-o-painel',
    title: 'Como usar o painel de administração',
    excerpt: 'O Decap CMS oferece uma interface visual completa para criar posts, editar o menu e personalizar o visual do site.',
    cover: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
    coverAlt: 'Painel de administração',
    category: 'Tecnologia',
    tags: ['cms', 'tutorial'],
    author: 'MarcosDias',
    date: '2025-06-02',
    featured: false,
    content: `## Painel Decap CMS\n\nAcesse \`/admin\` no seu site para abrir o painel de edição.\n\n### O que você pode editar\n\n- **Posts**: título, resumo, imagem, categoria, tags e conteúdo em Markdown\n- **Configurações**: nome, logo, favicon, cor principal e redes sociais\n- **Menu**: links, textos e dropdowns\n\nTodas as alterações são salvas automaticamente no seu repositório GitHub.`
  },
  {
    slug: 'personalize-o-visual',
    title: 'Personalize o visual do seu blog',
    excerpt: 'Mude o logo, a cor principal e as fontes diretamente pelo painel, sem precisar editar código.',
    cover: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=800&q=80',
    coverAlt: 'Design e personalização',
    category: 'Design',
    tags: ['design', 'personalização'],
    author: 'MarcosDias',
    date: '2025-06-03',
    featured: false,
    content: `## Visual personalizável\n\nNo painel acesse **Configurações → Geral** para:\n\n- Trocar o **logo** (SVG ou PNG recomendado)\n- Alterar a **cor principal** (picker visual)\n- Adicionar links das **redes sociais**\n\nAs mudanças são refletidas em tempo real após salvar.`
  },
  {
    slug: 'autenticacao-github',
    title: 'Autenticação segura com GitHub OAuth',
    excerpt: 'Apenas o usuário MarcosDias pode acessar o painel, garantindo que seu conteúdo esteja sempre protegido.',
    cover: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&q=80',
    coverAlt: 'Segurança e autenticação',
    category: 'Tecnologia',
    tags: ['segurança', 'oauth', 'github'],
    author: 'MarcosDias',
    date: '2025-06-04',
    featured: false,
    content: `## Como funciona a autenticação\n\nO blog usa **GitHub OAuth** via um proxy no Cloudflare Workers.\n\n### Fluxo de login\n\n1. Você clica em "Login with GitHub" no painel\n2. O proxy verifica seu usuário GitHub\n3. Somente **MarcosDias** é autorizado\n4. O token é entregue ao Decap CMS com segurança\n\nQualquer outro usuário recebe um erro 403.`
  },
  {
    slug: 'github-pages-gratuito',
    title: 'GitHub Pages: hospedagem gratuita e profissional',
    excerpt: 'Publique seu site de notícias sem custo usando o GitHub Pages, com HTTPS automático e domínio personalizado.',
    cover: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    coverAlt: 'Código e hospedagem',
    category: 'Tecnologia',
    tags: ['github', 'hospedagem'],
    author: 'MarcosDias',
    date: '2025-06-05',
    featured: false,
    content: `## GitHub Pages\n\nHospedagem estática **100% gratuita** para repositórios públicos.\n\n### Vantagens\n\n- HTTPS automático\n- CDN global\n- Domínio personalizado (ex: seunome.com)\n- Deploy automático a cada commit\n\nBasta ativar em **Settings → Pages** no seu repositório.`
  },
  {
    slug: 'markdown-para-jornalistas',
    title: 'Markdown: o formato ideal para notícias',
    excerpt: 'Aprenda a formatar seus artigos com Markdown — mais rápido que HTML e mais portátil que editores WYSIWYG.',
    cover: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&q=80',
    coverAlt: 'Escrita e formatação',
    category: 'Tutorial',
    tags: ['markdown', 'escrita'],
    author: 'MarcosDias',
    date: '2025-06-06',
    featured: false,
    content: `## Markdown básico\n\n\`\`\`\n# Título grande\n## Subtítulo\n**negrito** e *itálico*\n- item de lista\n[link](https://exemplo.com)\n\`\`\`\n\nO editor do Decap CMS tem botões visuais para tudo isso — mas saber o Markdown bruto ajuda a escrever mais rápido.`
  }
];

const DEMO_SETTINGS = {
  site_name: 'Blog de Notícias',
  site_desc: 'As últimas notícias',
  primary_color: '#e63946',
  logo: '',
  favicon: '',
  social: {}
};

const DEMO_MENU = {
  items: [
    { label: 'Home',       url: '#/',                      new_tab: false },
    { label: 'Tecnologia', url: '#/categoria/Tecnologia',  new_tab: false },
    { label: 'Design',     url: '#/categoria/Design',      new_tab: false },
    { label: 'Tutorial',   url: '#/categoria/Tutorial',    new_tab: false },
    { label: 'Geral',      url: '#/categoria/Geral',       new_tab: false }
  ]
};

// ─── Helpers ─────────────────────────────────────────────

async function fetchJSON(path) {
  try {
    const res = await fetch(`${RAW_BASE}/${path}`, { cache: 'no-cache' });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

async function listFiles(folder) {
  try {
    const res = await fetch(`${API_BASE}/${folder}?ref=${GITHUB_BRANCH}`);
    if (!res.ok) return [];
    return await res.json();
  } catch { return []; }
}

async function fetchText(path) {
  try {
    const res = await fetch(`${RAW_BASE}/${path}`, { cache: 'no-cache' });
    if (!res.ok) return null;
    return await res.text();
  } catch { return null; }
}

function parseFrontmatter(raw) {
  if (!raw) return { meta: {}, content: '' };
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!match) return { meta: {}, content: raw };
  try {
    return { meta: jsyaml.load(match[1]) || {}, content: match[2] };
  } catch { return { meta: {}, content: match[2] }; }
}

function formatDate(d) {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch { return d; }
}

function slugFromFilename(f) {
  return f.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
}

// ─── Estado ──────────────────────────────────────────────
let allPosts     = [];
let siteSettings = {};

// ─── Roteamento ──────────────────────────────────────────
function getRoute() {
  const h = window.location.hash;
  if (h.startsWith('#/post/'))       return { type: 'post',     slug: h.slice(7) };
  if (h.startsWith('#/categoria/'))  return { type: 'category', cat: decodeURIComponent(h.slice(12)) };
  return { type: 'home' };
}

// ─── Inicialização ───────────────────────────────────────
document.getElementById('year').textContent = new Date().getFullYear();

const navToggle = document.getElementById('nav-toggle');
const mainNav   = document.getElementById('main-nav');
navToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});
window.addEventListener('hashchange', render);

(async () => {
  let settings, menuData, posts;

  if (IS_LOCAL) {
    // ── Modo local: usa dados de demonstração ─────────────
    settings = DEMO_SETTINGS;
    menuData = DEMO_MENU;
    posts    = DEMO_POSTS;
  } else {
    // ── Modo GitHub Pages: carrega do repositório ─────────
    [settings, menuData] = await Promise.all([
      fetchJSON('_data/settings.json'),
      fetchJSON('_data/menu.json')
    ]);

    const files  = await listFiles('_posts');
    const mdFiles = Array.isArray(files) ? files.filter(f => f.name?.endsWith('.md')) : [];

    posts = await Promise.all(mdFiles.map(async (f) => {
      const raw = await fetchText(`_posts/${f.name}`);
      const { meta, content } = parseFrontmatter(raw);
      return {
        slug:     slugFromFilename(f.name),
        title:    meta.title       || 'Sem título',
        excerpt:  meta.excerpt     || '',
        cover:    meta.cover_image || '',
        coverAlt: meta.cover_alt   || meta.title || '',
        category: meta.category    || 'Geral',
        tags:     meta.tags        || [],
        author:   meta.author      || 'Redação',
        date:     meta.date        || '',
        featured: meta.featured    || false,
        content
      };
    }));
  }

  siteSettings = settings || {};
  applySettings(siteSettings);
  renderMenu((menuData?.items) || []);

  allPosts = posts.sort((a, b) => new Date(b.date) - new Date(a.date));

  renderTicker();
  render();
})();

// ─── Configurações visuais ───────────────────────────────
function applySettings(s) {
  if (!s) return;
  if (s.site_name) {
    document.getElementById('site-name').textContent   = s.site_name;
    document.getElementById('footer-name').textContent = s.site_name;
    document.title = s.site_name;
  }
  if (s.logo) {
    const wrap = document.getElementById('site-name');
    wrap.innerHTML = `<img src="${s.logo}" alt="${s.site_name || 'Logo'}" class="logo-img" />`;
  }
  if (s.primary_color) {
    document.documentElement.style.setProperty('--color-accent', s.primary_color);
  }
  if (s.social) renderSocial(s.social);
}

// ─── Menu ────────────────────────────────────────────────
function renderMenu(items) {
  const ul = document.getElementById('menu-list');
  const fn = document.getElementById('footer-nav');
  ul.innerHTML = fn.innerHTML = '';

  items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'menu-item';
    const a = document.createElement('a');
    a.href = item.url || '#';
    a.textContent = item.label;
    if (item.new_tab) { a.target = '_blank'; a.rel = 'noopener'; }

    if (item.children?.length) {
      li.classList.add('has-dropdown');
      const btn = document.createElement('button');
      btn.className = 'dropdown-toggle';
      btn.textContent = '▾';
      btn.setAttribute('aria-haspopup', 'true');
      btn.setAttribute('aria-expanded', 'false');
      const sub = document.createElement('ul');
      sub.className = 'dropdown-menu';
      item.children.forEach(c => {
        const sli = document.createElement('li');
        const sa  = document.createElement('a');
        sa.href = c.url; sa.textContent = c.label;
        sli.appendChild(sa); sub.appendChild(sli);
      });
      btn.addEventListener('click', () => {
        const open = sub.classList.toggle('open');
        btn.setAttribute('aria-expanded', open);
      });
      li.append(a, btn, sub);
    } else {
      li.appendChild(a);
    }
    ul.appendChild(li);

    const fa = document.createElement('a');
    fa.href = item.url || '#';
    fa.textContent = item.label;
    fn.appendChild(fa);
  });
}

// ─── Ticker ──────────────────────────────────────────────
function renderTicker() {
  const t = document.getElementById('breaking-ticker');
  if (!allPosts.length) return;
  t.innerHTML = allPosts.slice(0, 6).map(p =>
    `<a href="#/post/${p.slug}">${p.title}</a>`
  ).join('<span class="sep">•</span>');
}

// ─── Redes sociais ───────────────────────────────────────
const SOCIAL = {
  twitter:   { label: 'Twitter/X',  icon: '𝕏',  base: 'https://x.com/' },
  instagram: { label: 'Instagram',  icon: '📸', base: 'https://instagram.com/' },
  facebook:  { label: 'Facebook',   icon: '🔵', base: 'https://facebook.com/' },
  youtube:   { label: 'YouTube',    icon: '▶️', base: 'https://youtube.com/@' }
};
function renderSocial(social) {
  const w = document.getElementById('footer-social');
  w.innerHTML = '';
  Object.entries(social).forEach(([k, v]) => {
    if (!v || !SOCIAL[k]) return;
    const a = document.createElement('a');
    a.href = v.startsWith('http') ? v : `${SOCIAL[k].base}${v}`;
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.title = SOCIAL[k].label; a.className = 'social-link';
    a.textContent = SOCIAL[k].icon;
    w.appendChild(a);
  });
}

// ─── Roteador ────────────────────────────────────────────
function render() {
  const route  = getRoute();
  const hero   = document.getElementById('hero-section');
  const grid   = document.getElementById('posts-grid');
  const detail = document.getElementById('post-detail');
  const secWrap = document.getElementById('section-title-wrap');

  mainNav.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (route.type === 'post') {
    hero.classList.add('hidden');
    grid.classList.add('hidden');
    secWrap.classList.add('hidden');
    detail.classList.remove('hidden');
    renderPostDetail(route.slug);
    return;
  }

  detail.classList.add('hidden');
  grid.classList.remove('hidden');
  secWrap.classList.remove('hidden');

  let posts = allPosts;
  if (route.type === 'category') {
    posts = allPosts.filter(p => p.category.toLowerCase() === route.cat.toLowerCase());
    secWrap.querySelector('h2').textContent = route.cat;
  } else {
    secWrap.querySelector('h2').textContent = 'Últimas Notícias';
  }

  renderHero(posts);
  renderGrid(posts);
}

// ─── Hero ────────────────────────────────────────────────
function renderHero(posts) {
  const hero = document.getElementById('hero-section');
  const feat = posts.find(p => p.featured) || posts[0];
  if (!feat) { hero.classList.add('hidden'); return; }
  hero.classList.remove('hidden');
  hero.innerHTML = `
    <a href="#/post/${feat.slug}" class="hero-link">
      <div class="hero-img-wrap${feat.cover ? '' : ' hero-no-img'}">
        ${feat.cover ? `<img src="${feat.cover}" alt="${feat.coverAlt}" class="hero-img" loading="lazy" />` : ''}
      </div>
      <div class="hero-content">
        <span class="category-badge">${feat.category}</span>
        <h1 class="hero-title">${feat.title}</h1>
        ${feat.excerpt ? `<p class="hero-excerpt">${feat.excerpt}</p>` : ''}
        <div class="post-meta">
          <span>✍ ${feat.author}</span>
          <span>📅 ${formatDate(feat.date)}</span>
        </div>
      </div>
    </a>`;
}

// ─── Grid ────────────────────────────────────────────────
function renderGrid(posts) {
  const grid = document.getElementById('posts-grid');
  if (!posts.length) {
    grid.innerHTML = '<p class="empty-state">Nenhum post encontrado.</p>';
    return;
  }
  const list = posts.length > 1 ? posts.slice(1) : posts;
  grid.innerHTML = list.map(p => `
    <article class="post-card">
      <a href="#/post/${p.slug}" class="card-link">
        <div class="card-img-wrap${p.cover ? '' : ' card-no-img'}">
          ${p.cover ? `<img src="${p.cover}" alt="${p.coverAlt}" class="card-img" loading="lazy" />` : ''}
        </div>
        <div class="card-body">
          <span class="category-badge cat-sm">${p.category}</span>
          <h2 class="card-title">${p.title}</h2>
          ${p.excerpt ? `<p class="card-excerpt">${p.excerpt}</p>` : ''}
          <div class="post-meta">
            <span>✍ ${p.author}</span>
            <span>📅 ${formatDate(p.date)}</span>
          </div>
        </div>
      </a>
    </article>`).join('');
}

// ─── Detalhe do post ─────────────────────────────────────
function renderPostDetail(slug) {
  const detail = document.getElementById('post-detail');
  const post   = allPosts.find(p => p.slug === slug);
  if (!post) {
    detail.innerHTML = `<div class="not-found"><h2>Post não encontrado</h2><a href="#/" class="btn-back">← Voltar</a></div>`;
    return;
  }
  document.title = `${post.title} — ${siteSettings.site_name || 'Blog'}`;
  detail.innerHTML = `
    <a href="#/" class="btn-back">← Voltar</a>
    <header class="post-header">
      <span class="category-badge">${post.category}</span>
      <h1 class="post-title">${post.title}</h1>
      <div class="post-meta">
        <span>✍ ${post.author}</span>
        <span>📅 ${formatDate(post.date)}</span>
        ${post.tags.length ? `<span>🏷 ${post.tags.join(', ')}</span>` : ''}
      </div>
    </header>
    ${post.cover ? `<img src="${post.cover}" alt="${post.coverAlt}" class="post-cover" />` : ''}
    <div class="post-content prose">${marked.parse(post.content || '')}</div>
    <footer class="post-footer"><a href="#/" class="btn-back">← Voltar para a home</a></footer>`;
}
