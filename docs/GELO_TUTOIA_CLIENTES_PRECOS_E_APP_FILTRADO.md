# Gelo Tutóia — clientes, preços e arquitetura do aplicativo Filtrado

**Atualizado em 06/12/2026.** Este documento registra as instruções comerciais mais recentes do responsável. Em caso de divergência, prevalece a instrução mais recente dada diretamente pelo responsável. Não alterar preços nem histórico de vendas sem autorização expressa.

## 1. Objetivo dos dois aplicativos

Manter dois aplicativos independentes, com identidades visuais diferentes e acesso separado:

- **Gelo Tutóia Meu Controle**: aplicativo original. Continua sendo o sistema completo, com todos os clientes, gelo em escamas e gelo filtrado, vendas, despesas, ajudantes e demais funções já existentes.
- **Gelo Tutóia Filtrado**: novo aplicativo, em repositório separado, com identidade visual diferente. Mostra somente clientes que compram gelo filtrado e somente vendas de gelo filtrado. Não terá módulo de ajudantes nem seção de gelo em escamas.

Os dois aplicativos usam a mesma fonte de vendas no Supabase. O lançamento de uma venda é feito uma única vez no Meu Controle. A nova aplicação Filtrado consulta automaticamente a mesma venda quando seu tipo for filtrado.

## 2. Separação de acesso — requisito obrigatório

O proprietário continua com acesso completo ao Gelo Tutóia Meu Controle.

Uma segunda pessoa poderá receber um login próprio para o Gelo Tutóia Filtrado, com estas permissões:

- Pode abrir o PWA Gelo Tutóia Filtrado e consultar as vendas de gelo filtrado.
- Pode consultar os clientes filtrados, quantidades, preços, pagamentos, histórico e relatórios de filtrado que forem disponibilizados.
- Não pode abrir, autenticar-se ou obter sessão no Gelo Tutóia Meu Controle.
- Não pode consultar vendas de escamas.
- Não pode criar, editar, excluir, cancelar ou alterar vendas.
- Não pode alterar preços, cadastros, despesas, ajudantes ou configurações.

**Não compartilhar o login do proprietário, credenciais do Meu Controle, token de controle, chave service-role ou segredo do backend.** A pessoa terá credencial separada, válida somente para o Filtrado.

A separação precisa ser aplicada no servidor e no banco (autorização/RLS), não apenas escondendo menus ou filtrando dados no JavaScript. Não conceder ao usuário de leitura acesso geral à tabela de vendas nem ao endpoint completo `/api/controle/sales`. Criar uma rota/API de leitura específica para o Filtrado ou uma view protegida por RLS que retorne exclusivamente linhas com `product_type = 'filt'`.

O aplicativo Filtrado deve buscar os dados atualizados ao abrir. Sempre que possível, usar Supabase Realtime para atualizar a tela quando uma nova venda filtrada for gravada; no mínimo, recarregar a consulta ao abrir/atualizar. A pessoa não deve precisar lançar a venda novamente.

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

## 9. Próximas etapas técnicas

- Criar repositório separado `gelo-tutoia-filtrado`.
- Criar PWA independente com paleta e nome próprios.
- Criar autenticação para o segundo usuário, sem compartilhar a conta do proprietário.
- Criar view/endpoint de leitura filtrada protegido por RLS.
- Garantir que o acesso de leitura não permita consultar linhas E nem endpoints do Meu Controle.
- Ativar atualização ao abrir e, se suportado com segurança, Supabase Realtime.
- Implantar e testar sem alterar o PWA original.
