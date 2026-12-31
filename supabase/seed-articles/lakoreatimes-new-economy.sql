-- LA korea times: 경제 섹션 추가 기사 8건 (승인대기, 한글) — LA 한인에게 유용한 환급·지원·할인 프로그램을 공공기관 공식 안내를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체 id 72bb5531-db9f-4361-866f-b7ec35326ca6 (LA korea times), 카테고리 slug 'economy'. 이 매체에 economy 카테고리가 없으면 기사가 들어가지 않는다 (맨 아래 확인용 select 로 확인)
--   · 기자명: 편집장 David Oh. 본문 첫머리 [LA korea times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 → 관리자 → 총관리자 계정, 모두 없으면 null). 기자명은 어느 경우나 David Oh
--   · 상태는 모두 in_review(승인 대기), published_at 비움 — 발행은 편집장이 한다
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-nw-eco-01.webp ~ lkt-nw-eco-08.webp. 8장 모두 AI로 생성한 설명용 이미지(힉스필드, 대표님 허용·이번만)이며 캡션에 실제 사진이 아님을 밝혔다
--   · 기사마다 확인할 점·원문 주소·이용 조건을 AI 메모(편집 메모)에 남겼다. 세금·이민 관련은 AI 점검이며 법률·세무 자문이 아니다
--   · 작성 기준일 2026-12-31. 금액·소득 기준·접수 상태는 원문 페이지 기준이므로 발행 전에 다시 확인

