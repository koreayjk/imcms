-- 부가 서비스(보도자료 메일 자동 수신) 무료 제공 기간 (여러 번 실행해도 안전하다)
--   outlets.press_mail_addon_free_through: 무료로 약속한 마지막 청구 월 'YYYY-MM'. 그 월 청구서까지 부가 서비스 정가 줄 아래에 같은 금액의 할인 줄(마이너스)이 자동으로 붙는다 (lib/billing.ts)
--   비워 두면 무료 기간 없음(정상 청구). 이미 발행한 청구서는 바꾸지 않는다

alter table outlets add column if not exists press_mail_addon_free_through text;
alter table outlets drop constraint if exists outlets_press_addon_free_chk;
alter table outlets add constraint outlets_press_addon_free_chk check (press_mail_addon_free_through is null or press_mail_addon_free_through ~ '^\d{4}-(0[1-9]|1[0-2])$');

create or replace function public.billing_targets(secret text, p_month date)
returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
declare
  m date := date_trunc('month', p_month)::date;
  prev_from timestamptz := ((m - interval '1 month')::timestamp at time zone 'Asia/Seoul');
  prev_to timestamptz := (m::timestamp at time zone 'Asia/Seoul');
begin
  if not public.payment_secret_ok(secret) then raise exception 'forbidden'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'outlet_id', o.id, 'name', o.name, 'plan', o.plan, 'press_addon', o.press_mail_addon, 'press_addon_since', o.press_mail_addon_since,
      'press_addon_free_through', o.press_mail_addon_free_through,
      'cycle', p.cycle, 'beta', p.beta, 'start_month', p.start_month,
      'setup_fee_pending', p.setup_fee_pending, 'custom_monthly', p.custom_monthly,
      'has_invoice', exists (select 1 from invoices i where i.outlet_id = o.id and i.month = m),
      'over_count', (select count(*) from ai_usage u where u.outlet_id = o.id and u.over_limit and u.created_at >= prev_from and u.created_at < prev_to),
      'autopay', (select jsonb_build_object('card_company', a.card_company, 'card_number', a.card_number) from outlet_autopay a where a.outlet_id = o.id and a.active),
      'children', coalesce((
        select jsonb_agg(jsonb_build_object(
          'outlet_id', c.id, 'name', c.name, 'plan', c.plan, 'press_addon', c.press_mail_addon, 'press_addon_since', c.press_mail_addon_since,
          'press_addon_free_through', c.press_mail_addon_free_through,
          'over_count', (select count(*) from ai_usage u where u.outlet_id = c.id and u.over_limit and u.created_at >= prev_from and u.created_at < prev_to)
        ) order by c.name)
        from outlet_plans cp join outlets c on c.id = cp.outlet_id
        where cp.bill_to = o.id and cp.auto and (cp.start_month is null or cp.start_month <= m)
      ), '[]'::jsonb)
    ) order by o.name)
    from outlet_plans p join outlets o on o.id = p.outlet_id
    where p.auto and p.bill_to is null and (p.start_month is null or p.start_month <= m)
  ), '[]'::jsonb);
end $function$;

-- 뉴스폭탄: 2026년 12월 청구서부터 12개월(2027년 11월 청구서까지) 부가 서비스 무료
update outlets set press_mail_addon_free_through = '2027-11' where name = '뉴스폭탄';
