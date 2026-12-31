-- LA Korea Times 정치·경제 분석(lkt-analysis) 3건 + 주간 경제 분석(lkt-weekly-economy) 3건 (한글, 승인 대기) — 정부·공공기관 공개 통계·공식 문서를 AI가 새로 풀어 쓴 해설 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA Korea Times), 섹션: categories.slug = 'lkt-analysis', 'lkt-weekly-economy' (섹션이 없으면 0건 들어간다 — 맨 아래 확인 select 참고)
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다
--   · 기자명: 편집장 David Oh. 본문 첫머리 [LA Korea Times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 → 관리자 → 총관리자 계정. 기자명은 어느 경우나 David Oh)
--   · 출처: 노동통계국(BLS)·경제분석국(BEA)·연방준비제도·노동부·재무부 재정서비스국 공개 자료 (2026-12-31 확인). 본문 끝에 AI 활용 표시
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-n3-ana-01~06.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용, 이번 기사 한정). 캡션과 AI 메모에 그 사실을 적었다. 배포가 끝난 뒤에 보인다
--   · 기사마다 확인할 점·원문 주소·이용 조건을 AI 메모(ai_notes)에 남겼다. 투자 권유·전망·논평은 쓰지 않았다

with ctx as (
  select o.id as outlet_id,
         coalesce(
           (select p.id from profiles p where trim(p.full_name) = 'David Oh' order by (p.outlet_id = o.id) desc nulls last, p.created_at limit 1),
           (select p.id from profiles p where p.outlet_id = o.id and p.role = 'editor' order by p.created_at limit 1),
           (select p.id from profiles p where p.outlet_id = o.id and p.role = 'admin' order by p.created_at limit 1),
           (select p.id from profiles p where (to_jsonb(p) ->> 'is_super') = 'true' order by p.created_at limit 1)
         ) as author_id
  from outlets o where o.id = '72bb5531-db9f-4361-866f-b7ec35326ca6'
  order by o.created_at limit 1
)
insert into articles (outlet_id, category_id, author_id, title, body, excerpt, thumbnail_url, status, published_at, tags, byline, ai_notes)
select ctx.outlet_id, c.id, ctx.author_id, v.title, v.body, v.excerpt, v.thumb, v.status::article_status, v.published_at, v.tags, 'David Oh', v.notes
from ctx
cross join (values
  ('lkt-analysis', 'in_review', '11월 소비자물가 1년 전보다 3.7% 올라…전월 대비 0.1% 하락, 휘발유 내리고 식료품·주거비 올라', '<p>[LA Korea Times=David Oh 기자]&nbsp;노동통계국(BLS)이 12월 10일 발표한 2026년 11월 소비자물가지수(CPI-U)는 1년 전보다 3.7% 올랐다. 계절 조정한 전월 대비로는 0.1% 내렸다. 식품과 에너지를 뺀 근원 지수는 12개월 기준 2.9%, 전월 대비 0.2% 올랐다.</p><img src="/sites/lakoreatimes/photos/lkt-n3-ana-01.webp" alt="식료품 매대가 늘어선 대형 마트 통로와 멀리 카트를 미는 손님의 뒷모습"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 식료품 매장 통로를 가상으로 표현했으며 특정 매장이 아니다.</em></p><p>항목별로 보면 에너지 지수가 11월 한 달 4.6% 내렸고 이 가운데 휘발유가 8.6% 내렸다. 다만 12개월 기준으로는 에너지 13.9%, 휘발유 22.2% 높은 수준이다. 식품은 전월 대비 0.5% 올랐고(집에서 먹는 식품 0.6%, 외식 0.3%), 1년 전보다 3.4% 높다. 집에서 먹는 식품은 3.1%, 외식은 3.9% 올랐다.</p><p>주거비를 뜻하는 주거(shelter) 지수는 한 달 0.4%, 1년 3.7% 올랐다. 전기요금 지수는 11월 0.7%, 12개월 3.7% 올랐고, 의료 지수는 11월 변동이 없었으며 1년 1.6% 올랐다. 중고차는 11월 1.6% 내려 1년 전보다 4.9% 낮고, 항공 운임은 1년 전보다 29.7% 높다.</p><p>노동통계국은 전국 75개 도시 지역에서 가격을 수집한다. 이번 요약본에는 LA 지역 수치가 없으며, 지역별 수치는 같은 발표의 지역 표에서 볼 수 있다. 12월분은 2027년 1월 13일 오전 8시 30분(동부시간)에 나온다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '노동통계국은 11월 CPI-U가 1년 전보다 3.7% 올랐고 전월 대비 0.1% 내렸다고 발표했다. 근원 지수는 12개월 2.9%, 주거비는 3.7% 올랐다.', '/sites/lakoreatimes/photos/lkt-n3-ana-01.webp', null::timestamptz, array['소비자물가', 'CPI', '노동통계국', '물가', '가계']::text[], '• 확인할 점: 모든 수치는 BLS CPI 11월분 발표문(2026-12-10) 문구 기준. 전월 대비 수치는 계절 조정, 12개월 수치는 계절 조정 전 값이다. 발행 시점에 이후 정정·개정이 없는지 확인.
• 확인할 점: LA-롱비치-애너하임 지역 CPI는 발표 요약문에 없어 쓰지 않았다. 지역 표(Table 4)를 열어 숫자를 확인하면 기사에 추가할 수 있다.
• 확인할 점: 항목별 12개월 수치(근원 2.9%·주거 3.7%·에너지 13.9%·휘발유 22.2% 등)는 웹 도구가 발표문을 요약해 준 값을 따랐으므로 발행 전 원문 표(Table A)와 대조 권장.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 특정 매장이 아니다.
• 원문(미 노동통계국(BLS) — The Consumer Price Index for November 2026 (2026-12-10)): https://www.bls.gov/news.release/cpi.nr0.htm
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('lkt-analysis', 'in_review', '3분기 실질 GDP 연율 4.3%, 2차 추정과 같아…소비는 하향, 수출은 상향, 경제분석국 3차 추정', '<p>[LA Korea Times=David Oh 기자]&nbsp;상무부 경제분석국(BEA)은 12월 23일 2026년 3분기 국내총생산(GDP) 3차 추정치를 내놓았다. 실질 GDP는 연율로 4.3% 증가해 2차 추정과 같았고, 속보치(3.4%)보다는 높다. 2분기 증가율은 2.2%였다. 현재 달러 기준 GDP는 6.3% 늘어 2차 추정(6.2%)보다 0.1%포인트 높아졌다.</p><img src="/sites/lakoreatimes/photos/lkt-n3-ana-02.webp" alt="서버 랙이 길게 늘어선 데이터센터 복도"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 데이터센터 내부를 가상으로 표현했으며 특정 시설이 아니다.</em></p><p>BEA는 투자, 소비지출, 정부지출이 GDP를 끌어올렸고 수출 감소가 일부 상쇄했다고 설명했다. 이번 개정에서 소비지출은 서비스를 중심으로 하향됐고, 투자는 재고 쪽이 상향되고 고정투자는 하향됐으나 합계로는 올랐다. 수출은 올라가고 수입은 내려갔다. 민간 내수 최종 구매(real final sales to private domestic purchasers)는 5.5% 증가로, 2차 추정보다 0.3%포인트 낮다.</p><p>물가 지표로는 개인소비지출(PCE) 물가지수가 연율 2.2%, 식품·에너지를 뺀 PCE 물가지수가 2.6% 올라 둘 다 0.1%포인트 상향됐다. 소득 측면의 실질 국내총소득(GDI)은 4.6% 늘었고, GDP와 GDI의 평균은 4.4%다. 기업 이윤은 2천9억 달러 늘었다(2차 추정보다 52억 달러 하향).</p><p>산업별로는 정보 산업과 내구재 제조업이 성장에 가장 크게 기여했고 도매업이 가장 크게 깎았다. 50개 주와 워싱턴DC 모두 실질 GDP가 늘었으며 증가율은 노스다코타 8.8%부터 캔자스 1.3%까지다. 캘리포니아를 포함한 주별 수치는 BEA의 주별 표에서 확인할 수 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'BEA는 2026년 3분기 실질 GDP가 연율 4.3% 증가해 2차 추정과 같았다고 밝혔다. 소비는 하향, 수출은 상향됐고 PCE 물가는 2.2% 올랐다.', '/sites/lakoreatimes/photos/lkt-n3-ana-02.webp', null::timestamptz, array['GDP', '경제분석국', '국내총생산', '3분기', '경제지표']::text[], '• 확인할 점: 증가율은 모두 연율(분기 환산) 기준이다. 속보치 3.4%·2차 추정 4.3%·3차 추정 4.3%, 2분기 2.2%는 BEA 발표문 표기를 따랐다.
• 확인할 점: 항목별 수치(5.5%, PCE 2.2%·근원 2.6%, GDI 4.6%, 이윤 2천9억 달러 등)는 웹 도구가 발표문을 요약해 준 값이므로 발행 전 원문과 대조 권장.
• 확인할 점: 캘리포니아 GDP·개인소득 수치는 요약에 없어 쓰지 않았다. 주별 표를 열어 확인하면 추가할 수 있다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 특정 시설이 아니다.
• 원문(미 상무부 경제분석국(BEA) — GDP (Third Estimate), Industries, Corporate Profits, State GDP, and State Personal Income, 3rd Quarter 2026 (2026-12-23)): https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd-quarter-2026
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('lkt-analysis', 'in_review', '연준, 12월 FOMC 의사록 공개…금리 0.25%p 올려 4~4.25%, 12대 0 만장일치·물가 “높은 수준”', '<p>[LA Korea Times=David Oh 기자]&nbsp;연방준비제도(Fed)는 12월 30일 지난 8~9일 열린 연방공개시장위원회(FOMC) 회의 의사록을 공개했다. 위원회는 연방기금금리 목표 범위를 0.25%포인트 올려 4~4.25%로 정했고 표결은 12대 0이었다. 지급준비금 이자율은 4.15%, 1차 신용 금리는 4.25%로 12월 10일부터 적용됐다.</p><img src="/sites/lakoreatimes/photos/lkt-n3-ana-03.webp" alt="기둥이 늘어선 석조 공공 건물과 광장을 걷는 멀리 보이는 사람들"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 가상의 공공 건물이며 연준 건물이 아니다.</em></p><p>9일 성명은 경제활동이 강하게 늘고 있고 일자리 증가가 노동력 증가와 비슷한 속도이며 실업률이 거의 변하지 않았다고 평가했다. 물가는 “높은 수준(elevated)”이라고 표현했다. 의사록에는 10월까지 12개월 PCE 물가가 3.8%, 근원 PCE가 3.3% 올랐다고 적혀 있다.</p><p>의사록은 참석자 대부분이 물가를 2%로 되돌리는 진전이 멈췄다고 판단했고, 거의 모두가 물가 위험이 위쪽으로 기울어 있다고 봤다고 전한다. 두어 명은 0.5%포인트 인상을 선호했으나 0.25%포인트가 적절하다고 판단했고, 거의 모두는 각자의 기본 전망에서 추가 인상이 적절할 가능성이 크다고 말했다. 노동시장은 11월 실업률 4.0%, 최근 6개월 월평균 일자리 증가 약 6만 개로 정리됐다.</p><p>금리 변화는 신용카드·주택담보 변동금리·사업자 대출처럼 시장금리에 연동되는 상품의 이자와 예금 이자에 영향을 주는 항목이다. 다음 FOMC는 2027년 1월 26~27일이다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '연준은 12월 FOMC에서 금리를 0.25%p 올려 4~4.25%로 정했다고 의사록에서 밝혔다. 표결은 12대 0이었고 위원들은 물가를 높은 수준으로 평가했다.', '/sites/lakoreatimes/photos/lkt-n3-ana-03.webp', null::timestamptz, array['연준', 'FOMC', '기준금리', '의사록', '금리']::text[], '• 확인할 점: 금리·표결·이자율은 12월 9일 성명·12월 30일 공개 의사록 문구 기준. 의사록의 “대부분”“거의 모두”“두어 명”은 원문 표현을 옮긴 것이며 위원 개인별 견해는 쓰지 않았다.
• 확인할 점: 성명서·의사록 세부(지급준비금 이자율 4.15%, 1차 신용 금리 4.25%, 월평균 일자리 증가 약 6만 개 등)는 웹 도구 요약값이므로 발행 전 원문과 대조 권장.
• 확인할 점: 마지막 문단의 “금리 연동 상품” 설명은 일반 설명이며 특정 상품·이율을 말한 것이 아니다. 전망·권유는 쓰지 않았다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 연준 건물이 아니다.
• 원문(연방준비제도 — Federal Reserve issues FOMC statement (2026-12-09)): https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm
• 원문(연방준비제도 — Minutes of the Federal Open Market Committee, December 8-9, 2026 (2026-12-30 공개)): https://www.federalreserve.gov/monetarypolicy/fomcminutes20261209.htm
• 원문(연방준비제도 — FOMC meeting calendars and information): https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('lkt-weekly-economy', 'in_review', '신규 실업수당 청구 18만 1천 건으로 전주와 같아…12월 19일 주, 캘리포니아는 4만 3천여 건', '<p>[LA Korea Times=David Oh 기자]&nbsp;노동부는 12월 23일 주간 실업보험 청구 현황을 발표했다. 12월 19일로 끝난 주의 계절 조정 신규 청구(속보치)는 18만 1천 건으로 직전 주와 같았다. 최근 4주 이동평균은 18만 4,500건으로 2,500건 줄었다. 1년 전 같은 시기는 21만 5천 건이었다.</p><img src="/sites/lakoreatimes/photos/lkt-n3-ana-04.webp" alt="주방 식탁에서 노트북을 쓰는 사람의 손과 노트, 머그잔"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 구직·행정 절차를 하는 장면을 가상으로 표현했으며 기사 속 인물이 아니다.</em></p><p>계절 조정 전 신규 청구는 21만 8,957건으로 전주보다 10,517건(5.0%) 늘었다. 계절 요인이 예상한 증가폭(10,513건)과 거의 같았고, 1년 전 같은 주(26만 4,566건)보다는 적다. 12월 12일로 끝난 주의 계절 조정 재청구(계속 청구) 인원은 165만 2천 명으로 1만 9천 명 줄었고, 보험 가입자 대비 실업률은 1.1%였다.</p><p>캘리포니아는 계절 조정 전 신규 청구가 4만 3,157건으로 전주(3만 9,820건)보다 3,337건 늘었다. 앞선 12월 12일 주에는 캘리포니아가 전국에서 신규 청구가 가장 크게 줄어(1만 770건 감소) 눈에 띄었다. 12월 12일 주 캘리포니아의 계속 청구는 36만 7,656명이다. 12월 5일 주 기준 캘리포니아의 실업보험 이용률은 1.9%로 전국(1.1%)보다 높았다.</p><p>이 수치는 주 정부 실업보험 신청 건수이며 실업자 수 전체를 뜻하지 않는다. 캘리포니아 신청은 고용개발국(EDD)이 한국어를 포함한 여러 언어로 안내한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '노동부는 12월 19일 주 신규 실업수당 청구(계절 조정)가 18만 1천 건으로 전주와 같다고 밝혔다. 캘리포니아 계절 조정 전 청구는 4만 3,157건이다.', '/sites/lakoreatimes/photos/lkt-n3-ana-04.webp', null::timestamptz, array['실업수당', '실업보험', '노동부', '캘리포니아', '고용']::text[], '• 확인할 점: 수치는 노동부 고용훈련국 주간 보도자료(2026-12-23 08:30 ET 해제) 기준 속보치다. 이후 개정되었을 수 있다. 12월 30일 발표분(12월 26일 끝난 주)은 읽지 못해 쓰지 않았다. 발행 시점에 최신 주로 바꿀지 확인.
• 확인할 점: 12월 12일 주 캘리포니아 청구 감소 1만 770건과 12월 5일 주 실업보험 이용률 1.9%는 같은 보도자료 문구를 옮겼다. 캘리포니아 수치는 계절 조정 전 값이라 계절성(연말)이 포함돼 있다.
• 확인할 점: EDD 다국어 안내 문장은 같은 배치의 기존 기사(EDD 한국어 포함 14개 언어 안내)와 일치. 신청 절차는 쓰지 않았다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 기사 속 인물이 아니다.
• 원문(미 노동부 고용훈련국 — Unemployment Insurance Weekly Claims News Release (2026-12-23)): https://www.dol.gov/ui/data.pdf
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('lkt-weekly-economy', 'in_review', '미 연방 총부채 12월 29일 40조 8,990억 달러…회계연도 10~11월 적자 5,866억 달러, 재무부 자료', '<p>[LA Korea Times=David Oh 기자]&nbsp;재무부 재정 데이터(Fiscal Data)의 ‘일일 국가부채(Debt to the Penny)’에 따르면 12월 29일 연방정부 총부채는 약 40조 8,990억 달러다. 이 가운데 민간 등이 보유한 부채(public debt held by the public)가 약 33조 780억 달러, 정부 기관 간 보유분이 약 7조 8,210억 달러다. 12월 24일 약 40조 8,670억 달러, 12월 28일 약 40조 9,140억 달러였다.</p><img src="/sites/lakoreatimes/photos/lkt-n3-ana-05.webp" alt="계산기와 서류 더미, 머그잔이 놓인 사무 책상"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 재정·가계부 서류를 가상으로 표현했으며 실제 문서가 아니다.</em></p><p>월별 재무부 보고서(Monthly Treasury Statement)로 보면 2027회계연도(2026년 10월 시작) 첫 두 달 수입은 약 7,260억 달러, 지출은 약 1조 3,127억 달러, 적자는 약 5,866억 달러다. 지난 회계연도 같은 기간은 수입 약 7,404억 달러, 지출 약 1조 1,980억 달러, 적자 약 4,576억 달러였다. 11월 한 달만 보면 수입 약 3,571억 달러, 지출 약 5,397억 달러, 적자 약 1,826억 달러다(지난해 11월 적자는 약 1,733억 달러).</p><p>9월 30일에 끝난 2026회계연도 전체는 수입 약 5조 4,033억 달러, 지출 약 7조 3,917억 달러, 적자 약 1조 9,883억 달러로 기록돼 있다. 재무부는 일일 부채를 매일, 월별 보고서를 매달 갱신한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '재무부 자료로 12월 29일 연방 총부채는 약 40조 8,990억 달러다. 2027회계연도 10~11월 적자는 약 5,866억 달러로 지난해 같은 기간 약 4,576억 달러였다.', '/sites/lakoreatimes/photos/lkt-n3-ana-05.webp', null::timestamptz, array['연방부채', '재무부', '재정적자', '예산', '재정']::text[], '• 확인할 점: 부채 수치는 Debt to the Penny API(최신 기록일 2026-12-29), 수입·지출·적자는 월별 재무부 보고서(MTS) 11월분 표 값을 합산·반올림했다. 모든 달러 값은 10억 달러 단위로 반올림.
• 확인할 점: 10~11월 비교는 이 데이터셋의 ‘올해 누계 vs 지난해 같은 기간’ 값이다(수입 7,260억·지출 1조 3,127억·적자 5,866억 대 7,404억·1조 1,980억·4,576억). 계산 과정에서 합산 확인함.
• 확인할 점: 의회예산국(CBO) 월간 예산 검토는 접속이 막혀 쓰지 않았다. 출처가 다르므로 CBO 수치와 섞지 않았다.
• 확인할 점: 12월 말 기준 일일 부채는 매일 바뀐다. 발행 시점에 최신 값으로 바꿀지 확인.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 실제 문서가 아니다.
• 원문(미 재무부 재정서비스국 — Debt to the Penny (2026-12-29 기록)): https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/
• 원문(미 재무부 재정서비스국 — Monthly Treasury Statement (2026년 11월분)): https://fiscaldata.treasury.gov/datasets/monthly-treasury-statement/
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('lkt-weekly-economy', 'in_review', '10월 미국 상품·서비스 무역적자 1,203억 달러, 한 달 새 157억 달러 늘어…수입 5.8% 증가', '<p>[LA Korea Times=David Oh 기자]&nbsp;상무부 경제분석국(BEA)과 센서스국은 12월 8일 2026년 10월 국제무역 통계를 발표했다. 10월 상품·서비스 무역적자는 1,203억 달러로 9월(수정치 1,045억 달러)보다 157억 달러 늘었다. 수출은 3,314억 달러로 91억 달러(2.8%), 수입은 4,516억 달러로 248억 달러(5.8%) 증가했다.</p><img src="/sites/lakoreatimes/photos/lkt-n3-ana-06.webp" alt="새벽 항구의 컨테이너 더미와 크레인"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 항만 컨테이너 터미널을 가상으로 표현했으며 특정 항만이 아니다.</em></p><p>상품 적자는 146억 달러 늘어 1,503억 달러, 서비스 흑자는 12억 달러 줄어 300억 달러가 됐다. 수입이 늘어난 품목은 자본재가 145억 달러로 가장 크고, 컴퓨터 부속품 68억 달러와 반도체 22억 달러가 포함된다. 산업 원자재 수입은 46억 달러 늘었고 원유 18억 달러, 구리 12억 달러가 들어 있다. 산업 원자재 수출도 50억 달러 늘었으며 원유가 20억 달러다. 의약품 수출은 13억 달러 늘었다.</p><p>최근 3개월 평균 적자는 1,100억 달러로 105억 달러 늘었다. 올해 10월까지 누계 적자는 지난해 같은 기간보다 103억 달러(1.3%) 줄었다. 국가별 상품(센서스 기준) 적자는 베트남 337억 달러, 멕시코 277억 달러, 대만 253억 달러 순으로 컸고, 흑자가 가장 큰 곳은 네덜란드 78억 달러다. 11월분은 2027년 1월 7일 발표된다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'BEA는 10월 미국 상품·서비스 무역적자가 1,203억 달러로 전월보다 157억 달러 늘었다고 발표했다. 수출은 2.8%, 수입은 5.8% 증가했다.', '/sites/lakoreatimes/photos/lkt-n3-ana-06.webp', null::timestamptz, array['무역적자', '국제무역', '경제분석국', '수입', '수출']::text[], '• 확인할 점: 수치는 BEA·센서스국 공동 발표문(2026-12-08) 기준이며 계절 조정 값이다. 9월 수치는 수정치. 11월분(2027-01-07 발표) 이후에는 최신 수치로 바꿀지 확인.
• 확인할 점: 수치는 웹 도구가 발표문을 요약해 준 값이므로 발행 전 원문과 대조 권장. 한국과의 교역 수치는 확인하지 못해 쓰지 않았다.
• 확인할 점: 항만·물류 업계 영향이나 관세 평가는 쓰지 않았다(원문에 없음).
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 특정 항만이 아니다.
• 원문(미 상무부 경제분석국(BEA)·센서스국 — U.S. International Trade in Goods and Services, October 2026 (2026-12-08)): https://www.bea.gov/news/2026/us-international-trade-goods-and-services-october-2026
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명) — 분석 3건·주간 경제 분석 3건(승인 대기)이 나와야 한다. 0건이면 매체에 해당 slug 카테고리가 없는 것
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug in ('lkt-analysis', 'lkt-weekly-economy') and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n3-ana-%'
group by 1, 2, 3 order by 1;

-- 확인 (제목·사진·AI 메모 유무)
select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug in ('lkt-analysis', 'lkt-weekly-economy') and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n3-ana-%'
order by a.thumbnail_url;
