# 📰 Blog de Notícias — GitHub Pages + Decap CMS

Site de notícias estático hospedado no **GitHub Pages** com painel de edição visual via **Decap CMS** e autenticação OAuth pelo GitHub.

---

## 🗂️ Estrutura do Projeto

```
meu-blog/
├── index.html                  ← Frontend do blog (home)
├── admin/
│   ├── index.html              ← Painel Decap CMS
│   └── config.yml              ← Configuração do CMS ⚠️ edite aqui
├── assets/
│   ├── css/style.css           ← Design system completo
│   ├── js/blog.js              ← Motor JS (carrega posts da API GitHub)
│   └── img/
│       └── uploads/            ← Imagens enviadas pelo CMS
├── _posts/                     ← Posts em Markdown (gerenciados pelo CMS)
│   └── 2025-06-01-exemplo.md
├── _data/
│   ├── settings.json           ← Logo, cores, redes sociais
│   └── menu.json               ← Menu de navegação
└── oauth-worker/
    └── worker.js               ← Proxy OAuth para Cloudflare Workers
```

---

## 🚀 Guia de Configuração (Passo a Passo)

### PASSO 1 — Criar o repositório no GitHub

1. Acesse [github.com/new](https://github.com/new)
2. Nome do repositório: `meu-blog` (ou o que preferir)
3. Visibilidade: **Public** (necessário para o GitHub Pages gratuito)
4. Faça upload de todos os arquivos deste projeto

### PASSO 2 — Ativar o GitHub Pages

1. No repositório → **Settings → Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / pasta `/ (root)`
4. Salvar → aguardar 1-2 min → URL: `https://MarcosDias.github.io/meu-blog`

### PASSO 3 — Criar o GitHub OAuth App

1. Acesse: [github.com/settings/developers](https://github.com/settings/developers)
2. Clique em **"New OAuth App"**
3. Preencha:
   - **Application name:** `Decap CMS — Meu Blog`
   - **Homepage URL:** `https://MarcosDias.github.io/meu-blog`
   - **Authorization callback URL:** `https://decap-oauth.SEU-WORKER.workers.dev/callback`
     *(preencha depois de criar o Worker no Passo 4)*
4. Clique em **Register application**
5. Anote o **Client ID** e gere um **Client Secret** — guarde-os com segurança!

### PASSO 4 — Publicar o OAuth Proxy no Cloudflare Workers

> Este passo é necessário porque o GitHub requer um servidor para trocar o código OAuth  
> pelo token de acesso — o GitHub Pages (estático) não pode fazer isso sozinho.

1. Crie uma conta gratuita em [cloudflare.com](https://cloudflare.com)
2. Acesse **Workers & Pages → Create → Worker**
3. Nomeie: `decap-oauth`
4. No editor, cole o conteúdo de `oauth-worker/worker.js`
5. Clique em **Deploy**
6. Vá em **Settings → Variables and Secrets** e adicione:

| Variável               | Valor                                      |
|------------------------|--------------------------------------------|
| `GITHUB_CLIENT_ID`     | Client ID do Passo 3                       |
| `GITHUB_CLIENT_SECRET` | Client Secret do Passo 3 (**tipo Secret**) |
| `ALLOWED_GITHUB_USER`  | `MarcosDias`                               |
| `SITE_ORIGIN`          | `https://MarcosDias.github.io`             |

7. URL do Worker será: `https://decap-oauth.SEU-SUBDOMINIO.workers.dev`
8. Volte ao Passo 3 e atualize a **Authorization callback URL** do OAuth App

### PASSO 5 — Configurar o admin/config.yml

Abra `admin/config.yml` e altere as duas linhas marcadas com ⚠️:

```yaml
backend:
  name: github
  repo: MarcosDias/meu-blog           # ← seu usuario/repositorio
  branch: main
  base_url: https://decap-oauth.SEU-WORKER.workers.dev  # ← URL do Worker
```

Faça o commit da alteração no repositório.

### PASSO 6 — Testar!

1. Acesse `https://MarcosDias.github.io/meu-blog/admin`
2. Clique em **"Login with GitHub"**
3. Autorize o acesso → você será redirecionado para o painel
4. Crie um post, publique e veja aparecer na home em segundos!

---

## ✏️ Usando o Painel CMS

| Seção                    | O que você pode editar                          |
|--------------------------|-------------------------------------------------|
| 📰 Posts / Notícias      | Título, resumo, imagem, categoria, tags, conteúdo Markdown |
| ⚙️ Configurações > Geral | Nome, logo, favicon, cor principal, redes sociais |
| 🗂️ Configurações > Menu  | Links, dropdowns, textos do menu                |

### Fluxo de publicação (editorial_workflow ativo)

1. **Draft** → post salvo como rascunho
2. **In Review** → enviado para revisão (cria uma branch + Pull Request no GitHub)
3. **Ready** → aprovado para publicação
4. **Publish** → PR mergeado na `main`, site atualiza automaticamente

---

## 🎨 Personalização Visual

### Alterar a cor principal
No painel: **Configurações → Geral → Cor Principal**  
Ou edite `_data/settings.json` → campo `primary_color`.

### Alterar o logo
No painel: **Configurações → Geral → Logo**  
Faça upload de um SVG ou PNG (recomendado: 200×60 px, fundo transparente).

### Adicionar categorias ao menu
No painel: **Configurações → Menu**  
URL para categoria: `#/categoria/NomeDaCategoria`

---

## 🔒 Segurança e Restrição de Acesso

O acesso ao painel é controlado em **duas camadas**:

1. **OAuth App GitHub** — somente contas com acesso de **push** ao repositório conseguem se autenticar.
2. **Worker `ALLOWED_GITHUB_USER`** — o proxy verifica o `login` do GitHub e rejeita qualquer usuário diferente de `MarcosDias` com HTTP 403.

Se quiser adicionar mais editores, inclua-os como **Collaborators** no repositório  
e remova (ou expanda) o `ALLOWED_GITHUB_USER` no Worker.

---

## ❓ Problemas Comuns

| Problema | Solução |
|----------|---------|
| Login abre popup e fecha sem logar | Verifique `base_url` no `config.yml` e o `SITE_ORIGIN` no Worker |
| Posts não aparecem na home | Confirme que `GITHUB_USER` e `GITHUB_REPO` em `blog.js` estão corretos |
| "Acesso negado" no login | `ALLOWED_GITHUB_USER` no Worker não bate com seu login exato do GitHub |
| Imagens não carregam | `media_folder` e `public_folder` no `config.yml` devem apontar para `assets/img/uploads` |
| Site não atualiza após publicar | GitHub Pages pode demorar até 2 min; force com Ctrl+Shift+R |

---

## 📚 Links Úteis

- [Documentação Decap CMS](https://decapcms.org/docs/)
- [GitHub Pages Docs](https://docs.github.com/pages)
- [Cloudflare Workers](https://workers.cloudflare.com)
- [Criando OAuth Apps no GitHub](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)
