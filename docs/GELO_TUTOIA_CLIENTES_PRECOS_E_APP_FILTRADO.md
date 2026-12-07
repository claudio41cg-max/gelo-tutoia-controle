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
- Criada a aplicação independente em `filtrado/`, reaproveitando o fluxo do app original.
- Arquivos da aplicação: `filtrado/index.html`, `filtrado/api/`, `filtrado/manifest.webmanifest`, `filtrado/sw.js`, `filtrado/icon.svg` e `filtrado/README.md`.
- A interface apresenta Vendas, Histórico, Clientes e Relatórios; não apresenta escamas, despesas ou ajudantes.
- A API dedicada do Filtrado exige sessão própria, devolve somente `product_type='filt'`, força esse tipo nas novas vendas e valida o tipo antes de corrigir/excluir.
- A correção usa PATCH do backend quando disponível; quando não estiver disponível, tenta substituir a venda por nova linha e excluir a anterior após confirmar a criação.
- A autenticação aceita usuários individuais por `FILTERED_APP_USERS_JSON`, cada um com acesso completo ao Filtrado.

**Ainda não publicado nem conectado em produção.** A criação de serviço Railway foi bloqueada porque o período de avaliação da conta expirou. A tentativa de ligar um projeto Vercel ao repositório também foi recusada porque a integração GitHub do Vercel não tem permissão de escrita/admin no repositório (`repo_no_access`). O app não deve ser tratado como pronto para uso real até que a hospedagem seja habilitada, as variáveis secretas sejam configuradas e os testes de integração passem.

Próximas etapas:

1. Habilitar uma opção de hospedagem: selecionar um plano Railway para permitir criar o novo serviço, ou conceder à integração GitHub do Vercel acesso de escrita/admin ao repositório `claudio41cg-max/gelo-tutoia-controle`.
2. Criar o projeto de hospedagem com raiz `filtrado/` e branch de produção `filtrado-app`.
3. Configurar no servidor, sem commitar segredos: `GELO_BACKEND_URL`, `GELO_CONTROL_TOKEN`, `FILTERED_APP_USERS_JSON` e `FILTERED_SESSION_SECRET`.
4. Confirmar que o backend do Meu Controle permite GET/POST/DELETE e verificar suporte a PATCH; validar o fluxo de substituição caso PATCH não exista.
5. Criar credenciais individuais para o proprietário e a segunda pessoa; ambas terão acesso administrativo completo somente ao Filtrado.
6. Testar: vendas F aparecem nos dois apps; vendas E não aparecem no Filtrado; a segunda pessoa consegue lançar/corrigir/excluir F; não consegue acessar Meu Controle nem dados E.
7. Não alterar nem publicar o PWA original; manter a branch principal intacta até a homologação do novo app.
