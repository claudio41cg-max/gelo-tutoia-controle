# Gelo Tutóia Filtrado

Aplicação PWA independente, derivada da estrutura operacional do Gelo Tutóia Meu Controle.

## O que esta versão faz

- Mostra somente vendas com \`product_type = 'filt'\`.
- Permite registrar, corrigir e excluir vendas filtradas.
- Mantém os registros no mesmo backend/Supabase utilizado pelo Meu Controle.
- Não apresenta módulo de escamas, despesas ou ajudantes.
- Usa login próprio, independente do acesso ao Meu Controle.
- A API do Filtrado nunca retorna linhas de escamas nem disponibiliza o endpoint geral de controle ao navegador.

## Segurança

Configurar estas variáveis no ambiente de hospedagem (nunca no GitHub):

- \`GELO_BACKEND_URL\`: URL do backend existente que expõe \`/api/control-bridge\`.
- \`GELO_CONTROL_TOKEN\`: token secreto já usado pelo servidor do Meu Controle.
- \`FILTERED_APP_USERNAME\`: usuário próprio do Filtrado.
- \`FILTERED_APP_PASSWORD_HASH\`: hash scrypt no formato \`salt:hashHex\`.
- \`FILTERED_SESSION_SECRET\`: segredo aleatório com pelo menos 32 caracteres.

Gerar cada hash de senha localmente com Node.js (rode uma vez para cada usuário):

\`\`\`bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('SENHA_FORTE_AQUI',s,64).toString('hex'))"
\`\`\`

Não enviar senha ou token em conversas, commits ou arquivos públicos. Configure as variáveis no provedor de hospedagem.

## API isolada

- \`POST /api/auth/login\`
- \`GET /api/auth/me\`
- \`POST /api/auth/logout\`
- \`GET /api/filtrado/sales\` — devolve somente \`product_type='filt'\`.
- \`POST /api/filtrado/sales\` — força \`product_type='filt'\`.
- \`PATCH /api/filtrado/sales/:id\` — valida que o registro antigo é filtrado; usa PATCH do backend se disponível ou substituição controlada por nova venda + exclusão da anterior.
- \`DELETE /api/filtrado/sales/:id\` — só permite excluir venda filtrada.

A autorização é validada no servidor por sessão HttpOnly. O navegador não recebe \`GELO_CONTROL_TOKEN\` nem tem acesso a \`/api/controle/*\`.

## Modelo de preço

- Filtrado 5 kg: R$ 5,00.
- Filtrado 10 kg: preço individual do cliente, conforme tabela comercial documentada no repositório principal.
- O schema histórico de vendas não tem coluna de peso. Nesta versão, o saco de 5 kg é reconhecido pelo preço unitário de R$ 5,00 e o de 10 kg pelos preços individuais cadastrados. Se o negócio passar a usar preço de 10 kg igual a R$ 5,00, será necessário adicionar um campo de variante no banco.

## Deploy

Este diretório deve ser implantado como raiz de um projeto Vercel separado (Root Directory: \`filtrado\`). Defina as variáveis de ambiente acima antes de liberar o login.

## Pendências antes de uso real

1. Configurar as variáveis secretas no host.
2. Confirmar que \`GELO_BACKEND_URL\` aponta para o backend real do Meu Controle.
3. Testar POST/GET/DELETE e a compatibilidade de PATCH/fallback no backend existente.
4. Criar credencial individual para a segunda pessoa.
5. Validar a separação de acesso em teste: Filtrado pode operar vendas F; não consegue consultar/alterar E nem abrir Meu Controle.
6. Configurar domínio e PWA instalável.
