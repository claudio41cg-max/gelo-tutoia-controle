# Gelo Tutóia Filtrado

PWA independente derivado da interface e do fluxo operacional do Gelo Tutóia Meu Controle.

## Arquitetura obrigatória

**Supabase é o banco atual das vendas.** Este aplicativo deve conectar diretamente ao projeto Supabase existente. Não usar Railway como banco, proxy de vendas ou dependência de gravação.

- Projeto documentado: `eebkuiivyolszarnpjkx`, região `sa-east-1` (confirmar ao reconectar a conta correta).
- Fonte única de vendas: `public.gelo_control_sales`.
- Filtrado: `product_type='filt'`.
- Escamas: `product_type='esc'`, nunca expor ao segundo usuário.
- Integração no PWA: Supabase Auth + `supabase-js` + Data API, com chave publishable/anon no cliente e RLS obrigatória.
- Não colocar `service_role`, secret key, tokens privados ou credenciais administrativas no navegador, no repositório ou no PWA.

## Permissões

- Proprietário: acesso ao Meu Controle e ao Filtrado.
- Segundo usuário: acesso administrativo completo somente ao Filtrado (consultar, inserir, corrigir e excluir vendas F, administrar clientes/preços F e consultar relatórios F).
- O segundo usuário não pode consultar nem alterar escamas, despesas, ajudantes ou outros dados exclusivos do Meu Controle.
- Alterações de vendas filtradas são compartilhadas entre os dois apps, pois representam as mesmas linhas no Supabase.

A segurança deve ser aplicada com políticas RLS no banco. Filtros de interface não são segurança suficiente. A autorização deve considerar usuários autenticados e uma associação de acesso específica ao app Filtrado; não usar `user_metadata` como fonte de autorização.

## Clientes e preços

A lista oficial dos 39 clientes e preços F/E está em:
`../docs/GELO_TUTOIA_CLIENTES_PRECOS_E_APP_FILTRADO.md`

- 19 clientes iniciais com F.
- Filtrado 5 kg: R$ 5,00.
- Filtrado 10 kg: preço individual conforme a tabela.
- Novos clientes e preços só entram após instrução do responsável.

## Auditoria Supabase concluída

O projeto correto foi acessado diretamente: `eebkuiivyolszarnpjkx`, status `ACTIVE_HEALTHY`, região `sa-east-1`.

- Tabela compartilhada: `public.gelo_control_sales`.
- 275 vendas F ativas, 855 vendas E ativas na consulta de 06/12/2026.
- A tabela tem `product_type`, mas não possui coluna de peso/tamanho do saco.
- Não há tabela separada de clientes/preços.
- As políticas RLS atuais restringem as operações de vendas ao proprietário cadastrado em `gelo_owners`.
- Há 197 registros de liquidação de fiado ligados às vendas por FK `ON DELETE CASCADE`; o Filtrado deve usar exclusão lógica via `status='deleted'`, não DELETE físico.

A lista oficial dos 19 clientes com F e preços está no documento principal em `../docs/GELO_TUTOIA_CLIENTES_PRECOS_E_APP_FILTRADO.md`. O histórico contém nomes antigos e aliases; não reescrever automaticamente.

Nenhuma alteração foi feita no banco nesta auditoria. Para finalizar o acesso independente, a próxima migração proposta adicionará:
1. Uma tabela de permissões/usuários do Filtrado.
2. Políticas RLS para o segundo usuário fazer CRUD somente em linhas `product_type='filt'`, mantendo o proprietário com acesso completo.
3. Uma tabela própria de clientes e preços F.
4. Uma coluna explícita para identificar saco de 5 kg ou 10 kg, com backfill sem apagar vendas.

## Estado do código

A interface inicial já foi criada nesta pasta: Vendas, Histórico, Clientes e Relatórios, sem escamas, despesas ou ajudantes.

**A integração atual desta branch ainda é provisória e NÃO está pronta para uso real.** O esqueleto de API que existe deve ser substituído pela integração direta com Supabase Auth/Data API e RLS. Não configurar Railway.

A conta Supabase conectada na sessão de desenvolvimento não mostrou o projeto Gelo Tutóia; a referência documentada `eebkuiivyolszarnpjkx` retornou falta de permissão. Antes de tocar no banco, o responsável precisa conectar a conta Supabase que administra esse projeto. Em seguida, inspecionar tabelas, colunas, políticas RLS, Auth e o fluxo de gravação atual.

## Hospedagem do PWA

A hospedagem da interface é separada do banco de dados. Pode ser feita pelo GitHub Pages ou outro host estático. O PWA deve usar apenas URL do projeto Supabase e chave publishable/anon; a segurança das operações vem do Supabase Auth + RLS.

## Checklist de homologação

1. Confirmar acesso ao projeto Supabase correto e ler o schema atual.
2. Revisar políticas RLS existentes e fazer backup antes de mudanças.
3. Criar/validar usuários individuais para o Filtrado.
4. Garantir que o proprietário possa usar ambos os apps e o segundo usuário apenas o Filtrado.
5. Testar leitura, inclusão, correção e exclusão apenas de vendas F.
6. Testar que vendas E não são retornadas e não podem ser modificadas pelo usuário do Filtrado.
7. Confirmar sincronização bidirecional de vendas F entre os apps.
8. Verificar que o PWA original e todo o histórico anterior continuam intactos.
