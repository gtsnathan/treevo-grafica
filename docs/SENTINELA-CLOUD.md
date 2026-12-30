# Sentinela Cloud — Treevo Gráfica

Rota privada: https://graficatreevo.com.br/sentinela-cloud/

A implementação utiliza o Worker existente. Nenhum link é adicionado ao menu público.
O painel e as APIs de leitura exigem as credenciais do admin existente (ADMIN_USUARIO e ADMIN_SENHA).
O endereço não é uma medida de segurança; a proteção é verificada no servidor e as respostas não são cacheadas.
A chave de cada ESP32 é independente; o servidor armazena somente seu hash. Não se envia senha do Wi-Fi, IP ou MAC.

## Ativar no Cloudflare

1. No Cloudflare, abra Storage & databases → D1 → Create database, nome `sentinela-cloud`.
2. Abra Workers & Pages → treevo-grafica → Bindings → Add → D1 database.
3. Use a variável `SENTINELA_DB` e selecione o banco criado. Salve e faça deploy.
4. Depois de confirmar o UUID do banco, adicione ao objeto raiz de `wrangler.jsonc`, para que futuros deploys do GitHub preservem a ligação:
   `"d1_databases": [{"binding":"SENTINELA_DB","database_name":"sentinela-cloud","database_id":"UUID-REAL-DO-BANCO"}]`
   Não use o UUID de exemplo. O código atual não precisa dessa ligação para o restante do site funcionar.
5. Abra a rota acima e entre com as credenciais do admin. Clique **Inicializar banco** uma vez.
6. Cadastre uma estação (ex.: Sítio). Copie a chave — ela só aparece uma vez. Se a perder, desative a antiga e cadastre outra estação.

## ESP32 (manter o firmware V5.1)

Copie `src/sentinela-esp32.h` para o diretório do sketch Arduino existente. Não substitua o projeto inteiro.
Antes do include, defina a chave de 64 caracteres e o certificado CA raiz PEM que valida o certificado HTTPS do domínio.
Verifique a cadeia atual do domínio por um método confiável (por exemplo, visualizar a cadeia de certificado no navegador e obter a raiz do repositório oficial da autoridade certificadora). Se o domínio mudar de CA, atualize a raiz. Não desligue a validação TLS.

```cpp
#define SENTINELA_TOKEN "COLE_A_CHAVE_DA_ESTACAO"
static const char CLOUD_CA[] = R"PEM(-----BEGIN CERTIFICATE-----
COLE_AQUI_O_CERTIFICADO_RAIZ_PEM_VALIDADO
-----END CERTIFICATE-----
)PEM";
#define SENTINELA_ROOT_CA CLOUD_CA
#include "sentinela-esp32.h"
```

> O PEM acima é um exemplo de posição, não um certificado válido.

No `setup()` após iniciar o Wi-Fi e Serial:

```cpp
SentinelaCloud::begin();
```

No `loop()`, depois de atualizar as variáveis do firmware, use a estrutura abaixo. Preserva o painel local, e a tarefa de envio usa uma fila de uma leitura (mais recente) a cada cinco minutos. Para medições não disponíveis, envie NAN em campos float, não zero. Pressão em hPa, umidade em %, RSSI em dBm.

```cpp
SentinelaCloud::Sample s{
  temperature, humidity, pressure, pressureMSL, dewPoint, heatIndex,
  trend3h, trend6h, trend24h, motionScore, (float)WiFi.RSSI(),
  (uint32_t)motionEvents, motionDetected
};
SentinelaCloud::tick(s);
```

Adapte os nomes caso seu sketch tenha variáveis diferentes. Use NAN para tendências até haver histórico suficiente. O código complementar não foi compilado no hardware; o firmware local continua sendo a fonte das leituras.
No monitor serial, `[Cloud] HTTP 202` indica recebimento. `401` significa chave inválida, `503` banco indisponível, valor negativo indica erro de conexão/TLS. Não use setInsecure.

## Operação e limitações

