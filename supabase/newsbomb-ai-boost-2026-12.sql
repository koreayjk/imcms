-- 뉴스폭탄 2026-12 AI 한도를 이번 달만 300 → 310으로 상향 (이호현 대표 요청, 운영 DB 적용 완료)
-- 달이 바뀌면 저절로 요금제 기본 한도로 돌아간다 (ai_limit_boosts, supabase/ai-limit-boosts.sql)
insert into public.ai_limit_boosts (outlet_id, month, base_limit, boost_limit, note)
values ('6353da89-bc32-4179-b49b-bfe8d0009265', '2026-12-01', 300, 310, '이번 달만 10건 추가 (이호현 대표 요청)')
on conflict (outlet_id, month) do update set boost_limit = excluded.boost_limit, note = excluded.note;
