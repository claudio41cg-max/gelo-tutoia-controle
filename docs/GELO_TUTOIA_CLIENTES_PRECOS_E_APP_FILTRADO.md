# Gelo Tutóia — clientes, preços e arquitetura do aplicativo Filtrado

**Atualizado em 06/12/2026.** Este documento registra as instruções comerciais mais recentes do responsável. Em caso de divergência, prevalece a instrução mais recente dada diretamente pelo responsável. Não alterar preços nem histórico de vendas sem autorização expressa.

## 1. Objetivo dos dois aplicativos

Manter dois aplicativos independentes, com identidades visuais diferentes e acesso separado:

- **Gelo Tutóia Meu Controle**: aplicativo original. Continua sendo o sistema completo, com todos os clientes, gelo em escamas e gelo filtrado, vendas, despesas, ajudantes e demais funções já existentes.
- **Gelo Tutóia Filtrado**: novo aplicativo, em repositório separado, com identidade visual diferente. Mostra somente clientes que compram gelo filtrado e somente vendas de gelo filtrado. Não terá módulo de ajudantes nem seção de gelo em escamas.

Os dois aplicativos usam a mesma fonte de vendas no Supabase. O lançamento de uma venda é feito uma única vez no Meu Controle. A nova aplicação Filtrado consulta automaticamente a mesma venda quando seu tipo for filtrado.

## 2. Separação de acesso — requisito obrigatório

O proprietário mantém acesso completo ao **Gelo Tutóia Meu Controle** e ao **Gelo Tutóia Filtrado**.

Uma segunda pessoa terá login próprio e **acesso administrativo completo somente ao Gelo Tutóia Filtrado**, podendo:

- Consultar todas as vendas de gelo filtrado.
- Lançar novas vendas de filtrado.
- Corrigir/editar vendas de filtrado.
- Excluir/cancelar vendas de filtrado conforme as funções do novo app.
- Cadastrar e atualizar clientes que compram filtrado.
- Consultar e atualizar os preços comerciais do Filtrado.
- Consultar relatórios e histórico do Filtrado.
- Usar todas as demais funções administrativas que existirem no novo app Filtrado.

Essa pessoa **não poderá acessar o Gelo Tutóia Meu Controle**, nem consultar ou alterar vendas de escamas, despesas, ajudantes, configurações ou outros dados exclusivos do aplicativo original.

### Isolamento obrigatório

A separação deve ser aplicada no servidor e no Supabase/RLS, não apenas escondendo menus ou botões na interface. A conta da segunda pessoa deve ter permissão de leitura e escrita somente para o escopo do Filtrado:

- SELECT/INSERT/UPDATE/DELETE permitidos somente para vendas com `product_type = 'filt'`.
- Nenhum acesso a linhas de escamas (`product_type = 'esc'`).
- Nenhuma permissão de acesso ao aplicativo, endpoints, sessões ou dados exclusivos do Meu Controle.
- Não compartilhar a conta do proprietário, tokens do Meu Controle, `service_role` ou segredos do backend.

Criar autenticação própria para o Filtrado e autorização específica no servidor. Não conceder à segunda pessoa uma chave ou credencial que permita acesso geral à tabela de vendas. Se forem necessárias views, RPCs ou endpoints de escrita, todos devem validar a identidade autenticada e restringir as operações ao produto filtrado.

### Efeito das alterações compartilhadas

As vendas de filtrado são registros compartilhados no mesmo banco. Portanto, quando a segunda pessoa lançar, corrigir ou excluir uma venda no Filtrado, essa alteração será refletida também na visualização do Meu Controle, pois se trata do mesmo registro. Isso é intencional para evitar divergência entre os aplicativos. As vendas de escamas permanecem fora do alcance dessa pessoa e não podem ser alteradas por ela.


## 3. Fonte única de vendas

