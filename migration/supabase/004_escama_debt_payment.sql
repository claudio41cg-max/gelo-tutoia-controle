-- 2026-12-20: recebimento de fiado de escamas no Meu Controle,
-- igual ao do Filtrado (gelo_register_filtered_debt_payment),
-- mas só para o proprietário (gelo_owners) e só product_type='esc'.
create or replace function public.gelo_register_escama_debt_payment(
  p_client text,
  p_amount numeric,
  p_sale_ids text[] default null,
  p_payment_method text default 'Dinheiro'
)
returns jsonb
language plpgsql
set search_path to 'pg_catalog', 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_group uuid := gen_random_uuid();
  v_remaining numeric(12,2) := round(coalesce(p_amount,0),2);
  v_allocated numeric(12,2) := 0;
  v_alloc numeric(12,2);
  v_balance numeric(12,2);
  v_count integer := 0;
  v_sale record;
begin
  if v_uid is null then
    raise exception 'É necessário entrar no aplicativo.';
  end if;

  if not exists (select 1 from public.gelo_owners o where o.user_id = v_uid) then
    raise exception 'Usuário sem autorização para registrar recebimentos do Meu Controle.';
  end if;

  if p_client is null or btrim(p_client) = '' then
    raise exception 'Cliente não informado.';
  end if;

  if v_remaining <= 0 then
    raise exception 'Informe um valor de pagamento maior que zero.';
  end if;

  if p_payment_method not in ('Dinheiro','PIX') then
    raise exception 'Forma de recebimento inválida.';
  end if;

  for v_sale in
    select
      s.id,
      s.client,
      s.total_value,
      coalesce((
        select sum(r.amount)
        from public.gelo_debt_receipts r
        where r.sale_id = s.id
      ),0)::numeric(12,2) as received_amount
    from public.gelo_control_sales s
    where s.product_type = 'esc'
      and s.status = 'active'
      and regexp_replace(lower(btrim(s.client)), '[^[:alnum:]]', '', 'g')
          = regexp_replace(lower(btrim(p_client)), '[^[:alnum:]]', '', 'g')
      and lower(btrim(s.payment)) = any (
        array['fiado','pagar depois','pix pagar depois','dinheiro pagar depois']
      )
      and not exists (
        select 1 from public.gelo_deferred_settlements d
        where d.sale_id = s.id
      )
      and (p_sale_ids is null or s.id = any(p_sale_ids))
    order by s.sold_at asc, s.id asc
    for update of s
  loop
    v_balance := greatest(0, round(v_sale.total_value - v_sale.received_amount,2));
    if v_balance > 0 and v_remaining > 0 then
      v_alloc := least(v_balance,v_remaining);
      insert into public.gelo_debt_receipts (
        receipt_group,sale_id,client_name,amount,received_at,received_by,payment_method
      ) values (
        v_group,v_sale.id,v_sale.client,v_alloc,now(),v_uid,p_payment_method
      );
      v_remaining := round(v_remaining - v_alloc,2);
      v_allocated := round(v_allocated + v_alloc,2);
      v_count := v_count + 1;
    end if;
  end loop;

  if v_remaining > 0 then
    raise exception 'O valor informado ultrapassa o saldo pendente selecionado. Atualize a tela e confira as pendências.';
  end if;

  if v_allocated <= 0 then
    raise exception 'Não há saldo pendente para esse cliente ou seleção.';
  end if;

  return jsonb_build_object(
    'receipt_group',v_group,
    'client',p_client,
    'amount',v_allocated,
    'allocations',v_count,
    'payment_method',p_payment_method
  );
end;
$function$;

revoke all on function public.gelo_register_escama_debt_payment(text,numeric,text[],text) from public;
grant execute on function public.gelo_register_escama_debt_payment(text,numeric,text[],text) to authenticated;
revoke execute on function public.gelo_register_escama_debt_payment(text,numeric,text[],text) from anon;
