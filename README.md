# Treevo Gráfica — site

Site da Treevo Gráfica: serviços, trabalhos, dúvidas e orçamento pelo WhatsApp.
É um site estático (HTML, CSS e JavaScript), pronto para o **GitHub Pages**.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O site |
| `dados.json` | Contatos, redes sociais, serviços e fotos. **É aqui que você atualiza o site** |
| `admin.html` | Página de ajuda para editar o `dados.json` por formulário |
| `img/` | Logo e foto do caderno |
| `fotos/` | Fotos dos trabalhos |

## Publicar no GitHub Pages

1. Crie um repositório novo no GitHub (por exemplo `treevo-grafica`).
2. Envie todos os arquivos desta pasta: **Add file → Upload files**, arraste tudo e toque em **Commit changes**.
3. Vá em **Settings → Pages**. Em *Source*, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e salve.
4. Em 1 ou 2 minutos o site fica no ar em `https://SEU-USUARIO.github.io/treevo-grafica/`.

## Atualizar contatos, serviços e fotos

**Jeito fácil:**

1. Abra `https://SEU-USUARIO.github.io/treevo-grafica/admin.html`.
2. Edite o que quiser e toque em **Baixar dados.json**.
3. No GitHub, envie o `dados.json` baixado com **Add file → Upload files** (ele substitui o antigo).

**Fotos:** primeiro envie a foto para a pasta `fotos/`. Use um nome sem espaços nem acentos, como `fotos/cadernos-escola.jpg`. Depois adicione a foto no admin com esse mesmo caminho.

**Direto no GitHub:** abra o `dados.json`, toque no lápis, edite e salve com **Commit changes**.

## Quem pode mudar o site

Só quem tem acesso de escrita ao repositório no GitHub. A página `admin.html` não publica nada sozinha: ela só gera o arquivo. Para manter o controle só com você:

- não adicione colaboradores ao repositório;
- ative a verificação em duas etapas na sua conta do GitHub.

## Ícones disponíveis para os serviços

`caderno`, `agenda`, `cartao`, `panfleto`, `banner`, `adesivo`, `convite`, `etiqueta`, `bloco`, `cardapio`, `ima`, `caneca`, `camiseta`, `estrela` (outro)

## Testar no computador

Abra um terminal na pasta e rode `python3 -m http.server 8000`. Depois acesse `http://localhost:8000`.
Abrir o `index.html` direto com dois cliques não carrega o `dados.json`.