- Supabase: projeto **gelo-tutoia-controle**, referência **eebkuiivyolszarnpjkx**, região São Paulo (`sa-east-1`), conforme documentação operacional anterior.
- Tabela de vendas documentada: `public.gelo_control_sales`.
- Tipo de produto: `product_type = 'filt'` para filtrado; `product_type = 'esc'` para escamas.
- Vendas, histórico e quitações permanecem no Supabase. O GitHub guarda código, especificações, regras comerciais e instruções de continuidade; **não é banco de vendas**.
- Não duplicar vendas entre aplicativos. Uma única venda registrada no Meu Controle deve aparecer no Filtrado somente se `product_type = 'filt'`.
- Não apagar nem reescrever vendas antigas ao criar o novo aplicativo.

**Estado de integração:** a documentação anterior registra uma API intermediária no aplicativo original (`/api/controle/*` → `/api/control-bridge/*`). A nova aplicação precisa de integração de leitura dedicada e restrita. Confirmar acesso e estado atual do projeto Supabase antes de executar migrações. Nunca presumir que o backend ou as credenciais estão configurados apenas porque o código contém o proxy.

## 4. Legenda comercial

- **F** = gelo filtrado.
- **E** = gelo em escamas.
- **F 5 kg** = preço de R$ 5,00 por saco, como regra geral informada pelo responsável.
- **F 10 kg** = preço indicado individualmente para cada cliente na tabela abaixo.
- **E** = preço indicado individualmente para cada cliente na tabela abaixo.
- Valores são preços por saco, em reais.
- Quando o responsável informar novos clientes ou alterações de preço, atualizar este documento e a configuração/tabela de preços dos aplicativos, sem alterar retroativamente vendas já registradas.
- Quando um cliente comprar ambos os tipos, o Meu Controle registra cada tipo separadamente; o Filtrado recebe apenas a linha F.

## 5. Tabela oficial de clientes e preços

| Cliente | Escamas E | Filtrado F 10 kg | Filtrado F 5 kg |
|---|---:|---:|---:|
| Seu Pedro | R$ 7,00 | R$ 10,00 | R$ 5,00 |
| Henrique | R$ 7,00 | R$ 10,00 | R$ 5,00 |
| Marcelo | — | R$ 13,00 | R$ 5,00 |
| Padaria BMG | R$ 8,00 | — | — |
| Alex Perninha | R$ 7,00 | — | — |
| Pará | R$ 6,00 | — | — |
| Tiago | R$ 6,00 | — | — |
| Sub Zero | R$ 7,00 | R$ 9,00 | R$ 5,00 |
| Capoeira | R$ 8,00 | — | — |
| Alex Baiano | R$ 7,00 | R$ 10,00 | R$ 5,00 |
| Filomena | R$ 7,00 | R$ 9,00 | R$ 5,00 |
| Caldo da Praça | R$ 8,00 | R$ 13,00 | R$ 5,00 |
| Caldo The Best | R$ 8,00 | R$ 13,00 | R$ 5,00 |
| Marcelo Cosmos | — | R$ 13,00 | R$ 5,00 |
| Alex Laranja | R$ 7,00 | — | — |
| Churrasco Cosmos | R$ 10,00 | — | — |
| Seu Luiz | R$ 7,00 | — | — |
| Padaria Paciência | R$ 7,00 | — | — |
| Salão Piscina | R$ 7,00 | R$ 10,00 | R$ 5,00 |
| Lilian | R$ 7,00 | — | — |
| Churrasco Lilian | R$ 7,00 | — | — |
| Café | — | R$ 12,00 | R$ 5,00 |
| Peixaria Pará | R$ 6,00 | — | — |
| Chatuba | R$ 8,00 | — | — |
| Tia | — | R$ 13,00 | R$ 5,00 |
| Churrasco Tia | R$ 7,00 | — | — |
| Sr. Gilson | — | R$ 13,00 | R$ 5,00 |
| Custódio | R$ 7,00 | — | — |
| Ivan | R$ 7,00 | — | — |
| Russo | R$ 7,00 | R$ 10,00 | R$ 5,00 |
| Angélica | — | R$ 13,00 | R$ 5,00 |
| Guacha | R$ 6,00 | — | — |
| Jonny Feira | R$ 7,00 | — | — |
| Kinho | R$ 7,00 | R$ 9,00 | R$ 5,00 |
| Alex Campinho | R$ 7,00 | — | — |
| Católica | — | R$ 13,00 | R$ 5,00 |
| Gelo Vascaíno | R$ 8,00 | R$ 10,00 | R$ 5,00 |
| Marcão | R$ 7,00 | — | — |
| Sou Joy | — | R$ 10,00 | R$ 5,00 |

