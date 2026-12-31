-- LA korea times: 10개 대분류 + 하위 항목 50개 (지역별 신문 Total Brand 구성) — 대표 요청
-- 기존 4개(politics/economy/society/culture)와 기사 100건은 그대로 둔다. 같은 slug 는 건너뛴다.
insert into categories (outlet_id, name, slug, sort_order, description, parent_slug)
select '72bb5531-db9f-4361-866f-b7ec35326ca6', v.name, v.slug, v.so, v.descr, v.parent
from (values
('top-news','주요 뉴스',100,'TOP NEWS',null),
('lkt-us-top','미국 주요 뉴스',101,null,'top-news'),
('lkt-korea-top','한국 주요 뉴스',102,null,'top-news'),
('lkt-world','국제 뉴스',103,null,'top-news'),
('lkt-politics-issues','정치·사회 주요 이슈',104,null,'top-news'),
('lkt-headline','오늘의 헤드라인',105,null,'top-news'),
('economy-business','경제·비즈니스',200,'ECONOMY & BUSINESS',null),
('lkt-us-economy','미국 경제 및 금융',201,null,'economy-business'),
('lkt-invest','부동산·주식·투자',202,null,'economy-business'),
('lkt-small-biz','미국 소상공인 소식',203,null,'economy-business'),
('lkt-kr-startup','한인 기업 및 창업',204,null,'economy-business'),
('lkt-industry-tech','산업·기술·AI',205,null,'economy-business'),
('korean-american','미주 한인사회',300,'KOREAN AMERICAN',null),
('lkt-ka-cities','LA·뉴욕·휴스턴·달라스 한인사회',301,null,'korean-american'),
('lkt-ka-orgs','한인단체 및 교회 소식',302,null,'korean-american'),
('lkt-ka-interview','한인 기업인 인터뷰',303,null,'korean-american'),
('lkt-ka-events','한인사회 주요 행사',304,null,'korean-american'),
('lkt-ka-success','이민자 성공 스토리',305,null,'korean-american'),
('local-news','지역 뉴스',400,'LOCAL NEWS',null),
('lkt-local-ca-tx','캘리포니아·텍사스 지역 뉴스',401,null,'local-news'),
('lkt-local-gov','주정부 및 시정부 정책',402,null,'local-news'),
('lkt-local-dev','지역 개발과 교통',403,null,'local-news'),
('lkt-local-life','교육·치안·생활 이슈',404,null,'local-news'),
('lkt-local-events','지역 행사 및 소식',405,null,'local-news'),
('tech-future','미래와 기술',500,'TECHNOLOGY & FUTURE',null),
('lkt-ai','인공지능(AI)',501,null,'tech-future'),
('lkt-it-semi','IT·반도체·첨단산업',502,null,'tech-future'),
('lkt-future-jobs','미래 직업과 교육',503,null,'tech-future'),
('lkt-digital-econ','디지털 경제',504,null,'tech-future'),
('lkt-science','과학과 혁신',505,null,'tech-future'),
('life-health','생활·건강',600,'LIFE & HEALTH',null),
('lkt-health','건강과 의료',601,null,'life-health'),
('lkt-retire','은퇴와 노후생활',602,null,'life-health'),
('lkt-family-edu','교육·자녀·가족',603,null,'life-health'),
('lkt-law-tax','이민·법률·세금 정보',604,null,'life-health'),
('lkt-consumer','소비자 생활정보',605,null,'life-health'),
('culture-ent','문화·예술',700,'CULTURE & ENTERTAINMENT',null),
('lkt-k-culture','K-문화·K-푸드',701,null,'culture-ent'),
('lkt-film-music','영화·음악·공연',702,null,'culture-ent'),
('lkt-kr-history','한국 문화와 역사',703,null,'culture-ent'),
('lkt-travel','여행·관광',704,null,'culture-ent'),
('lkt-sports','스포츠',705,null,'culture-ent'),
('opinion-column','오피니언·칼럼',800,'OPINION & COLUMN',null),
('lkt-editorial','사설',801,null,'opinion-column'),
('lkt-expert-column','전문가 기고',802,null,'opinion-column'),
('lkt-analysis','정치·경제 분석',803,null,'opinion-column'),
('lkt-readers','독자 의견',804,null,'opinion-column'),
('lkt-debate','사회적 논쟁과 토론',805,null,'opinion-column'),
('faith-community','신앙·공동체',900,'FAITH & COMMUNITY',null),
('lkt-church-news','미주 한인교회 소식',901,null,'faith-community'),
('lkt-faith-column','신앙 칼럼과 성경 묵상',902,null,'faith-community'),
('lkt-pastor-interview','목회자 인터뷰',903,null,'faith-community'),
('lkt-church-society','교회와 사회',904,null,'faith-community'),
('lkt-volunteer','봉사·선교 활동',905,null,'faith-community'),
('events-classifieds','행사·생활광고',1000,'EVENTS & CLASSIFIEDS',null),
('lkt-events','지역 행사 및 공연',1001,null,'events-classifieds'),
('lkt-jobs','구인·구직',1002,null,'events-classifieds'),
('lkt-biz-sale','사업체 매매',1003,null,'events-classifieds'),
('lkt-realestate','부동산 정보',1004,null,'events-classifieds'),
('lkt-ads','업소 및 서비스 광고',1005,null,'events-classifieds')
) as v(slug, name, so, descr, parent)
where not exists (select 1 from categories c where c.outlet_id='72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug=v.slug);

-- 추가(대표 요청): EDITOR'S PICK | 편집국 추천 — 맨 앞, 하위 3항목
insert into categories (outlet_id, name, slug, sort_order, description, parent_slug)
select '72bb5531-db9f-4361-866f-b7ec35326ca6', v.name, v.slug, v.so, v.descr, v.parent
from (values
('editors-pick','편집국 추천',50,'EDITOR''S PICK',null),
('lkt-must-read','이번 주 반드시 읽어야 할 기사',51,null,'editors-pick'),
('lkt-expert-special','전문가 특별 기고',52,null,'editors-pick'),
('lkt-weekly-economy','주간 경제 분석',53,null,'editors-pick')
) as v(slug, name, so, descr, parent)
where not exists (select 1 from categories c where c.outlet_id='72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug=v.slug);