with ctx as (
  select o.id as outlet_id,
         coalesce(
           (select p.id from profiles p where trim(p.full_name) = 'David Oh' order by (p.outlet_id = o.id) desc nulls last, p.created_at limit 1),
           (select p.id from profiles p where p.outlet_id = o.id and p.role = 'editor' order by p.created_at limit 1),
           (select p.id from profiles p where p.outlet_id = o.id and p.role = 'admin' order by p.created_at limit 1),
           (select p.id from profiles p where (to_jsonb(p) ->> 'is_super') = 'true' order by p.created_at limit 1)
         ) as author_id
  from outlets o where o.id = '72bb5531-db9f-4361-866f-b7ec35326ca6'
)
insert into articles (outlet_id, category_id, author_id, title, body, excerpt, thumbnail_url, status, published_at, tags, byline, ai_notes)
select ctx.outlet_id, c.id, ctx.author_id, v.title, v.body, v.excerpt, v.thumb, 'in_review'::article_status, v.published_at, v.tags, 'David Oh', v.notes
from ctx
cross join (values
  ('캘리포니아 근로소득·영유아 세액공제, 신고해야 환급받는다', '<p>[LA korea times=David Oh 기자]&nbsp;캘리포니아 조세청(FTB)은 소득이 낮은 근로 가구가 주 소득세 신고로 받을 수 있는 캘리포니아 근로소득 세액공제(CalEITC)와 영유아 세액공제(YCTC)를 안내하고 있다. 두 공제 모두 세금을 줄이거나 현금으로 돌려받을 수 있지만 주 소득세 신고를 해야 청구된다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-01.webp" alt="가정에서 세금 서류를 정리하는 모습(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 가정에서 세금 서류를 정리하는 모습을 가상으로 표현했다.</em></p><p>FTB에 따르면 2026 과세연도 CalEITC는 연 소득 3만 4050달러 이하 근로 가구나 개인에게 최대 3878달러까지 나올 수 있다. YCTC는 신고 1건당 최대 1229달러이며, 해당 연도 말 기준 6세 미만 자녀가 있고 CalEITC 요건을 충족해야 한다. 2022 과세연도부터는 근로소득이 없어도 되지만, 총 순손실이 3만 6852달러를 넘지 않는 등 나머지 요건을 갖춰야 한다.</p><p>청구는 FTB 3514 양식(전자신고는 신고 프로그램 안내)으로 한다. CalEITC는 최대 4개 과세연도 전까지 신고 또는 수정신고로 소급해 받을 수 있고, YCTC는 2022 과세연도 이후분을 신고·수정신고로 청구할 수 있다. 2026 양식은 FTB 페이지에 아직 &#39;준비 중&#39;으로 표시돼 있다.</p><p>FTB 사이트에는 자격을 계산해 보는 EITC 계산기가 있다. FTB는 구글 번역 기능을 제공하지만 영어 페이지가 공식 기준이라고 밝혔다. 이 기사는 AI 점검이며 법률·세무 자문이 아니다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'FTB는 CalEITC를 연 소득 3만 4050달러 이하 가구에 최대 3878달러, YCTC를 6세 미만 자녀가 있는 가구에 최대 1229달러(2026 과세연도)로 안내했다. 주 소득세 신고가 필요하다.', '/sites/lakoreatimes/photos/lkt-nw-eco-01.webp', null::timestamptz, array['캘리포니아', '세액공제', 'CalEITC', '영유아세액공제', '세금신고']::text[], '• 확인할 점: 금액·소득 상한(3,878달러·34,050달러·1,229달러·순손실 36,852달러)은 FTB 페이지 문구 그대로(2026 과세연도 표기). 신고 시점(2027년)과 2026 양식 공개 여부는 발행 시점에 FTB 페이지에서 다시 확인.
• 확인할 점: CalEITC의 세부 자격(자녀 수별 금액, 투자소득 한도, 납세자 번호 요건)은 원문에서 읽지 않아 쓰지 않았다.
• 확인할 점: 소급 청구 기간은 CalEITC 최대 4개 과세연도, YCTC는 2022 과세연도 이후라는 원문 표현을 옮겼다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 기사 속 인물이 아니다.
• 원문(캘리포니아 조세청(FTB) — Earned Income Tax Credit (2026-12-07 갱신 표기)): https://www.ftb.ca.gov/file/personal/credits/california-earned-income-tax-credit.html
• 원문(캘리포니아 조세청(FTB) — Young Child Tax Credit (2026-12-09 갱신 표기)): https://www.ftb.ca.gov/file/personal/credits/young-child-tax-credit.html
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 세금·이민 관련은 AI 점검이며 법률·세무 자문 아님
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('IRS 무료 세금 신고 도움 VITA, 연 소득 7만 244달러 안팎까지', '<p>[LA korea times=David Oh 기자]&nbsp;미 국세청(IRS)은 자원봉사자가 기본 세금 신고서를 무료로 작성해 주는 VITA(Volunteer Income Tax Assistance)와 60세 이상 대상 TCE(Tax Counseling for the Elderly) 프로그램을 안내하고 있다. 연방·주 소득세 신고를 돈 들이지 않고 맡길 수 있는 방법이다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-02.webp" alt="지역 센터에서 세금 신고 상담을 하는 모습(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 지역 센터에서 세금 신고를 돕는 장면을 가상으로 표현했다.</em></p><p>IRS는 VITA가 약 50년 넘게 운영돼 왔다고 밝혔다. 프로그램 전체의 소득 상한은 없고 사이트마다 따로 정할 수 있다. 대체로 근로소득 세액공제(EITC) 소득 기준에 해당하는 납세자를 중심으로 하며, 연 소득이 대략 7만 244달러 이하인 사람, 장애인, 영어가 제한적인 납세자를 포함해 많은 사이트가 도움을 준다고 설명했다.</p><p>TCE는 특히 60세 이상을 대상으로 연금과 은퇴 관련 문의에 대응한다. 대부분의 TCE 사이트는 AARP 재단의 Tax-Aide 프로그램이 운영한다. 상담을 맡는 자원봉사자는 IRS 기준의 세법 시험을 통과해야 하고, 신고 전 모든 서류는 품질 검토를 거친다.</p><p>방문 전에는 IRS의 &#39;가져갈 서류&#39; 안내(Publication 3676-B)를 확인하는 것이 좋다. 사이트별 제공 서비스가 다를 수 있다. 가까운 곳은 IRS 사이트의 위치 검색 도구나 800-906-9887(VITA/TCE), 888-227-7669(AARP Tax-Aide)로 찾을 수 있다. IRS 웹페이지는 한국어 화면 선택도 제공한다. 이 기사는 AI 점검이며 법률·세무 자문이 아니다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'IRS는 자원봉사자가 무료로 세금 신고서를 작성해 주는 VITA·TCE 프로그램을 운영한다. 소득이 대략 7만 244달러 이하이거나 장애인, 영어가 제한적인 납세자, 60세 이상이 주요 대상이다.', '/sites/lakoreatimes/photos/lkt-nw-eco-02.webp', null::timestamptz, array['세금신고', 'VITA', 'IRS', '무료세금신고', 'TCE']::text[], '• 확인할 점: ‘7만 244달러’는 IRS 페이지의 ‘generally make about $70,244 or less’ 표현을 그대로 옮긴 것. 사이트별 기준이 다를 수 있고 신고 연도별로 바뀌므로 발행 시점에 확인.
• 확인할 점: 전화번호 두 개(800-906-9887, 888-227-7669)는 원문 기준. 운영 시기(1~4월 신고 시즌)와 LA 지역 사이트는 원문에 없어 쓰지 않았다.
• 확인할 점: 한국어 지원은 IRS 페이지 상단의 언어 선택(한국어)만 확인. VITA 사이트의 한국어 통역 가능 여부는 원문에 없어 쓰지 않았다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이며 실제 VITA 사이트가 아니다.
• 원문(미 국세청(IRS) — Free tax return preparation for qualifying taxpayers): https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 세금·이민 관련은 AI 점검이며 법률·세무 자문 아님
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('LADWP 저소득 요금 할인 EZ-SAVE, 4인 가구 연 소득 6만 6000달러까지', '<p>[LA korea times=David Oh 기자]&nbsp;LA 수도전력국(LADWP)은 소득 기준을 충족하는 고객의 수도·전기 요금을 줄여 주는 EZ-SAVE 프로그램을 운영하고 있다. LADWP는 2026년 7월 1일부터 적용되는 소득 기준을 공개했다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-03.webp" alt="책상 위의 공과금 우편물과 선풍기(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 공과금 우편물을 살펴보는 모습을 가상으로 표현했다.</em></p><p>연간 총소득 상한은 1~2인 가구 4만 3280달러, 3인 가구 5만 4640달러, 4인 가구 6만 6000달러, 5인 가구 7만 7360달러다. 7인은 10만 80달러, 8인은 11만 1440달러이고, 8인을 넘으면 1인당 1만 1360달러를 더한다. 소득에는 급여·팁뿐 아니라 양육비·연금·정부 혜택 등 가구원 모두의 수입이 들어간다.</p><p>신청 때 소득 증빙은 내지 않아도 되지만 등록 뒤 자격을 다시 확인할 수 있다. EZ-SAVE에 가입하면 에어컨 두 대 구입 때 최대 275달러 즉시 할인(Cool LA), 중고 전기차 구입 때 최대 4000달러 리베이트, 저소득 에너지 지원(LIHEAP)도 함께 알아볼 수 있다.</p><p>신청서는 우편이나 팩스로 보낼 수 있다. 온라인 신청은 현재 이용할 수 없다고 안내돼 있다. 문의는 1-800-DIAL-DWP(1-800-342-5397)로 할 수 있다. 가입 자격과 혜택은 바뀔 수 있어 LADWP 페이지에서 확인해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LADWP는 소득 기준을 충족하는 고객의 수도·전기 요금을 줄여 주는 EZ-SAVE를 안내했다. 2026년 7월 기준 4인 가구 연 소득 상한은 6만 6000달러다.', '/sites/lakoreatimes/photos/lkt-nw-eco-03.webp', null::timestamptz, array['LADWP', 'EZ-SAVE', '요금할인', 'LA', '저소득지원']::text[], '• 확인할 점: 소득표(1~8인, 추가 인당 11,360달러)는 LADWP 페이지의 ‘Effective July 1, 2026’ 표 기준. 이후 개정 여부는 발행 시점에 확인.
• 확인할 점: 요금 할인 폭(몇 %)은 원문에서 확인하지 못해 쓰지 않았다. Cool LA(최대 275달러)·중고 전기차(최대 4,000달러)·LIHEAP은 원문의 연계 프로그램 설명.
• 확인할 점: ‘온라인 신청 현재 이용 불가’는 원문 표시. 발행 시점에 다시 열렸는지 확인. 한국어 신청서·통역 안내는 원문에서 확인하지 못했다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이다.
• 원문(LA 수도전력국(LADWP) — EZ-SAVE Program): https://www.ladwp.com/residential-services/assistance-programs/ez-save-program
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('LA 저소득 가구 냉난방비 지원 LIHEAP, 최대 1500달러', '<p>[LA korea times=David Oh 기자]&nbsp;캘리포니아주가 운영하는 저소득 가구 에너지 지원 프로그램(LIHEAP)으로 냉난방 요금을 지원받을 수 있다. LADWP 안내에 따르면 지원액은 최대 1500달러이고, 요금 체납으로 단전 위기에 처한 긴급 상황에도 쓸 수 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-04.webp" alt="에어컨이 설치된 LA 주택가(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 냉방기가 달린 LA 주택가를 가상으로 표현했다.</em></p><p>신청자는 만 18세 이상으로 사회보장번호가 있어야 한다. 고지서에 이름이 없어도 가구원 누구나 신청할 수 있다. 2026년 월 소득 상한은 1인 3331.66달러, 4인 6407.16달러, 10인 9226.25달러다. 10인을 넘으면 1인당 192.21달러를 더한다. 지원액은 달라지므로 접수 기관에 문의해야 한다.</p><p>가구당 프로그램 연도에 한 번 신청할 수 있다. LADWP는 이 지원금이 세금 대상이 아니며 다른 복지 혜택이나 공적부담(public charge) 판단에 영향을 주지 않는다고 설명했다. 실내 단열 같은 주택 에너지 효율 공사도 신청할 수 있다.</p><p>신청은 지역 접수 기관에서 한다. 샌퍼낸도밸리·북동 LA·동 LA는 마라빌라(Maravilla) 323-721-4162, 서부·중부·남부 LA는 PACE 213-989-3177이다. 이민 관련 문의는 주 정부가 안내하는 법률 단체에 문의할 수 있다. 이 기사는 AI 점검이며 법률·세무 자문이 아니다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LADWP 안내에 따르면 LIHEAP은 소득 기준을 충족하는 가구의 냉난방 요금을 최대 1500달러까지 지원한다. 가구당 프로그램 연도에 한 번 신청한다.', '/sites/lakoreatimes/photos/lkt-nw-eco-04.webp', null::timestamptz, array['LIHEAP', '에너지지원', 'LA', '저소득지원', '냉난방비']::text[], '• 확인할 점: 소득표(2026)·최대 1,500달러·신청 요건은 LADWP LIHEAP 안내 페이지 기준. 프로그램 연도는 접수 기관마다 달라 신청 가능 시기는 원문에 없어 쓰지 않았다.
• 확인할 점: 원문이 LIHEAP을 ‘State of CA program’으로 소개하고 csd.ca.gov/energybills 를 안내하나, 이 기사는 LADWP 페이지만 읽었다. 주 담당 부서 이름은 쓰지 않았다.
• 확인할 점: 공적부담·세금 관련 문장은 원문 FAQ를 옮긴 것으로 이민 자문이 아니다.
• 확인할 점: 한국어 신청 지원 여부는 원문에서 확인하지 못했다. 사진은 AI가 만든 설명용 이미지이다.
• 원문(LA 수도전력국(LADWP) — Low Income Home Energy Assistance Program (LIHEAP)): https://www.ladwp.com/residential-services/assistance-programs/low-income-home-energy-assistance-program-liheap
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 세금·이민 관련은 AI 점검이며 법률·세무 자문 아님
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('LADWP 중고 전기차 리베이트, 최대 4000달러…구매 전 확인', '<p>[LA korea times=David Oh 기자]&nbsp;LA 수도전력국(LADWP)은 중고 전기차나 플러그인 하이브리드를 구입하는 고객에게 최대 4000달러까지 주는 리베이트를 운영하고 있다. LADWP는 구매 전에 자격을 확인하라고 권했다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-05.webp" alt="충전 케이블을 꽂은 소형 전기차(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 주택 진입로에서 충전 중인 소형 전기차를 가상으로 표현했다.</em></p><p>주 거주지에 LADWP 전기가 들어오는 고객은 누구나 최대 1500달러를 받을 수 있다. EZ-SAVE나 시니어·장애인 라이프라인(Lifeline) 요금 지원에 가입한 가구는 구입 당시 가입 상태라면 최대 4000달러까지 가능하다. 계정 명의자가 아니어도 되지만 차량 등록 주소가 같아야 한다.</p><p>차량은 신청 연도보다 2~8년 된 대상 모델이어야 한다. 2027년에 신청하면 2019~2025년식이다. 구입 후 12개월 안에 신청해야 하고, 지급은 약 120일 걸린다. 한 사람이 한 번만 받을 수 있고 한 차량에는 리베이트가 최대 두 번 나가며, 두 번째는 첫 지급 뒤 24개월이 지나야 한다. 예산은 선착순이다.</p><p>신청서(PDF)는 이메일이나 우편으로 낸다. 차량 등록증 또는 소유권증서, 구매 증빙, 거주 증빙이 필요하다. 구입 전 문의는 (866) 484-0433, PluginLA@ladwp.com이다. 이 프로그램은 캘리포니아 첫 전기차(MyFirstEV) 프로그램과 함께 쓸 수 있다고 LADWP가 안내했다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LADWP 고객은 중고 전기차·플러그인 하이브리드 구입 때 최대 1500달러, EZ-SAVE·라이프라인 가구는 최대 4000달러 리베이트를 신청할 수 있다. 구입 후 12개월 안에 신청해야 한다.', '/sites/lakoreatimes/photos/lkt-nw-eco-05.webp', null::timestamptz, array['LADWP', '전기차', '리베이트', '중고차', 'LA']::text[], '• 확인할 점: 금액(1,500달러·4,000달러), 신청 기한 12개월, 차령 2~8년, 약 120일은 LADWP 페이지 기준. 예산 소진 여부는 원문에 ‘first-come, first-served’ 표시만 있어 발행 시점에 확인.
• 확인할 점: 대상 모델 목록(approved vehicles)은 읽지 않았다. 구입 전 LADWP 목록과 Used EV Rebate Issued List 확인 필요.
• 확인할 점: MyFirstEV는 원문의 한 줄 언급만 옮겼다. 연방·주 전기차 세액공제 변경은 이 기사에서 다루지 않았다.
• 확인할 점: 한국어 지원은 원문에서 확인하지 못했다. 사진은 AI가 만든 설명용 이미지로 실제 차량·주택이 아니다.
• 원문(LA 수도전력국(LADWP) — Used Electric Vehicle Rebate Program): https://www.ladwp.com/residential-services/programs-and-rebates-residential/electric-vehicles/used-electric-vehicle-rebate-program
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('샌퍼낸도밸리 주택 히트펌프 인센티브, 11월 2일부터 접수', '<p>[LA korea times=David Oh 기자]&nbsp;알리소캐니언 가스 저장시설 영향을 받은 샌퍼낸도밸리 주민은 히트펌프 같은 전기 가전 설치 인센티브를 받을 수 있게 됐다. 주 청정난방 사업 TECH Clean California는 11월 2일부터 이 지역 단독주택 인센티브를 열었다고 밝혔다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-06.webp" alt="주택 옆에 히트펌프 실외기를 설치하는 작업자(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 주택 옆에 실외기를 설치하는 작업을 가상으로 표현했다.</em></p><p>대상은 알리소캐니언 우선 지역 우편번호의 단독주택이다. 91303~91309, 91311~91313, 91324~91330, 91343·91344, 91401~91413 등 여러 지역이 포함돼 있어 전체 목록은 원문에서 확인해야 한다. 고객은 고객 확인 포털에서 먼저 자격을 확인받고 확인 코드를 받아 사업에 등록된 시공업체에 전달한다.</p><p>코드가 &#39;MR&#39;로 시작하면 일반 시장 인센티브, &#39;IQ&#39;이면 소득 기준 인센티브다. 소득 기준은 LA카운티 지역 중위소득의 80% 미만으로 1인 9만 3300달러, 4인 13만 3250달러, 8인 17만 5900달러다. 소득 확인은 영업일 7일 안에 끝난다. 시공업체가 예산을 예약해야 자금이 확보되고, 확인만으로는 예약이 되지 않는다.</p><p>설치와 허가 종결까지 예약 승인 뒤 120일이 주어진다. 사업 약관은 한국어로도 제공된다. 연방 지원 HEEHRA 리베이트는 단독주택 부문이 2월 24일부로 전부 예약돼 새 접수를 받지 않는다. 금액은 장비별로 달라 이 기사에 쓰지 않았다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'TECH Clean California는 11월 2일부터 알리소캐니언 영향권인 샌퍼낸도밸리 단독주택의 히트펌프 인센티브를 열었다. 고객 확인 포털에서 자격을 확인받고 등록 시공업체를 통해 신청한다.', '/sites/lakoreatimes/photos/lkt-nw-eco-06.webp', null::timestamptz, array['샌퍼낸도밸리', '히트펌프', '인센티브', 'TECH', '주택']::text[], '• 확인할 점: 개시일(2026-11-02), 우편번호 목록, 80% AMI 한도(1인 93,300달러~8인 175,900달러)는 TECH 페이지 기준. 우편번호는 본문에 일부만 줄여 썼으니 전체 목록 확인.
• 확인할 점: 장비별 인센티브 금액·예산 잔액은 원문에서 읽지 않아 쓰지 않았다(Incentive Budget Report ‘coming soon’ 표시). 발행 시점에 예산이 남았는지 확인.
• 확인할 점: 원문은 ‘Aliso Canyon Gas storage facility 영향 지역’이라고만 해 사고 경위는 쓰지 않았다.
• 확인할 점: HEEHRA는 TECH 사이트 기준(단독주택 2026-02-24, 다가구 2026-09-01 전부 예약). 약관 한국어본 제공은 원문 링크(Korean) 확인.
• 원문(TECH Clean California — San Fernando Valley Residential Customers (2026-11-02)): https://techcleanca.com/incentives/sanfernandovalley/san-fernando-valley-residential-customers/
• 원문(TECH Clean California — Incentives (HEEHRA 예약 현황)): https://techcleanca.com/incentives/
• 이용 조건: 글 — 공공 지원 사업 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('LADWP 잔디 교체 리베이트, 제곱피트당 5달러…시공 전 승인 필수', '<p>[LA korea times=David Oh 기자]&nbsp;LA 수도전력국(LADWP)은 남가주 수자원공사(MWD)의 SoCal Water$mart 프로그램과 함께 주택 잔디를 물을 적게 쓰는 조경으로 바꾸는 고객에게 리베이트를 주고 있다. 주택 고객은 제곱피트당 5달러다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-07.webp" alt="가뭄에 강한 식물로 꾸민 주택 앞마당(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 가뭄에 강한 식물로 꾸민 앞마당을 가상으로 표현했다.</em></p><p>5달러는 LADWP 3달러와 MWD 2달러를 합친 금액이다. 대상 면적은 250~5000제곱피트이고 최대 2만 5000달러까지 받을 수 있다. 신청은 SoCal Water$mart 사이트에서 온라인으로만 받는다. 금액은 언제든 바뀔 수 있고 신청이 승인되는 시점의 예산에 따른다.</p><p>반드시 공사 전에 사전 승인을 받아야 한다. 사진 5장 이상, LADWP 요금서 첫 장, 면적 실측, 조경 계획을 내야 하며 승인 뒤 6개월 안에 공사를 마치고 완료 사진을 올린다. 리베이트가 나가기 전 심사나 현장 점검이 있을 수 있고, 바꾼 면적은 5년간 프로그램 요건을 지켜야 한다.</p><p>LADWP는 식물 심기에 가장 좋은 시기가 10월~3월이라고 안내했다. 소득 기준 무료 조경 사업인 LEAP은 신청이 몰려 새 접수를 닫았다. 한국어 안내는 원문에서 확인하지 못했으니 영어 페이지를 확인해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LADWP는 MWD와 함께 주택 잔디 교체에 제곱피트당 5달러, 최대 2만 5000달러까지 리베이트를 준다. 공사 전에 사전 승인을 받아야 한다.', '/sites/lakoreatimes/photos/lkt-nw-eco-07.webp', null::timestamptz, array['LADWP', '잔디교체', '리베이트', '물절약', 'LA']::text[], '• 확인할 점: 5달러(LADWP 3달러+MWD 2달러)·250~5,000제곱피트·최대 25,000달러·6개월·5년 유지는 LADWP 페이지 기준. 리베이트는 ‘subject to change and availability’로 표시돼 발행 시점에 예산을 확인.
• 확인할 점: 상업·다가구·공공기관 금액은 이 기사에서 뺐다. 주차장 앞 공유지(parkway) 리베이트는 읽지 않았다.
• 확인할 점: LEAP(무료 조경) ‘현재 신청 마감’은 원문 표시. 한국어 지원은 확인하지 못했다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지로 실제 시공 사례가 아니다.
• 원문(LA 수도전력국(LADWP) — Turf Replacement Rebate): https://www.ladwp.com/landscaping
• 원문(LA 수도전력국(LADWP) — Landscape Efficiency Assistance Program): https://www.ladwp.com/residential-services/programs-and-rebates-residential/landscape-efficiency-assistance-program
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(in_review), 2026-12-31 작성'),
  ('IRS 무료 전자신고 Free File, 내년 1월 다시 열린다는 안내', '<p>[LA korea times=David Oh 기자]&nbsp;미 국세청(IRS)은 무료 전자신고 프로그램 Free File이 올해 접수를 마쳤고 2027년 1월에 다시 확인하라고 안내했다. 현재 신청할 수는 없지만 다음 신고 시즌을 준비하는 납세자는 조건을 미리 살펴볼 수 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-eco-08.webp" alt="노트북으로 세금 신고를 하는 모습(AI 생성 이미지)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 집에서 온라인으로 세금을 신고하는 모습을 가상으로 표현했다.</em></p><p>IRS에 따르면 Free File은 두 가지 방식이다. 안내형 세금 소프트웨어는 조정총소득(AGI) 9만 5000달러 이하이거나 현역 군인인 17~85세가 대상이며, 참여 업체마다 소득·나이·거주 주 조건을 따로 둔다. 캘리포니아는 대상 주에 포함돼 있다. 이 방식은 연방 신고가 무료이고 일부 업체는 주 신고도 무료로 해 준다.</p><p>둘째인 Free File 작성용 서식(Fillable Forms)은 소득과 관계없이 쓸 수 있지만 직접 양식을 채워야 하고 계산 지원이 제한적이며 주 신고는 지원하지 않는다. IRS는 반드시 IRS.gov의 Free File 페이지를 거쳐 들어가야 무료 혜택이 적용되고, 업체 상업 사이트에서 바로 시작하면 받을 수 없다고 강조했다.</p><p>업체가 연방 신고 요건을 충족하지 못한다고 판단하거나 주 신고를 처리할 때는 요금을 받을 수 있다. 스페인어 신고는 지원하는 업체가 있다. 정확한 재개 날짜와 올해 소득 기준은 접수가 시작될 때 IRS 페이지에서 다시 확인해야 한다. 이 기사는 AI 점검이며 법률·세무 자문이 아니다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'IRS는 Free File이 올해 접수를 마쳤으며 2027년 1월에 다시 확인하라고 밝혔다. 안내형 소프트웨어는 AGI 9만 5000달러 이하, 작성용 서식은 소득 제한이 없다.', '/sites/lakoreatimes/photos/lkt-nw-eco-08.webp', null::timestamptz, array['세금신고', 'IRS', 'FreeFile', '무료신고', '2027년']::text[], '• 확인할 점: 이 프로그램은 현재 접수가 닫혀 있다(IRS 페이지 문구 ‘IRS Free File has closed. Please check back January 2027’). 재개 날짜는 원문에 없어 ‘2027년 1월에 다시 확인’으로만 썼다. 발행 시점(1월 이후)에 열렸는지 확인해 문구를 고칠 것.
• 확인할 점: 9만 5000달러(AGI)·17~85세·현역 군인 조건은 현재 페이지(올해 시즌) 기준. 내년 기준은 달라질 수 있다.
• 확인할 점: 한국어 지원은 확인하지 못했다(스페인어는 업체 EzTaxReturn 안내가 있으나 업체명은 쓰지 않음). IRS 페이지 상단 언어 선택에는 한국어가 있다.
• 확인할 점: 사진은 AI가 만든 설명용 이미지이다.
• 원문(미 국세청(IRS) — E-file: Do your taxes for free): https://www.irs.gov/filing/free-file-do-your-federal-taxes-for-free
• 이용 조건: 글 — 공공기관 자료를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 세금·이민 관련은 AI 점검이며 법률·세무 자문 아님
• 상태: 승인 대기(in_review), 2026-12-31 작성')
) as v(title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = 'economy'
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명)
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'economy'
group by 1, 2, 3 order by 1;