Total inicial informado: **39 clientes**. Clientes com F: **19**. Clientes somente E: **20**.

## 6. Lista inicial de clientes visíveis no Filtrado

Somente os clientes com preço F entram no catálogo inicial do novo aplicativo:

1. Seu Pedro
2. Henrique
3. Marcelo
4. Sub Zero
5. Alex Baiano
6. Filomena
7. Caldo da Praça
8. Caldo The Best
9. Marcelo Cosmos
10. Salão Piscina
11. Café
12. Tia
13. Sr. Gilson
14. Russo
15. Angélica
16. Kinho
17. Católica
18. Gelo Vascaíno
19. Sou Joy

Clientes somente E permanecem no Meu Controle e não aparecem no Filtrado. Clientes que comprarem F futuramente devem ser adicionados ao Filtrado mediante atualização da tabela.

## 7. Identidade visual

- Meu Controle: preservar a identidade visual atual.
- Filtrado: usar paleta distinta (verde/azul-petróleo), nome e ícone próprios para evitar confusão.
- A nova aplicação não deve apresentar telas, menus, botões, relatórios ou controles de escamas e ajudantes.
- O visual pode aproveitar padrões de navegação do aplicativo original, mas o código e a implantação devem ser independentes.

## 8. Regras de continuidade para qualquer GPT/desenvolvedor

1. Ler este documento e o README antes de alterar o projeto.
2. O responsável lança as vendas no Meu Controle; não pedir que ele repita os lançamentos no Filtrado.
3. O Filtrado é uma visão de leitura restrita às vendas `product_type='filt'`.
4. Nunca conceder ao segundo usuário acesso ao Meu Controle ou ao conjunto completo de vendas.
5. Usar autenticação individual e políticas de autorização no servidor/Supabase.
6. Não expor tokens, service-role, senhas ou chaves privadas no repositório público.
7. Preços são fixos conforme esta tabela até o responsável ordenar uma mudança.
8. Filtrado de 5 kg custa R$ 5,00; os preços F de 10 kg são individuais.
9. Não confundir os clientes homônimos ou nomes parecidos sem confirmação. Marcelo e Marcelo Cosmos são clientes diferentes; Caldo da Praça e Caldo The Best são clientes diferentes.
10. Não modificar nem apagar vendas históricas ao criar o Filtrado.
11. Antes de qualquer migração, confirmar o projeto Supabase correto, consultar o schema atual, fazer backup e verificar as políticas RLS.
12. Depois de implementar, testar: venda F feita no Meu Controle aparece no Filtrado; venda E não aparece; usuário de leitura não consegue abrir o Meu Controle nem escrever/editar/apagar dados; histórico original permanece intacto.

## 9. Implementação inicial e próximas etapas

**Implementação inicial registrada em 06/12/2026:**

- Criada a branch de desenvolvimento `filtrado-app` no repositório atual, sem alterar a branch principal nem o PWA original.
- Criada uma interface inicial independente em `filtrado/`, reaproveitando o fluxo visual do app original.
- A interface apresenta Vendas, Histórico, Clientes e Relatórios; não apresenta escamas, despesas ou ajudantes.
- Criado um esqueleto inicial de login e operações restritas a vendas filtradas. **Essa camada ainda é provisória e será substituída pela integração direta com Supabase**, conforme a arquitetura atual confirmada pelo responsável.
- O responsável confirmou expressamente que as vendas atuais são registradas no **Supabase** e que o novo app não deve depender do Railway para gravar ou consultar vendas.

### Arquitetura corrigida — Supabase direto

