# Treevo Gráfica — site

Site da Treevo Gráfica: serviços, trabalhos, dúvidas e orçamento pelo WhatsApp.
É um site estático (HTML, CSS e JavaScript), pronto para o **GitHub Pages**.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O site |
| `dados.json` | Contatos, redes sociais, serviços e fotos. **É aqui que você atualiza o site** |
| `admin.html` | Página de ajuda para editar o `dados.json` por formulário |
| `cobranca.html` | Gera links de pagamento do Mercado Pago (protegida por senha) |
| `temas.js` | Temas das datas comemorativas, que trocam sozinhos |
| `img/` | Logo e foto do caderno |
| `fotos/` | Fotos dos trabalhos |
| `src/worker.js`, `src/email-ia.js`, `src/mercadopago.js` e `wrangler.jsonc` | Senha da área do admin e envio de pedidos por e-mail no Cloudflare |
| `.assetsignore` | Impede que o código e o guia fiquem públicos no site |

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

## Proteger a área do admin com senha (Cloudflare Workers)

A página `admin.html` só abre com usuário e senha. Quem cuida disso é o arquivo `src/worker.js`, com a configuração no `wrangler.jsonc`. O resto do site continua aberto para todo mundo.

**Configurar a senha (uma vez só):**

1. No painel do Cloudflare, abra **Workers & Pages → treevo-grafica → Settings → Variables and Secrets**.
2. Toque em **Add**, escolha o tipo **Secret** e crie:
   - `ADMIN_USUARIO`: o seu usuário, por exemplo `nathan`;
   - `ADMIN_SENHA`: uma senha forte, com 12 caracteres ou mais.
3. Salve e faça um novo deploy (ou envie qualquer mudança para o GitHub).

Ao abrir `/admin.html`, o navegador pede usuário e senha. Enquanto os secrets não existirem, a página fica **sempre bloqueada**.

A senha não fica no código nem no GitHub, só no Cloudflare.

## Receber pedidos por e-mail (para quem não tem WhatsApp)

Na ficha de orçamento, o cliente pode escolher **"Não tenho WhatsApp, quero por e-mail"**. O pedido chega no seu e-mail, com a arte anexada se ele mandar, e é só tocar em **Responder** para falar com o cliente. O cliente **nunca precisa abrir o e-mail dele**.

**Como o site envia:**

1. **E-mail do próprio Cloudflare** (principal, grátis e sem chave). Ativa sozinho quando existe o secret `ENCAMINHAR_PARA`, com o seu e-mail pessoal **verificado** em *Email Routing → Destination addresses*.
2. **FormSubmit**, se o primeiro falhar. Ele manda para o `emailPedidos` do `dados.json` e precisa ser ativado uma vez, tocando em **Activate Form** no e-mail que ele envia.
3. **Resend**, opcional: só se você criar `RESEND_API_KEY` e `EMAIL_DESTINO`.

**Confirmação para o cliente:** o site sempre mostra a confirmação na tela, com a previsão. A confirmação **por e-mail** precisa do plano pago do Workers (US$ 5/mês), porque no plano grátis o Cloudflare só envia para endereços verificados. Com o plano pago ela passa a sair sozinha, sem mudar nada. Pelo FormSubmit ela também sai.

## Atendimento automático (arte + prazo)

A ficha de orçamento pergunta **"Você já tem a arte?"** e mostra a **previsão de produção de 10 dias úteis**, com a data estimada. O cálculo pula sábados, domingos, feriados nacionais, o 20 de Setembro e os feriados de Novo Hamburgo (5 de abril, Sexta-feira Santa, Ascensão e Corpus Christi). Para mudar o prazo, troque `PRAZO_DIAS = 10` no `index.html` e no `src/worker.js`.

- **WhatsApp:** a mensagem já vai com a resposta sobre a arte e com a previsão. Se o cliente tem a arte, o site lembra de anexar o arquivo na conversa.
- **E-mail:** o cliente pode anexar a arte (até 10 MB), que chega junto no seu e-mail. Ele também recebe na hora uma **resposta automática** que confirma o pedido, pede o arquivo da arte (ou referências, se ainda não tiver) e informa a previsão.

A resposta automática sai pelo FormSubmit. Pelo Worker (Resend), ela só funciona depois de verificar o domínio e criar o secret `EMAIL_REMETENTE`.

## Resposta automática com IA nos e-mails (pedidos@)

Quando um cliente manda e-mail para **pedidos@graficatreevo.com.br**, o Worker:

1. encaminha uma cópia para a sua caixa pessoal (`ENCAMINHAR_PARA`);
2. lê o e-mail com a IA da Cloudflare (Workers AI, modelo Llama 3.3) e responde o cliente na mesma conversa:
   - **se veio arquivo de arte** (PDF, PNG, JPG, CDR, AI e outros), confirma que recebeu;
   - **se não veio**, pergunta se ele já tem a arte e pede para responder com o arquivo em anexo. Se ele não tiver, avisa que a equipe cria a arte;
   - **sempre** informa a previsão de 10 dias úteis, com a data.

