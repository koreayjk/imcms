-- 뉴스폭탄 자동 기사 10건 중 1건은 초중고 교육 기사(전국)로 (여러 번 실행해도 안전하다)
--   · required_groups 에 '초중고 교육(전국)' 묶음을 더한다 (출처: 뉴스와이어 초등교육·중등교육). once: true → 하루 한 건만 쓰고, 오늘 이미 썼으면 그 출처의 나머지 자료는 오늘 후보에서 뺀다
--   · 후보에 들어오도록 맞춤 자료(pressTiers)의 첫 묶음 출처에 같은 두 출처를 더한다

update auto_press_outlets c
set required_groups = coalesce(c.required_groups, '[]'::jsonb) || '[{"name":"초중고 교육(전국)","sources":["nw-primary","nw-secondary"],"once":true}]'::jsonb
where c.outlet_id = (select id from outlets where name = '뉴스폭탄')
  and not exists (select 1 from jsonb_array_elements(coalesce(c.required_groups, '[]'::jsonb)) g where g->>'name' = '초중고 교육(전국)');

update outlets o
set site = jsonb_set(o.site, '{pressTiers,0,sources}',
  (select jsonb_agg(distinct v) from (select jsonb_array_elements_text(o.site->'pressTiers'->0->'sources') v union select 'nw-primary' union select 'nw-secondary') x))
where o.name = '뉴스폭탄' and o.site->'pressTiers'->0 is not null
  and not (o.site->'pressTiers'->0->'sources' ? 'nw-primary');