- **Supabase é a fonte única e atual das vendas.** O Gelo Tutóia Filtrado deverá consultar e gravar diretamente no projeto Supabase existente, sem Railway como banco, proxy ou dependência de vendas.
- Usar Supabase Auth para contas individuais e `supabase-js` no PWA, com a chave publishable/anon apropriada no cliente.
- Toda a separação deve ser aplicada por RLS no banco, não apenas por filtros da interface.
- O proprietário terá acesso ao Meu Controle e ao Filtrado. A segunda pessoa terá acesso administrativo completo somente ao Filtrado.
- A segunda pessoa poderá inserir, consultar, corrigir e excluir somente vendas com `product_type='filt'`; não poderá ler ou alterar linhas `product_type='esc'`, nem acessar dados exclusivos do Meu Controle.
- Como as vendas filtradas são compartilhadas, as alterações feitas no Filtrado também serão refletidas no Meu Controle.
- Nunca expor `service_role` ou chaves secretas no navegador ou no GitHub.

### Plano de homologação definido pelo responsável — 07/12/2026

**Não cadastrar nem convidar o segundo usuário nesta fase.** O responsável quer concluir o aplicativo, testá-lo pessoalmente por uma semana, corrigir os problemas encontrados e somente depois decidir quando compartilhar com outra pessoa.

Fases obrigatórias:
1. Finalizar o PWA Filtrado para uso do proprietário, autenticando com a conta Supabase já cadastrada em `gelo_owners`.
2. Testar por uma semana com o proprietário, usando vendas reais de filtrado compartilhadas com Meu Controle.
3. Corrigir falhas de interface, preço/peso, histórico, relatórios, lançamentos, edição, exclusão lógica, sincronização e experiência no celular.
4. Confirmar estabilidade e integridade dos dados.
5. Somente após aprovação do responsável, solicitar o e-mail da segunda pessoa, criar/invitar a conta Supabase Auth e inserir seu UUID em `gelo_filtered_users`.
6. Testar o isolamento do segundo usuário para Filtrado antes de liberar o link.

Durante a semana de teste:
- `gelo_filtered_users` deve continuar sem usuários adicionais.
- Não solicitar e-mail de terceiros.
- O proprietário usa a conta já existente; não alterar a associação em `gelo_owners`.
- Não conceder acesso ao Meu Controle a nenhum usuário novo.
- A lista de clientes/preços já criada pode ser usada e atualizada pelo proprietário.

### Pagamentos parciais e vendedores — 08/12/2026

**Recebimentos de dívida:**
- Criada `public.gelo_debt_receipts` com RLS e grants explícitos para authenticated.
- Criada RPC `public.gelo_register_filtered_debt_payment(text,numeric,text[],text)`, SECURITY INVOKER, para alocar recebimentos atomicamente às vendas F pendentes do cliente.
- O valor recebido é alocado por antiguidade (FIFO); se o usuário selecionar dias, a alocação fica restrita às vendas desses dias.
- O app suporta pagamento parcial por valor, quitação de dias selecionados e quitação integral do cliente.
- O saldo pendente por venda considera recebimentos parciais e os registros legados de quitação integral em `gelo_deferred_settlements`.
- Recebimentos em Dinheiro/PIX entram no caixa e nos relatórios pela data do recebimento.
- Valores pagos saem de todos os indicadores de saldo a receber e da lista Pagar depois. As vendas originais permanecem no Histórico, nas vendas por cliente e no faturamento bruto, para preservar o registro comercial.
- Teste RPC em transação autenticada com RLS: alocou R$ 1,00 em uma venda teste e o ROLLBACK foi confirmado; nenhuma linha de teste permaneceu.