A IA nunca fala de preço. Se a resposta dela sair fora das regras, vai um texto padrão no lugar. Respostas automáticas, newsletters, e-mails "no-reply" e os avisos do FormSubmit não recebem resposta, para não criar loop.

**Ativar (uma vez só):**

1. No Cloudflare, abra **graficatreevo.com.br → Email → Email Routing → Destination addresses** e confira se o seu e-mail pessoal está **verificado**.
2. Em **Workers & Pages → treevo-grafica → Settings → Variables and Secrets**, crie o secret `ENCAMINHAR_PARA` com esse e-mail pessoal.
3. Em **Email Routing → Routing rules**, edite a regra do `pedidos@` e troque a ação para **Send to a Worker → treevo-grafica**.
4. Mande um e-mail de teste de outro endereço (um Gmail, por exemplo) para o pedidos@.

**Pausar a IA:** crie a variável `RESPOSTA_IA` com o valor `desligada`. Os e-mails continuam sendo encaminhados para você.

O cliente só recebe resposta se o e-mail dele passar na checagem de autenticidade (DMARC). Gmail, Outlook e Yahoo passam. Alguns provedores pequenos não passam, e aí o e-mail só é encaminhado para você.

## Cobrar pelo Mercado Pago (cobranca.html)

Quando o cliente fecha o pedido, pelo WhatsApp ou por e-mail, abra **/cobranca.html**. Ela usa a mesma senha do admin, e também tem um botão **Gerar cobrança** no admin.

1. Preencha o nome do cliente, o WhatsApp dele, o que foi pedido e o valor.
2. Toque em **Gerar link do Mercado Pago**.
3. Toque em **Enviar no WhatsApp do cliente**: a mensagem já vai pronta, com o link, o valor, a validade e a previsão de 10 dias úteis. Você também pode copiar a mensagem para mandar por e-mail.

O link aceita Pix, cartão e boleto. Quando o cliente paga, você recebe um e-mail **"Pagamento aprovado"** com o pedido, o valor e a forma de pagamento. O aviso vai para o `ENCAMINHAR_PARA`.

**Configurar (uma vez só):**

1. Entre em **mercadopago.com.br/developers → Suas integrações → Criar aplicação**. Escolha *Pagamentos online* e depois *Checkout Pro*.
2. Em **Credenciais de produção**, copie o **Access Token**, que começa com `APP_USR-`.
3. No Cloudflare, em **Variables and Secrets**, crie o secret `MP_ACCESS_TOKEN` com esse token.

O token fica só no Cloudflare e nunca aparece no site. Para testar sem cobrar de verdade, use o Access Token de **teste** e depois troque pelo de produção.

## Quem pode mudar o site

Mesmo quem passar da senha só consegue **gerar** o arquivo. Para publicar, é preciso ter acesso ao repositório no GitHub. Para manter o controle só com você:

- não adicione colaboradores ao repositório;
- ative a verificação em duas etapas no GitHub e no Cloudflare.

## Temas das datas comemorativas

O `temas.js` muda a abertura do site (título, cores, enfeite no logo e animação) conforme a data, todo ano, sem precisar mexer. Datas móveis, como Carnaval, Páscoa, Dia das Mães e Dia dos Pais, são calculadas sozinhas. Fora dessas épocas, o site fica no visual normal.

- **Ver um tema antes da hora:** abra o site com `?tema=` e o id, por exemplo `/?tema=natal`. Ids: `ano-novo`, `volta-as-aulas`, `carnaval`, `mulher`, `novo-hamburgo`, `pascoa`, `ascensao`, `corpus-christi`, `maes`, `namorados`, `festa-junina`, `imigracao`, `pais`, `independencia`, `farroupilha`, `criancas`, `professores`, `halloween`, `natal`.
- **Cena animada:** cada tema pode ter `figura` (personagem grande), `modo` (`voa`, `sobe`, `quica`), `passa` (quem atravessa a tela), `chao`, `luz` e `lousa`. As opções estão explicadas em "Cena de cada data", no próprio arquivo. Figuras grandes ficam em `3d/g/`.
- **Mudar frases, cores ou períodos:** edite a lista `TEMAS` no `temas.js`.
- **Desligar:** troque `LIGADO = true` para `false`.

## Ícones disponíveis para os serviços

`caderno`, `agenda`, `cartao`, `panfleto`, `banner`, `adesivo`, `convite`, `etiqueta`, `bloco`, `cardapio`, `ima`, `caneca`, `camiseta`, `estrela` (outro)

## Testar no computador

Abra um terminal na pasta e rode `python3 -m http.server 8000`. Depois acesse `http://localhost:8000`.
Abrir o `index.html` direto com dois cliques não carrega o `dados.json`.
