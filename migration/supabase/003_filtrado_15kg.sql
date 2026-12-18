-- Gelo Tutóia: aceitar saco de filtrado de 15 kg (além de 5 e 10 kg).
-- Não altera nenhuma venda existente; só amplia a regra da coluna package_kg.
-- APLICADA em 18/12/2026 via Supabase Management API (projeto gelo-tutoia-controle).
-- Constraint confirmada no banco: package_kg IS NULL OR package_kg IN (5, 10, 15).
-- Teste de insert de 15 kg feito com rollback; nenhum registro de teste restou.
-- Acesso ao banco guardado no cofre do Muse (conector custom.supabase, token
-- restrito ao projeto, sem validade): futuras migrations são aplicadas pelo
-- Muse sem pedir chave nem senha ao Claudio. Nunca colocar o token neste repo.
alter table public.gelo_control_sales
  drop constraint if exists gelo_control_sales_package_kg_check;

alter table public.gelo_control_sales
  add constraint gelo_control_sales_package_kg_check
  check (package_kg is null or package_kg in (5, 10, 15));