**Vendedor:**
- Adicionada coluna `seller` a `gelo_control_sales`, com CHECK para Dinho/Junior e trigger que define Dinho se um novo registro não enviar vendedor.
- Vendas históricas permanecem `seller=NULL` e aparecem como sem identificação nos relatórios; não foram atribuídas retroativamente.
- Formulários do Meu Controle e do Filtrado foram atualizados para selecionar Dinho ou Junior; o Filtrado também permite atribuir vendedor ao corrigir venda antiga.
- Relatórios do Filtrado ganharam fechamento semanal e dois cartões interativos por vendedor.
- Períodos: do primeiro dia do mês até o primeiro domingo, depois segunda-feira a domingo; última faixa termina no último dia do mês.
- Regra do responsável para vendas enviadas em mensagens: quando disser **MINHAS VENDAS**, atribuir Dinho; as outras vendas do mesmo lote serão Junior.

**Verificação técnica:** a função de recebimento executou com sucesso em transação sob role authenticated e RLS. O teste foi revertido; advisors de segurança não apontaram novos avisos relacionados às tabelas/policies (permanece o aviso preexistente de proteção contra senhas vazadas desativada). O uso real ainda exige homologação no navegador, incluindo leitura Data API da tabela de recebimentos e transmissão do campo seller pelo serviço de integração do Meu Controle.

### Complemento de integração de peso — 07/12/2026

- O formulário de venda do **Meu Controle** foi atualizado tanto no código-fonte principal (`main/public/index.html`) quanto na versão publicada (`gh-pages/index.html` e `gh-pages/public/index.html`) para mostrar a seleção do saco de filtrado (5 kg ou 10 kg) quando o tipo escolhido é F e enviar `package_kg` na venda. Para escamas, o campo fica oculto e o valor enviado é NULL.
- Foi aplicada a migração `gelo_infer_filtered_package_weight`: trigger `gelo_infer_filtered_package_kg_trg` preenche o peso se uma venda F chegar sem `package_kg`: unit_price R$ 5,00 → 5 kg; preço acima de R$ 5,00 → 10 kg. Valores zero ficam sem classificação. Vendas de escamas sempre ficam com `package_kg=NULL`.
- Teste transacional com duas vendas temporárias confirmou o trigger: R$ 5,00 virou 5 kg e R$ 13,00 virou 10 kg; a transação foi revertida. A contagem de vendas permaneceu em 1.130.
- O formulário original foi atualizado no arquivo `public/index.html` da branch principal. O backend de gravação atual não foi inspecionado nesta sessão; o trigger garante a inferência por preço mesmo se o backend não repassar o novo campo, desde que ele grave `unit_price` normalmente.

### Atualização em tempo real habilitada — 07/12/2026

Foi aplicada a migração `gelo_filtered_app_realtime`, adicionando à publicação `supabase_realtime` as tabelas:
- `gelo_control_sales`
- `gelo_filtered_clients`
- `gelo_deferred_settlements`

O PWA já assina alterações dessas tabelas. Assim, uma venda F lançada no Meu Controle deve aparecer também no Filtrado enquanto ele estiver aberto, além de carregar novamente ao abrir/retomar. O RLS continua determinando quais linhas cada usuário pode receber.

### PWA Filtrado — integração direta concluída em código — 07/12/2026

- `filtrado/index.html` foi substituído por PWA com Supabase Auth + `supabase-js` e acesso direto à Data API do projeto correto.
- Tela de login por e-mail/senha, opção de link por e-mail e redefinição de senha.
- Autorização inicial consulta `gelo_owners` ou `gelo_filtered_users`; durante a homologação somente o proprietário existente está cadastrado.
- Vendas: consulta apenas F, criação, correção, exclusão lógica, controle de quitação/reabertura de fiado.
- Clientes: lista, criação, edição de preços e desativação.
- Relatórios: totais por período e por cliente.
- Atualização ao abrir/retomar e tentativa de Supabase Realtime.
- A chave publishable está no cliente, apropriada para uso público; não há service-role nem proxy/servidor de vendas no PWA.
- Service worker, manifesto e ícone foram atualizados para caminhos relativos do GitHub Pages.
- A publicação Actions foi tentada, mas o repositório já tem a branch `gh-pages` como fonte de Pages e a implantação via `deploy-pages` foi recusada pela regra de origem da branch.
- Para preservar o app original, os arquivos do Filtrado foram gravados em `gh-pages/filtrado/`, sem substituir `gh-pages/index.html` nem os arquivos da raiz.
- URL esperada: `https://claudio41cg-max.github.io/gelo-tutoia-controle/filtrado/`.