- Um registro por minuto por dispositivo no servidor (o firmware envia a cada 5 minutos).
- Por padrão o painel seleciona 24h; 7 e 30 dias usam médias por intervalos de 15 e 60 minutos, respectivamente. Exportação CSV corresponde ao histórico agregado exibido.
- O horário é o de recebimento no servidor. Não há fila persistente de leituras offline; a última leitura é mantida em memória para tentar novamente.
- Tendência em 3h abaixo de -2 hPa ou acima de +2 hPa é uma indicação qualitativa, não probabilidade calibrada de chuva. Movimento por Wi-Fi é estimativo; não conta pessoas nem garante entrada/saída.
- Nenhuma credencial deve ser colocada em arquivos do GitHub. A autenticação usa HTTPS e o usuário/senha existentes do administrador; use senha forte e abra somente em uma sessão confiável. Para encerrar a autenticação Basic, feche a sessão privada do navegador. Recomenda-se limitação de tentativas na Cloudflare.
- D1 preserva as leituras, inclusive após reiniciar o ESP32. Limites e custos dependem do plano e volume; acompanhe o uso.


## Aprendizado local de chuva

O painel privado inclui **Aprendizado de chuva**. Use “Começou a chover” e “Parou de chover” com o horário observado; o campo vazio usa a hora atual. Também confirme períodos secos apenas quando todo o intervalo tiver sido realmente sem chuva. Um período não observado nunca é tratado como seco. Registros incorretos podem ser excluídos deliberadamente pelo painel; o modelo é invalidado e deve ser treinado novamente.

O modelo probabilístico por classes (Naive Bayes suavizado) usa dados da própria estação, agregados em blocos de 30 minutos, pressão e variações de 30 min/1 h/3 h, temperatura, ponto de orvalho e umidade. Treina com os últimos 30 dias, com âncoras horárias, mantendo os horizontes de 30/60/120/180 minutos separados. Requer 30 exemplos classificados, pelo menos 8 positivos e 8 negativos e pelo menos dois dias distintos de cada classe por horizonte. Quando há dados suficientes, testa separadamente os exemplos cronologicamente mais recentes, sem usar o futuro no treinamento de teste. Os valores são estimativas experimentais não calibradas, não alertas oficiais.

As previsões são gravadas com horário de emissão e versão do modelo, sem reescrever previsões passadas. A taxa de acertos usa somente previsões encerradas com chuva ou período seco confirmado; a pontuação Brier mede erro dos percentuais. Casos pendentes ou sem confirmação são exibidos à parte. O Cron Trigger do Worker tenta treinar uma vez por dia UTC e emitir previsões a cada 30 minutos (até 10 estações ativas). O botão de treino manual permite antecipar um novo treinamento, com intervalo mínimo de cinco minutos. O banco cria três tabelas independentes para observações, modelos e previsões, sem alterar o histórico de sensores. Não é necessário regravar o ESP32. Medições reais de vento e chuva no sítio ainda dependem de sensores locais.


## Open-Meteo (única fonte externa)

No painel privado, abra **Open-Meteo → Configurar município**. Pesquise por nome (Brasil ou todos os países), confira município, estado e país, selecione e salve. O local inicial é o ponto aproximado de Lomba Grande, Novo Hamburgo; o botão de restauração volta a esse ponto. A seleção é compartilhada por todos os navegadores do painel e gravada na tabela privada `sentinela_weather_location`, criada automaticamente sem apagar leituras. A geocodificação e a previsão usam exclusivamente a Open-Meteo; as antigas integrações com estações externas foram removidas.

O Worker consulta a Open-Meteo a cada cinco minutos por Cron Trigger, mesmo com o painel fechado; a página consulta também a cada cinco minutos e permite atualização manual, limitada a uma consulta por minuto. O último resultado e o horário de sucesso são mantidos no banco D1, com diagnóstico em caso de falha. Se o Worker não obtiver dados, o navegador tenta diretamente a mesma fonte. Hora e previsão acompanham o fuso do local selecionado. O ESP32 continua transmitindo independentemente. As estimativas não são registradas como medições do ESP32 e não treinam o modelo de chuva local. A pressão MSL é comparada somente com a pressão do sensor corrigida pela altitude. Os dados são estimativas regionais, não observações no sítio. Uso pessoal não comercial, com atribuição a Open-Meteo.

