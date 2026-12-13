## Instalação PWA Android — atualização 13/12/2026

- Manifesto inclui ID estável, prefer_related_applications=false e ícones PNG rasterizados de 192x192 e 512x512, além do SVG.
- Service worker inclui os dois ícones PNG no shell e usa cache v18.
- Botão "Instalar aplicativo" adicionado à tela de login e ao cabeçalho; usa beforeinstallprompt quando o navegador libera o fluxo.
- Se o navegador não disponibilizar o prompt (por exemplo, abertura em navegador interno), o botão orienta a abrir diretamente no Chrome/Samsung Internet e usar o menu "Instalar aplicativo" ou "Adicionar à tela inicial".
- O acesso continua protegido pela autenticação e autorização do Supabase; instalar o app não concede permissão de acesso aos dados.

## Tabela Vendas por cliente responsiva — atualização 12/12/2026

- A tabela de Vendas por cliente na aba Relatórios agora usa 100% da largura disponível, com layout fixo e colunas dimensionadas para celular.
- Removida a largura mínima que obrigava rolagem horizontal.
- Nome do cliente pode quebrar linha; quantidade de sacos fica centralizada; valor total permanece alinhado à direita.
- Nenhuma alteração nas consultas, agrupamentos ou totais do relatório.

## Layout da página de Relatórios — atualização 12/12/2026

- Reformulada a página Relatórios com painel de período, seletor semanal próprio em modal visual da marca, campos de data inicial/final e botão de atualização.
- O seletor semanal deixou de depender do menu nativo do Android; as semanas são exibidas como cartões com estado selecionado.
- Indicadores organizados em cartões de resumo e área separada para vendas Dinho/Junior e total bruto mensal.
- Mantidos IDs dos indicadores e funções de cálculo; seleção de semana atualiza datas e renderiza o relatório.
- O total bruto mensal continua independente do intervalo semanal.

## Layout da página de clientes — atualização 12/12/2026

- Cartões de clientes reorganizados com cabeçalho (nome e status), identificação FILTRADO e dois blocos de preço separados para saco de 5 kg e 10 kg.
- Preço do F 5 kg continua fixo em R$ 5,00; preço do F 10 kg continua vindo de `price_10kg` do cadastro.
- Botão principal "Editar cliente" e ação secundária "Desativar" têm hierarquia visual e áreas de toque maiores.
- Layout responsivo: duas colunas em telas maiores e cartões em uma coluna no celular.
- Mantidos os mesmos IDs, eventos, dados, preços, operações de editar/desativar e opções do seletor de cliente do formulário de venda.

## Resumo do dia no Histórico — atualização 12/12/2026

- Removido o campo "Buscar cliente" da tela principal do Histórico mensal; a lista volta a exibir todos os clientes e vendas do mês.
- Ao abrir um dia, abaixo da tabela de vendas aparecem três cartões: **VALOR BRUTO DO DIA**, **VENDAS DINHO** e **VENDAS JUNIOR**.
- O bruto soma todas as vendas do dia, inclusive dinheiro, PIX, Pagar depois/Fiado e vendas sem vendedor identificado.
- Vendas Dinho e Vendas Junior somam somente registros com `seller='Dinho'` e `seller='Junior'`, respectivamente. Vendas sem vendedor ficam incluídas no bruto, mas não são atribuídas a nenhum dos dois.
- Os cartões usam o valor original da venda (`total_value`), sem somar recebimentos de dívidas novamente.
- O total mensal acumulado continua abaixo da lista de dias, sem alterações.

## Total bruto acumulado no Histórico — atualização 12/12/2026

- A lista de dias no Histórico agora mostra, abaixo dos botões diários, um cartão verde `TOTAL BRUTO DO MÊS`.
- No mês atual, soma todas as vendas ativas de gelo filtrado desde o dia 1 até a data de hoje em `America/Sao_Paulo`; o valor acompanha o avanço dos dias e reinicia automaticamente quando o mês muda.
- Ao consultar um mês anterior em `Outros meses`, mostra o fechamento bruto de todo aquele mês.
- O total é independente da busca por cliente e inclui todas as vendas, sejam Dinheiro, PIX ou Pagar depois/Fiado, com vendedor Dinho, Junior ou sem vendedor identificado.
- Cada venda entra uma única vez pela data da venda (`sold_at`); recebimentos de dívidas não são somados novamente.
- O histórico diário e os registros do Supabase não são alterados.