**Homologação ainda necessária:** o código passou pela checagem de sintaxe e os arquivos foram publicados na subpasta da branch `gh-pages`, mas não foi possível verificar a página pública via navegador desta sessão nem autenticar como o proprietário ou executar uma venda real. O responsável precisa abrir a URL, entrar com sua conta Supabase e testar o fluxo durante uma semana. Não cadastrar o segundo usuário antes da aprovação.

### Migração de base aplicada e verificada em 07/12/2026

O responsável autorizou as quatro alterações e a migração `gelo_filtered_app_access_catalog_package` foi aplicada com sucesso no projeto `eebkuiivyolszarnpjkx`.

Alterações aplicadas:
- Adicionada a coluna `package_kg` (5 ou 10, ou NULL para casos não identificáveis) em `gelo_control_sales`.
- Backfill conservador do histórico F: R$ 5,00 classificado como 5 kg; preços acima de R$ 5,00 como 10 kg; uma venda histórica a R$ 0,00 permanece sem peso definido.
- Criada `gelo_filtered_users`, com RLS, para habilitar usuários individuais do Filtrado.
- Criada `gelo_filtered_clients`, com RLS e 19 clientes oficiais, preço 5 kg R$ 5,00 e preço 10 kg individual.
- Adicionadas policies RLS para que usuários ativos de `gelo_filtered_users` possam consultar, inserir, atualizar e excluir somente vendas `product_type='filt'`.
- Adicionadas policies para que esses usuários consultem e administrem quitações de fiado somente vinculadas a vendas filtradas.
- Mantidas as policies do proprietário existentes e as políticas originais de despesas e ajudantes.

Verificação após a migração:
- `gelo_control_sales`: continua com 1.130 registros.
- Vendas F ativas: 275 (sem alteração).
- Vendas E ativas: 855 (sem alteração).
- `gelo_filtered_clients`: 19 registros.
- `gelo_filtered_users`: 0 registros (nenhum segundo usuário foi adicionado ainda).
- Backfill de peso nas vendas F: 9 vendas com 5 kg, 265 com 10 kg, 1 venda com peso NULL por preço histórico zero.

**Atenção:** a estrutura e as políticas do banco estão prontas, mas o PWA ainda precisa ser migrado para Supabase Auth + Data API direta, e o usuário da segunda pessoa precisa ser criado e inserido em `gelo_filtered_users`. A interface anterior ainda tem um esqueleto provisório de login/API; não liberar para uso antes da integração direta e dos testes RLS com duas contas reais.

### Auditoria real do Supabase concluída em 06/12/2026

A conexão correta `Gelo Tutóia` foi autorizada e o projeto foi consultado diretamente. Projeto `eebkuiivyolszarnpjkx`, nome `gelo-tutoia-controle`, região `sa-east-1`, status `ACTIVE_HEALTHY`, PostgreSQL 17.11.0.003.

Tabelas existentes no schema public:
- `gelo_control_sales`: 1.130 linhas totais; colunas incluem `id`, `sold_ms`, `sold_at`, `client`, `qty`, `product_type`, `payment`, `unit_price`, `total_value`, `source`, `status`, `created_ms`, `updated_ms`.
- `gelo_control_expenses`: 202 linhas.
- `gelo_owners`: 1 linha, mapeia o proprietário pelo `auth.users.id`.
- `gelo_deferred_settlements`: 197 linhas, ligadas às vendas por FK com `ON DELETE CASCADE`.

Resumo de registros ativos consultado:
- `product_type='filt'`: 275 vendas, 35 valores de nome de cliente distintos, 407 sacos, total R$ 4.963,00.
- `product_type='esc'`: 855 vendas, 85 valores de nome de cliente distintos, 3.488 sacos, total R$ 24.017,50.

