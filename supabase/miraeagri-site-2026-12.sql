-- 미래농업매거진 홈페이지 수정 (2026-12-09 고객 요청). 운영 DB에는 이미 적용함 — 기록용
--   · 오른쪽 "광고문의 안내 배너"는 끈다 (광고문의는 상단·하단 글자 링크로 받는다). 삭제하지 않았으므로 active=true 로 되돌릴 수 있다
--   · 하단 정보의 상호(주식회사 청년후계농업신문)를 비운다
--   · 상단 '편집국 로그인' 링크를 숨긴다 (site.hideLogin, 코드는 lib/sites.ts·SiteHeader·MobileHeader)
--   · 홈 중간 기관 블록: 제목 "함께하는 기관" → "협력 기관", 한 줄 3개 → 4개(로고를 작게)

update ad_banners set active = false
 where id = '12963fbf-7b68-4e4e-9dba-ec25c9d9e40c' and outlet_id = '020d226e-edea-4e08-a7d9-ba45bffba46d';

update outlets
   set site = jsonb_set(jsonb_set(site, '{legal,company}', '""'::jsonb), '{hideLogin}', 'true'::jsonb)
 where id = '020d226e-edea-4e08-a7d9-ba45bffba46d';

update home_layouts
   set layout = jsonb_set(jsonb_set(layout, '{logoBlock,title}', '"협력 기관"'::jsonb), '{logoBlock,cols}', '4'::jsonb)
 where outlet_id = '020d226e-edea-4e08-a7d9-ba45bffba46d';

-- 하단 정보의 "대표: 최재혁"을 비운다 (발행인 최재혁·편집인·청소년보호책임자 김유진 표기는 그대로)
update outlets set site = jsonb_set(site, '{legal,ceo}', '""'::jsonb)
 where id = '020d226e-edea-4e08-a7d9-ba45bffba46d' and site->'legal'->>'ceo' = '최재혁';
