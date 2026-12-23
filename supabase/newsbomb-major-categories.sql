-- 뉴스폭탄 홈 주요뉴스를 분류 순서대로 채운다 (분류마다 가장 최근 기사 1건씩, 자동으로 최신순 갱신)
-- 순서: 교육 → 경기 → 충청 → 영남 → 호남 → 강원 → 제주 → 인천 → 포토뉴스. 이 매체에만 적용 (다른 매체는 majorCategories 가 없어 그대로)
-- 되돌리기: update public.outlets set site = site - 'majorCategories' where id = '6353da89-bc32-4179-b49b-bfe8d0009265';
update public.outlets
set site = site || jsonb_build_object('majorCategories', jsonb_build_array('education','gyeonggi','chungcheong','yeongnam','honam','gangwon','jeju','incheon','photo'))
where id = '6353da89-bc32-4179-b49b-bfe8d0009265';
