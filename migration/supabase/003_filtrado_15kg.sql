-- Gelo Tutóia: aceitar saco de filtrado de 15 kg (além de 5 e 10 kg).
-- Não altera nenhuma venda existente; só amplia a regra da coluna package_kg.
alter table public.gelo_control_sales
  drop constraint if exists gelo_control_sales_package_kg_check;

alter table public.gelo_control_sales
  add constraint gelo_control_sales_package_kg_check
  check (package_kg is null or package_kg in (5, 10, 15));