# Gelo Tutóia Filtrado

PWA independente construído a partir da estrutura visual e do fluxo de trabalho do Gelo Tutóia Meu Controle. Nesta versão, o navegador conecta diretamente ao Supabase; não há servidor intermediário, Railway, proxy de vendas nem chave secreta no cliente.

## Aplicativo

- Nome: Gelo Tutóia Filtrado.
- Identidade visual própria em verde/azul-petróleo.
- Abas: Vendas, Histórico, Clientes e Relatórios.
- Histórico organizado por mês: mês atual por padrão; meses anteriores acessíveis pelo botão **Outros meses**.
- Não contém gelo em escamas, despesas nem ajudantes.
- Vendas F são compartilhadas com Meu Controle porque os dois apps leem/escrevem a mesma tabela Supabase.
- Lançamentos, correções e exclusões lógicas no Filtrado também aparecem no Meu Controle.
- Exclusão de venda usa `status='deleted'` para preservar histórico e registros de quitação de fiado.

## Supabase — fonte única de dados

- Projeto: `eebkuiivyolszarnpjkx` (`gelo-tutoia-controle`), região `sa-east-1`.
- URL: `https://eebkuiivyolszarnpjkx.supabase.co`.
- SDK: `@supabase/supabase-js` v2 via ESM CDN.
- Autenticação: Supabase Auth (e-mail/senha; link por e-mail e redefinição de senha).
- Chave do cliente: publishable key, apropriada para uso no navegador; nunca adicionar service-role ou secret key.
- Tabela de vendas: `public.gelo_control_sales`, sempre filtrada por `product_type='filt'` e `status='active'`.
- Clientes/preços: `public.gelo_filtered_clients`.
- Usuários adicionais autorizados: `public.gelo_filtered_users`.
- Quitações de fiado: `public.gelo_deferred_settlements`.

## Acesso durante a semana de teste

O proprietário entra com a mesma conta Supabase já cadastrada em `public.gelo_owners`. A tela do aplicativo verifica essa autorização.

**Não cadastrar nem convidar a segunda pessoa durante a homologação.** A tabela `gelo_filtered_users` está vazia por decisão do responsável. Primeiro o proprietário vai testar o app por uma semana, apontar problemas e aprovar as correções. Só depois será solicitado o e-mail da segunda pessoa, criada a conta e inserido seu UUID em `gelo_filtered_users`.

Depois de autorizada, a segunda pessoa terá acesso administrativo ao Filtrado, mas as políticas RLS limitam sua leitura/escrita a vendas F, clientes F e quitações de fiado ligadas a vendas F. Não terá acesso a escamas, despesas, ajudantes nem dados exclusivos do Meu Controle.

## Catálogo oficial

A tabela de 39 clientes (19 com F) e preços fica documentada no arquivo:
`../docs/GELO_TUTOIA_CLIENTES_PRECOS_E_APP_FILTRADO.md`

O banco recebeu os 19 clientes iniciais em `gelo_filtered_clients`.
- Filtrado 5 kg: R$ 5,00.
- Filtrado 10 kg: preço individual do cliente.
- O preço pode ser ajustado no lançamento sem reescrever preços históricos.

## Peso do produto

A coluna `package_kg` foi adicionada em `gelo_control_sales`.
- 5 e 10 kg são identificados explicitamente nas vendas novas feitas neste PWA.
- O backfill histórico classificou preços F de R$ 5,00 como 5 kg e valores acima de R$ 5,00 como 10 kg.
- Uma venda histórica com preço R$ 0,00 permaneceu sem peso identificado.
- O app principal original ainda precisa ser atualizado para oferecer a seleção de 5/10 kg e enviar `package_kg` em novos lançamentos de F. Até isso acontecer, vendas filtradas lançadas pelo app original podem aparecer com peso não definido no Filtrado.