Distribuição histórica de preços unitários no filtrado: R$ 5,00 (9 vendas/31 sacos), R$ 9,00 (1/10), R$ 10,00 (6/9), R$ 13,00 (258/356) e um registro histórico a R$ 0,00 (1/1). Não alterar esses lançamentos por causa da nova tabela comercial.

**Não existe tabela de clientes/preços no schema public atual.** Os clientes estão registrados como texto em cada venda. Os 35 nomes distintos históricos incluem grafias/aliases e clientes antigos; não são automaticamente os 19 clientes atuais aprovados pelo responsável. Manter histórico sem reescrever nomes. A lista oficial de 39 clientes (19 com F) deste documento será usada para o catálogo atual.

**Não existe coluna de peso/tamanho do saco em `gelo_control_sales`.** Para distinguir filtrado 5 kg de 10 kg de forma confiável, a próxima migração deve adicionar campo explícito (por exemplo `package_kg`), fazer backfill cuidadoso dos registros antigos usando os preços conhecidos e manter o campo compatível com o app original. Não depender apenas de preço como identificador definitivo do peso.

Segurança/RLS consultada:
- RLS está habilitada nas quatro tabelas.
- As políticas atuais de vendas, despesas e liquidações diferidas autorizam somente usuários presentes em `gelo_owners`.
- `gelo_owners` possui política de leitura própria.
- Os papéis `anon` e `authenticated` têm privilégios SQL de tabela, mas o RLS restringe linhas conforme as políticas; não remover RLS nem abrir acesso anônimo.
- Não há triggers de tabela nem funções no schema public para estas tabelas.
- A FK de `gelo_deferred_settlements.sale_id` usa `ON DELETE CASCADE`. O novo app deve preferir exclusão lógica (`status='deleted'`) para não apagar acidentalmente registros de quitação associados.

**Nenhuma alteração foi feita no banco durante esta auditoria.** Os dados acima são apenas leitura e constituem a linha de base antes de qualquer migração.

### Acesso ao projeto Supabase — pendência atual

A documentação anterior identifica o projeto Gelo Tutóia como `eebkuiivyolszarnpjkx` (região `sa-east-1`). Na sessão de ferramentas atual, a conta Supabase conectada lista apenas o projeto `Nosso Financeiro`; uma tentativa de consultar `eebkuiivyolszarnpjkx` retornou falta de permissão. **Isso não prova que o projeto foi apagado; significa apenas que a conexão atual não tem acesso a ele.**

Antes de alterar banco, Auth, políticas RLS ou código final:
1. Conectar/autenticar no Supabase com a conta que administra o projeto Gelo Tutóia.
2. Confirmar projeto, tabelas, colunas, políticas RLS, Auth e forma atual de gravação.
3. Fazer backup e revisar as políticas existentes antes de qualquer mudança.
4. Substituir o esqueleto de API provisório por integração direta via Supabase Auth/Data API, com políticas RLS específicas e testadas.
5. Configurar a hospedagem do PWA separadamente (por exemplo, GitHub Pages). A hospedagem do site não deve ser confundida com o banco de vendas.

### Testes obrigatórios antes de liberar

- Venda F lançada no Meu Controle aparece no Filtrado.
- Venda E nunca aparece no Filtrado.
- Usuário do Filtrado consegue lançar, corrigir e excluir somente vendas F.
- Usuário do Filtrado não consegue ler nem alterar vendas E ou dados exclusivos do Meu Controle, mesmo chamando a API diretamente.
- Alterações em F feitas no Filtrado aparecem no Meu Controle.
- O PWA original e o histórico anterior permanecem intactos.

## Lançar em dois toques — padrões dos clientes diários (18/12/2026)

Ao tocar/escolher o cliente, o formulário já vem preenchido; nada é salvo sem tocar em salvar. Preços padrão editáveis: 5 kg = R$ 5,00; 10 kg = R$ 10,00; 15 kg = R$ 13,00.