Teste local (Node 22.13+): `node test/openmeteo.test.mjs`.


## Comparação direta com a estação ativa

Estações desativadas ficam fora da listagem e do seletor normal. Se houver apenas uma ativa, é selecionada automaticamente; se houver várias, a estação com transmissão mais recente é a seleção inicial. A desativação não apaga dados nem chaves revogadas. A rota administrativa de listagem aceita `includeDisabled=1` para inventário histórico.

O painel compara apenas as leituras mais recentes de temperatura, umidade e pressão, com horários e diferenças. O histórico gráfico é exclusivamente do ESP32, com um gráfico por vez (pressão, temperatura, umidade ou movimento), períodos de 1, 3, 6, 12 e 24 horas e 7 ou 30 dias, mínima, média, máxima e variação do período. Dados faltantes nunca são inventados. Pressão local é comparada à pressão de superfície, com diferença bruta sujeita à altitude; informe a altitude real do sensor para comparar pressão ao nível do mar. Vento, direção e rajadas vêm da Open-Meteo; sem anemômetro, nenhuma leitura local de vento é exibida. O histórico original e o aprendizado de chuva continuam independentes.

Teste da interface (DOM/canvas simulados): `node test/sentinela-compare-ui.test.mjs`.



## Sentinela Network

A nova aba privada **Rede** (`/sentinela-cloud/#network`) usa exclusivamente as transmissões já recebidas do ESP32. Exibe a última transmissão (horário de Brasília), o sinal Wi-Fi informado no payload, a média do sinal, a quantidade de registros e os intervalos entre transmissões de pelo menos dez minutos, com filtro de 24 horas ou 7 dias. O registro imediatamente anterior ao período é usado para identificar recuperações dentro da janela. O estado corrente é atualizado pelo mesmo endpoint de leitura ao vivo. O histórico de comunicação é consultado quando a área está visível, com atualização manual. Não modifica nem apaga dados meteorológicos.

A rota privada `GET /api/network?device=<id>&hours=24|168` exige a autenticação administrativa existente e uma estação ativa; nenhuma informação de rede é incluída no widget público. Os intervalos representam ausência de transmissões gravadas, não uma medição de falta de energia, perda de pacotes ou indisponibilidade do computador. Teste: `node test/sentinela-network.test.mjs`.


## Ligar e acessar o PC (Wake-on-LAN)

A aba **Rede** tem **Ligar PC** e **Acessar PC**. O painel grava o pedido, o ESP32 consulta `POST /api/wake` com a chave da estação a cada 30 segundos e envia o pacote mágico na rede local. O pedido vence em 5 minutos. O PC precisa estar na mesma rede do ESP32.

No sketch, antes do `#include "sentinela-esp32.h"` (não publique esses valores no GitHub):

```cpp
#define SENTINELA_PC_MAC "AA:BB:CC:DD:EE:FF"  // placa de rede com cabo
#define SENTINELA_PC_IP  "192.168.1.10"       // opcional: mostra se o PC respondeu
```

O MAC e o IP ficam somente no ESP32. "Ligado" significa que a porta 21118 (RustDesk, acesso direto por IP) respondeu; "Sem resposta" pode ser PC desligado, dormindo, com outro IP ou com a porta bloqueada. Reserve o IP do PC no roteador.

No PC, `tools/instalar-acesso-remoto.bat` instala o RustDesk como serviço, pede a senha, ativa o acesso direto e o Wake-on-LAN da placa Ethernet, desliga a Inicialização Rápida e mostra MAC, IP e ID. A BIOS (Wake on LAN / Power On by PCI-E) precisa ser ativada à mão. No celular, instale o RustDesk e informe o ID em **Configurar acesso**.

Teste: `node test/sentinela-wake.test.mjs`.