### Login e redirecionamento

O login por e-mail/senha não depende de redirecionamento. Para usar link mágico ou redefinição de senha, adicionar no Supabase Dashboard → Authentication → URL Configuration → Redirect URLs:
`https://claudio41cg-max.github.io/gelo-tutoia-controle/filtrado/**`

## Segurança

RLS está habilitada. A conta proprietária é reconhecida por `gelo_owners`. O usuário secundário, quando for criado depois da semana de teste, será reconhecido por `gelo_filtered_users`. O banco restringe o segundo usuário a linhas `product_type='filt'`; a interface não é a única camada de segurança.

## Publicação PWA

O repositório já utiliza a branch `gh-pages` para publicar o Gelo Tutóia Meu Controle. Para preservar o site original, os arquivos do Filtrado foram publicados em uma subpasta independente `filtrado/` nessa mesma branch, sem substituir os arquivos da raiz.

URL do novo aplicativo: `https://claudio41cg-max.github.io/gelo-tutoia-controle/filtrado/`.

Código-fonte e desenvolvimento: pasta `filtrado/` na branch `main` e branch de trabalho `filtrado-app`.

## Correção de pendências e quitação por dia — atualização 08/12/2026

Auditoria do cliente Sr. Gilson entre 01 e 08/12/2026:
- 03/12: existe venda de R$ 13,00 registrada como PIX; não deve aparecer em Pagar depois.
- 05/12: existe venda de R$ 26,00 registrada como `Pagar depois`, com cliente gravado como `Sr Gilson` (sem ponto). Ela possui um registro de quitação em `gelo_deferred_settlements`, lançado pela conta proprietária em 07/12/2026 às 00:43 (horário de Brasília). Por isso, atualmente está marcada como quitada e não aparece nas pendências. A nova versão também reconhece o alias `Sr Gilson` e o pagamento `Pagar depois`; se a quitação de 05/12 tiver sido registrada por engano, reabra essa venda na aba Histórico usando o botão `Reabrir`.
- A aplicação agora reconhece `Fiado`, `Pagar depois`, `PIX pagar depois` e `Dinheiro pagar depois` como pagamentos pendentes.
- A normalização de nomes agrupa `Sr Gilson` e `Sr. Gilson` sob o cadastro oficial `Sr. Gilson`, sem editar o texto das vendas históricas.

Quitação:
- Dentro do cliente, cada data pendente aparece como um grupo com checkbox, vendas, quantidades e total do dia.
- O usuário pode selecionar um ou mais dias e registrar somente essas quitações.
- Continua existindo a opção de quitação integral de todas as vendas pendentes do cliente.
- Cada quitação cria registros em `gelo_deferred_settlements` para os IDs das vendas selecionadas. Nenhuma venda é apagada, reescrita ou removida do histórico; ela apenas deixa a lista de pendências.
- Dias não selecionados continuam em Pagar depois.

## Indicadores interativos do painel — atualização 07/12/2026

O painel inicial mostra seis cartões interativos:
1. **Vendas do dia**: total de todas as vendas filtradas na data selecionada, inclusive formas de pagamento não informadas.
2. **Sacos vendidos**: soma das quantidades de todas as vendas filtradas do dia.
3. **Dinheiro**: somente vendas com `payment='Dinheiro'`.
4. **PIX**: somente vendas com `payment='PIX'`.
5. **Total líquido**: soma de Dinheiro + PIX confirmados; exclui Fiado e pagamentos sem forma informada. Como o app Filtrado não controla despesas, não subtrai despesas.
6. **Fiado**: somente valores ainda não quitados em vendas com `payment='Fiado'`.

Todos os seis cartões abrem um detalhe interativo com a lista de vendas que compõe o valor, horário, cliente, tamanho do saco, quantidade, forma de pagamento e total. O resumo apresenta número de vendas, quantidade de sacos e valor.

