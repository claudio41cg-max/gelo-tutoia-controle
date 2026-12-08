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