| Cliente | Saco | Preço | Qtd. provável | Pagamento | Vendedor |
|---|---|---|---|---|---|
| Marcelo | 15 kg | R$ 13,00 | 2 (variável) | Dinheiro | Dinho |
| Caldo da Praça | 15 kg | R$ 13,00 | 1 (2 se calor) | Dinheiro | Dinho |
| Caldo The Best | 15 kg | R$ 13,00 | 1 | Dinheiro | Dinho |
| Marcelo Cosmos | 15 kg | R$ 13,00 | 1 (2 se calor) | Dinheiro | Dinho |
| Tia | 15 kg | R$ 13,00 | 1 | Dinheiro | Dinho |
| Sr. Gilson | 15 kg | R$ 13,00 | 2 | Pagar depois | Dinho |
| Católica | 15 kg | R$ 13,00 | 1 | Pagar depois | Junior |
| Sou Joy | 10 kg | R$ 10,00 | 2 | Pagar depois | Junior |

Kim e Alex Baiano não têm padrão fixo de quantidade. Para clientes sem padrão da lista, o app preenche pela última venda daquele cliente (tamanho, quantidade, pagamento e vendedor), sempre editável antes de salvar. No Meu Controle, os mesmos botões rápidos preenchem só quantidade/tamanho/pagamento/vendedor, sem mostrar valor do filtrado.

## Correção saco de 15 kg no banco (18/12/2026)

Erro ao salvar filtrado de 15 kg: a regra `gelo_control_sales_package_kg_check` do banco ainda só aceitava os tamanhos antigos. Migration em `migration/supabase/003_filtrado_15kg.sql`: amplia a regra para `package_kg` nulo ou 5, 10, 15, sem alterar vendas existentes. Aplicar no SQL Editor do Supabase e testar lançar 15 kg nos dois telefones. Mensagem de erro ao salvar simplificada nos dois apps.

## Clientes do dia dentro de Registrar venda (18/12/2026)

A pedido do Claudio, o painel "Clientes do dia — lançar em dois toques" saiu da tela inicial do Filtrado (ficava feio na frente) e foi para dentro da janela "Registrar venda de filtrado", mantendo o funcionamento: tocar no cliente preenche tamanho, preço, quantidade provável, pagamento e vendedor, e nada é lançado sem salvar. A tela inicial voltou a ser limpa. No Meu Controle, o "Filtrado rápido — clientes do dia" já ficava dentro do registro de venda, só quantidade/tamanho sem valor, e foi mantido. Cache renovado: Filtrado v27, Meu Controle v11. Fechar e abrir os apps nos dois telefones para receber.

## Vendas por cliente por semana ou mês (18/12/2026)

A pedido do Claudio, "Vendas por cliente" nos Relatórios do Filtrado virou um botão: tocar abre as opções "Mês até o momento" (mês inteiro do mês selecionado nos Relatórios, padrão ao abrir, ranking como antes) e Semana 1 (dias 1–7), Semana 2 (8–14), Semana 3 (15–21), Semana 4 (22–28) e Semana 5 (29 até o fim do mês), com as datas ao lado de cada opção. Escolhendo uma semana, o ranking (cliente, sacos, total) mostra somente as vendas daquela semana. Semana que ainda não começou no mês atual aparece desabilitada com aviso "Ainda não começou". O restante dos Relatórios não mudou. Cache renovado: Filtrado v28. Fechar e abrir os apps nos dois telefones para receber.

## Tela limpa no Registrar venda do Meu Controle (19/12/2026)

A pedido do Claudio, os nomes dos "clientes do dia" saíram também do topo da janela "Registrar venda" do Meu Controle (ele não achou bonito ali). A janela voltou a abrir limpa, direto no campo Cliente. Nada foi apagado do banco: vendas, clientes, preços padrão 5/10/13 e os padrões dos clientes diários continuam guardados, e o lançamento em dois toques segue no app Filtrado. No Controle, filtrado continua entrando só em quantidade/tamanho, sem valor, caindo automaticamente no Filtrado. Cache renovado: Meu Controle v12, Filtrado v29. Fechar e abrir os apps nos dois telefones (Claudio e Júnior) para receber e testar.