No exemplo real consultado para 06/12/2026, havia R$ 85,00 de vendas: R$ 26,00 em Dinheiro, R$ 13,00 em PIX, R$ 26,00 em Fiado e R$ 20,00 com pagamento não informado. Portanto, o Total líquido (Dinheiro + PIX) é R$ 39,00; os R$ 20,00 sem forma informada aparecem em Vendas do dia, mas não são presumidos como recebidos.

## Recebimentos integrais e parciais — atualização 08/12/2026

O schema do Supabase agora possui `public.gelo_debt_receipts`, um livro de recebimentos separado das vendas originais.

- Cada recebimento é registrado por cliente, forma de recebimento (Dinheiro/PIX), data, usuário e grupo de recibo.
- Cada linha aloca parte do recebimento a uma venda específica.
- A função `public.gelo_register_filtered_debt_payment(text,numeric,text[],text)` distribui o valor atomicamente, da venda pendente mais antiga para a mais recente, respeitando os IDs/dias selecionados quando enviados.
- O app oferece: valor parcial, quitar os dias selecionados e quitar todo o saldo.
- Se houver seleção de dias, o valor parcial é alocado apenas entre as vendas desses dias. Sem seleção, é abatido das dívidas mais antigas do cliente.
- O saldo em aberto por venda é `total_value - soma(gelo_debt_receipts.amount)`, exceto vendas já quitadas na tabela legada `gelo_deferred_settlements`, cujo saldo é zero.
- O valor pago deixa de aparecer em Pagar depois, no indicador Fiado/Pagar depois, nos detalhes desse indicador e no total de contas a receber dos relatórios.
- Recebimentos em Dinheiro/PIX entram no caixa do dia do recebimento e no indicador Dinheiro + PIX do período de recebimento.
- A venda original permanece intacta no Histórico, Vendas por cliente e Total vendido. Não apagar uma venda real por causa do pagamento da dívida.
- RLS habilitada; leitura e gravação limitadas a proprietário ou usuário ativo do Filtrado e somente vendas F. A função RPC é SECURITY INVOKER e foi testada com uma transação revertida. Nenhum pagamento de teste ficou gravado.

## Vendedor e fechamento semanal — atualização 08/12/2026

- Coluna `seller` adicionada a `gelo_control_sales`.
- Novos registros sem vendedor enviado recebem `Dinho` pelo trigger; o formulário do Meu Controle e do Filtrado oferece seleção Dinho/Junior.
- Vendas antigas permanecem com `seller=NULL` (sem identificação); não atribuir retroativamente a Dinho ou Junior sem confirmação. O relatório mostra a quantidade e o valor dessas vendas antigas separadamente.
- No Filtrado, o formulário permite escolher o vendedor e a edição de venda permite atribuir vendedor às vendas antigas.
- Relatórios incluem dois cartões interativos: Vendas Dinho e Vendas Junior.
- Fechamento por semana: primeira faixa parcial do mês (do dia 1 até o primeiro domingo), depois segunda-feira a domingo; a última semana termina no último dia do mês. A semana atual é selecionada por padrão.
- Regra de lançamentos enviados ao ChatGPT: quando o responsável disser **MINHAS VENDAS**, atribuir Dinho; as outras vendas informadas no mesmo lote serão atribuídas a Junior, conforme instrução do responsável.

**Homologação pendente:** testar pelo aplicativo publicado a leitura da nova tabela `gelo_debt_receipts`, os pagamentos parcial/integral, o vendedor Junior enviado pelo formulário antigo (que passa pelo serviço de integração existente) e os totais semanais. O banco passou em teste transacional; ainda não foi feito um pagamento real.

## Histórico por dia — atualização 08/12/2026

A aba Histórico agora tem navegação em dois níveis:
1. Abre mostrando somente os dias do mês selecionado que possuem vendas, em ordem crescente (dia 1, dia 2, dia 3...).
2. Cada dia é um botão com quantidade de vendas, sacos e total daquele dia.
3. Ao tocar em um dia, abre somente as vendas daquela data.
4. O botão `Voltar aos dias` retorna à lista diária.
5. A seleção de mês em `Outros meses` continua disponível; ao trocar o mês, a tela volta à lista de dias.
6. A busca por cliente filtra os dias e as vendas do dia selecionado.
7. Os registros permanecem na tabela original do Supabase; não há cópia, movimentação nem exclusão de vendas.

