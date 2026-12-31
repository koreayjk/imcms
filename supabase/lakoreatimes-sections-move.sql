-- LA korea times: 기존 4개 섹션(politics/economy/society/culture)의 기사 100건을 새 항목으로 이동 (대표 승인)
-- 정치→정치·사회 주요 이슈 / 경제→미국 경제·부동산·소상공인·세금·소비자 / 사회→건강·노후·교육·지역·세금·소비자 / 문화→여행·관광·영화음악·스포츠
-- (제목 패턴으로 분류. 실제 실행한 SQL은 대화 기록 참고)
-- 이동 뒤 옛 4개 섹션 삭제 (기사가 0건일 때만):
delete from categories c where c.outlet_id='72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug in ('politics','economy','society','culture') and not exists (select 1 from articles a where a.category_id=c.id);
