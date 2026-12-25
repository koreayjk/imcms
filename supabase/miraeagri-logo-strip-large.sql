-- 미래농업매거진 홈: 맨 아래 로고 띠를 "협력 기관" 제목 + 협력 기관 블록 크기(크게)로 바꾸고, 중간의 협력 기관 블록은 없앤다. 이 매체에만 적용.
-- 되돌리기: 아래 두 값을 되돌려 실행한다
--   logoStrip: title 삭제, size 삭제 (layout = jsonb_set(layout, '{logoStrip}', (layout->'logoStrip') - 'title' - 'size'))
--   logoBlock(없앤 값) = {"cols":4,"title":"협력 기관","items":[{"name":"청년후계농업경영협회","url":"https://www.youngfarmer.co.kr/","img":".../2026/11/e1e4a2a7-2b95-446d-9caf-6bdc42def4de.webp"},{"name":"농림축산식품부","url":"https://www.mafra.go.kr/home/index.do","img":".../2026/11/c94865e5-f3d2-4e88-adc6-de17cb47d627.webp"},{"name":"농업정책보험금융원","url":"https://www.apfs.kr/front/user/main.do","img":".../2026/11/e710d98f-7d11-4aed-85b2-96de757a275e.webp"}]}
--   (img 앞부분은 https://xmkrpjsetdneulyyasrf.supabase.co/storage/v1/object/public/media/020d226e-edea-4e08-a7d9-ba45bffba46d)
update public.home_layouts
set layout = jsonb_set(layout, '{logoStrip}', (layout->'logoStrip') || '{"title":"협력 기관","size":"large"}'::jsonb) - 'logoBlock'
where outlet_id = '020d226e-edea-4e08-a7d9-ba45bffba46d';

-- 청년후계농업경영협회 로고를 띠 맨 끝(31번째)에 추가 (이미 있으면 건너뜀)
update public.home_layouts set layout = jsonb_set(layout, '{logoStrip,items}', (layout->'logoStrip'->'items') || '[{"name":"청년후계농업경영협회","url":"https://www.youngfarmer.co.kr/","img":"https://xmkrpjsetdneulyyasrf.supabase.co/storage/v1/object/public/media/020d226e-edea-4e08-a7d9-ba45bffba46d/2026/11/e1e4a2a7-2b95-446d-9caf-6bdc42def4de.webp"}]'::jsonb)
where outlet_id = '020d226e-edea-4e08-a7d9-ba45bffba46d' and not (layout->'logoStrip'->'items') @> '[{"url":"https://www.youngfarmer.co.kr/"}]'::jsonb;

-- 청년후계농업경영협회를 띠 맨 앞으로 옮김 (맨 끝이 이 기관일 때만)
update public.home_layouts set layout = jsonb_set(layout, '{logoStrip,items}', jsonb_build_array((layout->'logoStrip'->'items')->-1) || ((layout->'logoStrip'->'items') - (jsonb_array_length(layout->'logoStrip'->'items') - 1)))
where outlet_id = '020d226e-edea-4e08-a7d9-ba45bffba46d' and (layout->'logoStrip'->'items')->-1->>'url' = 'https://www.youngfarmer.co.kr/';