## Histórico organizado por mês

A aba Histórico abre no mês atual (ou permanece no mês escolhido pelo usuário) e mostra somente vendas F daquele mês. O botão **Meses anteriores** revela o seletor de meses disponíveis; ao escolher um mês, a lista muda para aquele período e o seletor volta a ficar recolhido. A busca por cliente funciona dentro do mês selecionado. As vendas continuam armazenadas na tabela única do Supabase; nenhum mês é apagado nem movido para outra tabela.

A consulta do histórico usa paginação de 1.000 registros por vez para não depender do limite padrão de linhas da API e não deixar meses antigos de fora.

### Verificação final desta etapa — 08/12/2026

- Total de vendas no banco: 1.157 (285 filtradas ativas e 872 escamas ativas).
- Clientes filtrados: 19.
- Usuários adicionais do Filtrado: 0; a segunda pessoa continua sem acesso até terminar a semana de teste.
- Recebimentos novos: 0; os testes de RPC foram feitos dentro de transações com ROLLBACK e confirmados sem registros persistidos.
- A função de recebimento parcial foi testada como `authenticated` sob RLS, incluindo alocação FIFO para o cliente e a venda pendente mais antiga; a transação foi revertida.
- O trigger de vendedor foi testado: venda nova sem vendedor recebe Dinho; vendedor explicitamente Junior permanece Junior; teste revertido.
- RLS habilitada em `gelo_debt_receipts`; grants de SELECT/INSERT e EXECUTE da RPC confirmados para authenticated.
- Realtime inclui `gelo_debt_receipts`.
- Checagem de sintaxe JavaScript passou para o PWA publicado e para os formulários do Meu Controle atualizados.
- O Supabase Security Advisor não apontou novo alerta para essas alterações; permanece um aviso anterior de proteção contra senhas vazadas desativada.

**Limites que precisam ser validados no uso real:**
1. A página pública do GitHub Pages não pôde ser aberta pelo verificador web desta sessão; os arquivos estão atualizados na branch `gh-pages`. Abrir no celular e confirmar login e leitura do novo endpoint `gelo_debt_receipts`.
2. O campo seller foi adicionado ao formulário do Meu Controle e ao payload encaminhado pelo serviço de integração existente. Confirmar com a primeira venda marcada como Junior que o serviço externo repassa esse campo; se não repassar, o trigger usa Dinho como padrão.
3. As 1.157 vendas já existentes estavam sem vendedor identificado na criação da coluna. Não foram atribuídas automaticamente; o relatório mostra essas vendas separadamente até que sejam editadas e classificadas.
4. As alterações de schema foram aplicadas via Supabase SQL/execute_sql; não foi criada uma nova entrada na migration history do Supabase nesta sessão. Não reaplicar a SQL manualmente sem comparar o schema atual.

## Teste de uma semana — checklist

1. Entrar com a conta proprietária existente.
2. Conferir os 19 clientes e preços.
3. Conferir as vendas históricas F e os totais.
4. Registrar venda F de 5 kg e confirmar `package_kg=5`.
5. Registrar venda F de 10 kg e confirmar `package_kg=10`.
6. Confirmar que venda lançada no Meu Controle aparece no Filtrado (seu peso depende da atualização do formulário original).
7. Corrigir uma venda de teste e confirmar a atualização nos dois apps.
8. Excluir logicamente uma venda de teste e confirmar que o histórico de banco permanece.
9. Testar quitação e reabertura de Fiado.
10. Conferir relatórios por período e cliente.
11. Testar no celular, fechar e reabrir o PWA, atualizar e verificar persistência da sessão.
12. Anotar problemas durante a semana e corrigir antes de liberar para outra pessoa.

**Estado:** interface já ligada diretamente ao Supabase Auth/Data API e migração de banco aplicada. A homologação real exige primeiro habilitar GitHub Pages e fazer login com a conta proprietária; ainda não foi possível executar testes de leitura/escrita com a sessão pessoal do proprietário a partir desta ferramenta.
