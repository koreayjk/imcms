-- LA korea times: 사회 섹션 추가 기사 8건 (한글, 생활 혜택·지원·환급 안내) — 승인 대기(in_review), 발행은 편집장이 한다
-- Supabase SQL 에디터에서 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · LA메트로 LIFE, LADWP EZ-SAVE·무료 절수용품, LA카운티 DPSS CalFresh·DCBA 조정·압류 방지 상담, 캘리포니아 FTB CalEITC·CDPH WIC 공개 안내를 바탕으로 AI가 새로 쓴 기사
--     본문 끝에 AI 활용 표시. 기사마다 확인할 점·원문 주소·이용 조건을 AI 메모(ai_notes)에 남겼다
--   · 기자명: 편집장 David Oh. 본문 첫머리는 [LA korea times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 -> 관리자 -> 총관리자 계정. 기자명은 어느 경우나 David Oh)
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-nw-soc-01~08.webp — 8장 모두 AI 생성 이미지(힉스필드, 설명용, 이번 기사에 한해 대표님 허용). 캡션에 표시했다
--   · 승인 대기이므로 published_at 은 비워 둔다

with ctx as (
  select o.id as outlet_id,
         coalesce(
           (select p.id from profiles p where p.full_name = 'David Oh' order by (p.outlet_id = o.id) desc nulls last, p.created_at limit 1),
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
  ('society', 'in_review', 'LA 메트로 LIFE, 월 20회 무료 승차·가입 후 90일 무료', '<p>[LA korea times=David Oh 기자]&nbsp;LA — LA 메트로는 소득 조건을 충족하는 주민이 신청하면 메트로 버스·전철을 매달 20회 무료로 탈 수 있는 ''LIFE 프로그램''을 운영하고 있다고 홈페이지에서 안내했다. 처음 가입하면 90일 동안은 메트로와 참여 교통기관 16곳을 횟수 제한 없이 무료로 이용할 수 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-01.webp" alt="LA 지역 도로변 정류장에서 전철과 버스가 승객을 태우는 모습(AI로 생성한 설명용 이미지, 실제 장면 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): LA 지역 도로변 정류장에서 전철과 버스가 승객을 태우는 모습</em></p><p>자격은 EBT 카드(CalFresh) 소지, 메디칼 수혜, SSI·일반구호 등 공적 지원 수급 가운데 하나에 해당하거나 가구 소득이 기준 이하이면 된다. 소득 기준은 1인 가구 연 5만 8,300달러, 2인 6만 6,650달러, 3인 7만 4,950달러, 4인 8만 3,300달러 이하이고, 한 명이 늘 때마다 6,650달러가 더해진다.</p><p>90일이 지나면 월 20회 무료 승차 또는 다른 LA카운티 교통기관의 할인 패스 중에서 고른다. 20회는 탑승 횟수 기준이며 2시간 무료 환승은 횟수에 포함되지 않는다. 쓰지 않은 횟수는 다음 달로 넘어가고, 노인·장애인·학생용 할인 TAP 카드와도 함께 쓸 수 있다.</p><p>온라인 신청은 10분 안팎이면 끝난다고 한다. 메트로 고객센터나 지역 가입 행사에서 직접 신청할 수도 있고, 종이 신청서는 LIFE 프로그램 이메일(lifeinfo@metro.net)로 요청하면 스페인어 등 다른 언어판을 받을 수 있다. 한국어판 제공 여부는 원문에 나와 있지 않아 문의가 필요하다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LA 메트로의 LIFE 프로그램은 소득 조건을 충족하면 월 20회 무료 승차를 제공하고, 처음 가입한 뒤 90일은 횟수 제한 없이 무료로 탈 수 있게 한다.', '/sites/lakoreatimes/photos/lkt-nw-soc-01.webp', null::timestamptz, array['대중교통','LA 메트로','LIFE 프로그램','교통비 할인','LA카운티']::text[], '• 확인할 점: 원문 페이지에 게시일이 없어 2026-12-30 접속 시점 내용이다. 소득 기준·혜택은 발행 직전 metro.net 에서 다시 확인할 것.
• 확인할 점: 원문에 한국어 신청서·한국어 상담 안내는 없다(스페인어 등 ''다른 언어'' 신청서 제공만 명시). 기사에도 확인되지 않았다고 썼다. 지원 사무소 IILA(International Institute of LA) 전화·주소는 기사에 넣지 않았다.
• 확인할 점: ''South LA·Pomona 우편번호 거주자 6개월 추가 무료''와 교통기관별 할인 금액(월 패스 24달러 할인 등)은 분량상 뺐다.
• 확인할 점: 문의 전화(LIFE 213-922-2378)는 광고성 오해를 피하려고 본문에서 뺐다.
• 원문(LA 메트로 — LIFE Program (2026-12-30 접속)): https://www.metro.net/riding/life-program/
• 이용 조건: 글 — 공공기관 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 장면이 아니며 캡션에 그렇게 밝혔다
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님'),
  ('society', 'in_review', 'LADWP, 절수 샤워헤드·수도꼭지 에어레이터 무료 제공…변기 누수 확인 정제도', '<p>[LA korea times=David Oh 기자]&nbsp;LA — LA 수도전력국(LADWP)은 고객에게 절수 샤워헤드와 수도꼭지 에어레이터를 무료로 나눠 주고 있다고 홈페이지에서 안내했다. 변기 물 새는 곳을 찾는 데 쓰는 누수 확인용 염료 정제도 제공 품목에 들어 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-03.webp" alt="욕실 세면대 옆에서 절수 샤워헤드와 수도꼭지 에어레이터를 살펴보는 손(AI로 생성한 설명용 이미지, 실제 사진 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 욕실 세면대 옆에서 절수 샤워헤드와 수도꼭지 에어레이터를 살펴보는 손</em></p><p>LADWP에 따르면 캘리포니아에서 파는 표준 샤워헤드는 분당 1.8갤런을 쓰는데, 무료로 주는 샤워헤드는 분당 1.5갤런 제품이다. 한 해 5,300갤런 넘게 물을 아낄 수 있다는 설명이다. 욕실 수도꼭지 에어레이터는 분당 1.0갤런(표준 1.2갤런), 주방용은 1.3갤런(표준 2.2갤런) 제품이며 연간 약 900갤런을 줄일 수 있다고 했다.</p><p>염료 정제는 변기 물탱크에 넣고 10~15분 뒤 변기에 색이 나오면 물이 새고 있다는 뜻이다. 소리가 나는 변기는 하루 200갤런 이상을 낭비할 수 있다고 LADWP는 설명했다.</p><p>신청은 온라인, 전화, 이메일로 할 수 있고 가까운 LADWP 고객서비스센터를 찾아가 받는 방법도 있다. 이 프로그램은 예고 없이 바뀌거나 끝날 수 있다고 원문에 적혀 있다. LADWP 홈페이지에는 한국어를 포함한 언어 선택 메뉴가 있지만, 이 프로그램 안내의 한국어판은 확인되지 않았다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LADWP는 분당 1.5갤런 샤워헤드와 수도꼭지 에어레이터, 변기 누수 확인 정제를 무료로 나눠 준다. 신청은 온라인·전화·이메일로 하고 고객서비스센터에서도 받는다.', '/sites/lakoreatimes/photos/lkt-nw-soc-03.webp', null::timestamptz, array['LADWP','절수','샤워헤드','물 절약','무료 지원']::text[], '• 확인할 점: 원문 페이지의 주소 경로가 ''commercial-services'' 아래이지만, 주택 고객 프로그램 목록(Programs and Rebates Residential)에도 같은 항목이 올라 있고 본문 대상이 ''customers''로 쓰여 있다. 세입자·임대인 자격 여부는 원문에 없어 기사에 쓰지 않았다.
• 확인할 점: 절수량(5,300갤런·900갤런)은 LADWP 원문 수치 그대로다. 문의 전화·이메일 주소는 본문에서 뺐다.
• 확인할 점: ''LADWP 홈페이지에 한국어 선택 메뉴가 있다''는 문장은 사이트 언어 목록(Korean 포함)에서 확인했다. 이 페이지의 한국어판 제공 여부는 확인하지 못했다.
• 원문(LADWP — Free Water Conservation Items (2026-12-30 접속)): https://www.ladwp.com/commercial-services/programs-and-rebates-commercial/free-water-conservation-items
• 이용 조건: 글 — 공공 유틸리티 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님'),
  ('society', 'in_review', 'CalFresh 긴급 심사, 조건 맞으면 3일 안에 식품 혜택', '<p>[LA korea times=David Oh 기자]&nbsp;LA — LA카운티 사회서비스국(DPSS)은 소득과 재산이 매우 적은 가구가 식품 혜택 ''CalFresh''를 빨리 받을 수 있는 ''긴급(Expedited) CalFresh'' 제도를 안내하고 있다. 조건이 맞으면 신청 접수 후 3일 안에, 빠르면 접수 당일에 혜택을 받을 수 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-04.webp" alt="식료품이 담긴 장바구니와 카드가 놓인 부엌 식탁(AI로 생성한 설명용 이미지, 실제 사진 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 식료품이 담긴 장바구니와 카드가 놓인 부엌 식탁</em></p><p>긴급 심사 대상은 세 가지 중 하나에 해당하는 가구다. 월 총소득과 현금 자산을 합친 금액이 월세(또는 주택 융자)와 공과금보다 적은 경우, 월 총소득이 150달러 미만이고 현금 자산이 100달러 이하인 경우, 현금 자산이 100달러 이하인 생활이 어려운 이주·계절 농장 노동자 가구다. 인터뷰와 신원 확인을 거쳐야 하며 사진 신분증은 필수가 아니다.</p><p>신청은 온라인 BenefitsCal, 전화, 가까운 DPSS 지역 사무소 방문으로 할 수 있다. 고객서비스센터는 평일 오전 7시 30분부터 오후 5시 30분까지 운영한다. 2026~27 연방 회계연도의 최소 월 혜택은 1~2인 가구 기준 25달러다. 2026년 6월 1일부터는 18~64세 일부 성인에게 근로 요건이 적용된다.</p><p>연방 기준을 충족하지 못하는 이민 신분이라도 주 정부 지원 프로그램(CFAP)을 받을 수 있는 경우가 있고, DPSS는 지연이나 오류 거절을 막으려면 신청서나 인터뷰에서 이민 신분을 밝히라고 안내했다. 이 기사는 일반 정보이며 AI 점검 결과로 법률 자문이 아니다. 한국어 통역 지원은 원문에 없어 문의가 필요하다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LA카운티 DPSS는 소득·현금 자산이 매우 적은 가구에 긴급 CalFresh를 안내한다. 조건이 맞으면 접수 후 3일 안에 혜택을 받을 수 있고 온라인·전화·방문으로 신청한다.', '/sites/lakoreatimes/photos/lkt-nw-soc-04.webp', null::timestamptz, array['CalFresh','DPSS','식품 지원','LA카운티','복지 혜택']::text[], '• 확인할 점: DPSS CalFresh 안내 페이지(2026-12-30 접속). 수치(150달러·100달러·최소 혜택 25달러)와 근로 요건 시행일(2026-06-01)은 원문 기준이다. 근로 요건 예외(면제) 대상은 원문 별도 페이지에 있어 쓰지 않았다.
• 확인할 점: 이민 신분 관련 문장은 원문 문구를 옮긴 것이며 법률 해설이 아니다. 신분별 자격은 이 기사에서 판단하지 않았고, 공적 부조 관련 이민 관련 규정은 수시로 바뀔 수 있어 발행 전 DPSS·전문가 확인 필요.
• 확인할 점: 고객서비스센터 전화(866-613-3777)와 팩스 번호는 본문에서 뺐다. 한국어 통역·한국어 신청서 안내는 원문에 없었다.
• 원문(LA카운티 사회서비스국(DPSS) — CalFresh (2026-12-30 접속)): https://dpss.lacounty.gov/en/food/calfresh.html
• 이용 조건: 글 — 공공기관 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님'),
  ('society', 'in_review', 'LA카운티 소비자·사업자보호국, 임대·이웃·소비자 분쟁 무료 조정 운영', '<p>[LA korea times=David Oh 기자]&nbsp;LA — LA카운티 소비자·사업자보호국(DCBA)은 카운티 주민과 사업체를 대상으로 분쟁을 법원 밖에서 풀도록 돕는 무료 조정(mediation) 서비스를 운영한다고 안내했다. 법원과 연계한 조정과 지역사회 조정이 모두 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-05.webp" alt="사무실 탁자에서 조정인 앞에 앉은 두 사람(AI로 생성한 설명용 이미지, 실제 사진 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 사무실 탁자에서 조정인 앞에 앉은 두 사람</em></p><p>다루는 분쟁은 집주인·세입자, 업체·고객, 이웃, 가족·룸메이트, 시공업자·집주인, 주택 소유자 협회 사이의 다툼 등이다. 조정은 중립적인 조정인이 양쪽이 합의점을 찾도록 돕는 방식이며 양쪽이 모두 동의해야 시작된다. 내용은 비밀이 보장되고, 합의에 이르지 못하면 그대로 법원에 갈 수 있다.</p><p>방식은 조정인이 각자와 따로 통화하는 전화 조정, 한자리에 모이는 대면 조정, 모두 같은 시간에 전화로 연결되는 전화 회의 세 가지다. 신청은 DCBA의 온라인 조정 포털에서 한다. 이미 재판 날짜가 잡혔다면 영업일 기준 21일 전까지 신청해야 처리 시간을 확보할 수 있다고 한다.</p><p>조정을 신청해도 재판 출석 의무가 사라지거나 재판이 멈추는 것은 아니다. 합의가 이뤄지지 않은 채 기일이 오면 법원에 나가야 한다. 이 기사는 일반 정보이며 AI 점검 결과로 법률 자문이 아니다. 한국어 통역 지원은 원문에 없어 DCBA에 문의해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LA카운티 DCBA는 임대·이웃·소비자 분쟁을 법원 밖에서 푸는 무료 조정을 운영한다. 재판 일정이 있다면 영업일 21일 전까지 온라인 포털로 신청해야 한다.', '/sites/lakoreatimes/photos/lkt-nw-soc-05.webp', null::timestamptz, array['DCBA','조정','임대 분쟁','소비자 보호','LA카운티']::text[], '• 확인할 점: DCBA 조정(Mediation) 안내 페이지(2026-12-30 접속). 신청 포털 주소와 DCBA 상담 전화·예약 번호는 본문에서 뺐다.
• 확인할 점: 원문에는 한국어 등 언어 지원 안내가 없다. 기사에도 ''확인되지 않았다''고 썼다. DCBA 소개 페이지에도 언어 지원 항목은 보이지 않았다.
• 확인할 점: 세입자 보호·퇴거·임대료 관련 구체 규정은 다루지 않았다. 지역(시·미등록 지역)에 따라 적용 법이 달라진다.
• 원문(LA카운티 소비자·사업자보호국(DCBA) — Mediation (2026-12-30 접속)): https://dcba.lacounty.gov/mediation/
• 이용 조건: 글 — 공공기관 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 인물은 실존 인물이 아님
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님'),
  ('society', 'in_review', '주택 융자 상환이 어렵다면…LA카운티 DCBA, 압류 방지 무료 상담', '<p>[LA korea times=David Oh 기자]&nbsp;LA — LA카운티 소비자·사업자보호국(DCBA)은 주택 융자(모기지) 상환에 어려움을 겪거나 압류(foreclosure) 위기에 놓인 주택 소유자에게 무료 상담을 제공하고 있다고 안내했다. 대상은 LA카운티 주택 소유자와 15가구 이하 임대 건물을 가진 집주인이다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-06.webp" alt="주택가 거리에 놓인 단층 주택과 야자수(AI로 생성한 설명용 이미지, 실제 장소 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 주택가 거리에 놓인 단층 주택과 야자수</em></p><p>DCBA의 압류 방지 전담 부서는 전화 또는 예약 후 대면으로 일대일 상담을 해 준다. 압류 절차를 이해하고 선택할 수 있는 방법을 따져 보도록 돕고, 대출 기관과 소통하는 일, 서류 검토와 제출, 사기를 피하는 법, 믿을 만한 기관 연결 등을 지원한다고 밝혔다.</p><p>DCBA는 캘리포니아의 압류 절차에서 융자금을 내지 않으면 대출 기관이 집을 가져갈 수 있지만, 서둘러 움직일수록 가능성이 커진다고 설명했다. 압류 과정의 사실, 주택 유지와 처분 같은 선택지, 부동산 사기 예방법을 정리한 안내 자료와 주택 소유자용 웨비나도 홈페이지에 올라 있다.</p><p>상담은 전화와 이메일로 신청할 수 있다. 이 기사는 일반 정보이며 AI 점검 결과로 법률 자문이 아니다. 대출 계약과 압류 절차의 법적 판단은 변호사나 주택 상담 기관에 확인해야 한다. 한국어 통역 지원 여부는 원문에 나와 있지 않다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LA카운티 DCBA는 융자 상환이 어렵거나 압류 위기에 놓인 주택 소유자와 15가구 이하 임대인에게 전화·대면 일대일 무료 상담을 제공한다.', '/sites/lakoreatimes/photos/lkt-nw-soc-06.webp', null::timestamptz, array['압류 방지','모기지','DCBA','주택 소유자','무료 상담']::text[], '• 확인할 점: DCBA 압류 방지(Foreclosure Prevention) 페이지(2026-12-30 접속). 원문은 ''주택 소유자와 임대 15가구 이하 집주인''을 대상으로 하며, 지역이 LA카운티 전역인지 미등록 지역에 한정되는지는 원문에서 확인되지 않았다.
• 확인할 점: 상담 전화(800-593-8222)와 이메일은 광고성 오해를 피하려고 본문에서 뺐다. 발행할 때 필요하면 추가할 것.
• 확인할 점: 원문에 한국어·언어 지원 안내는 없다.
• 확인할 점: ''서둘러 움직일수록 가능성이 커진다''는 원문 문구(''if you act quickly, you have better chances'')를 옮긴 것이며 결과를 보장하는 표현이 아니다.
• 원문(LA카운티 소비자·사업자보호국(DCBA) — Foreclosure Prevention for Property Owners (2026-12-30 접속)): https://dcba.lacounty.gov/foreclosure-prevention/
• 이용 조건: 글 — 공공기관 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 주택이 아님
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님'),
  ('society', 'in_review', '캘리포니아 WIC, 임신부·5세 미만 자녀 가정에 식품 혜택·모유 수유 상담', '<p>[LA korea times=David Oh 기자]&nbsp;LA — 캘리포니아 공중보건국(CDPH)의 여성·영아·아동(WIC) 프로그램은 영양 교육, 모유 수유 지원, 건강한 식품 구입 혜택, 보건·지역 서비스 연결을 제공한다. 대상은 영아와 5세까지의 어린이, 임신했거나 출산했거나 임신을 잃은 사람이다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-08.webp" alt="부엌 조리대 위의 아기 젖병, 우유, 빵과 아이 컵을 든 손(AI로 생성한 설명용 이미지, 실제 사진 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 부엌 조리대 위의 아기 젖병, 우유, 빵과 아이 컵을 든 손</em></p><p>주 WIC 자격 확인 도구에는 캘리포니아 거주자라는 조건과 함께 임신 중인 사람, 12개월 미만 영아에게 모유 수유 중인 사람, 최근 6개월 안에 출산하거나 임신했던 사람, 5세 미만 자녀가 있는 사람 등의 구분이 나온다. 부모의 파트너, 조부모, 위탁 부모, 일하는 가정도 이용할 수 있다고 안내했다.</p><p>소득 기준은 연방 빈곤선의 185%이며 2026년 5월 1일부터 2027년 6월 30일까지 적용된다. 메디칼, CalFresh, CalWORKs를 받고 있다면 자격 확인 도구에서 따로 선택하게 돼 있다. 실제 자격은 가까운 WIC 사무소 직원만 확인해 줄 수 있고, 소득이 기준을 조금 넘어도 상담해 볼 수 있다고 한다.</p><p>혜택은 하나의 캘리포니아 WIC 카드로 쓰고, 공식 앱으로 사무소·가맹 식료품점을 찾을 수 있다. 주 WIC 사이트는 12월 11일 연방 의회가 임시 예산을 통과해 2027년 3월 19일까지 정부 운영이 이어지며 WIC 사무소는 문을 열고 있다고 안내했다. 연말연시에는 사무소가 쉬거나 시간이 줄 수 있어 방문 전 확인이 필요하다. 웹사이트는 구글 번역 기능을 제공한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '캘리포니아 WIC는 임신부와 5세 미만 자녀 가정에 식품 구입 혜택과 영양 상담을 제공한다. 소득 기준은 연방 빈곤선의 185%이며 자격은 가까운 WIC 사무소에서 확인한다.', '/sites/lakoreatimes/photos/lkt-nw-soc-08.webp', null::timestamptz, array['WIC','영유아 영양','캘리포니아 공중보건국','식품 지원','모유 수유']::text[], '• 확인할 점: CDPH WIC 안내(WIC Families, 2026-04-15 갱신)와 주 WIC 가정용 사이트(MyFamily.WIC.ca.gov)의 ''Am I Eligible?'' 페이지(2026-12-30 접속)를 합쳐 썼다. 소득 표의 금액은 가구원 수별 팝업 안에 있어 확인하지 못해 쓰지 않았다.
• 확인할 점: ''메디칼·CalFresh·CalWORKs 수혜자는 자격 확인에서 따로 선택'' 문장은 도구의 선택지 문구를 옮긴 것이다. 이 프로그램 수혜가 곧 WIC 자격이라는 뜻으로 단정하지 않았다.
• 확인할 점: 연방 임시 예산(2026-12-11 통과, 2027-03-19까지) 문구는 주 WIC 사이트 상단 공지를 옮겼다. 연방 예산 상황이 바뀌면 발행 직전 다시 확인할 것.
• 확인할 점: 한국어 지원은 주 WIC 사이트의 구글 번역 안내만 확인했다(번역은 정확성 보장 없음이라고 사이트가 밝힘). 한국어 전화 상담은 확인하지 못했다.
• 원문(캘리포니아 공중보건국(CDPH) — WIC Families (2026-12-30 접속)): https://www.cdph.ca.gov/Programs/CFH/DWICSN/Pages/WICFamilies.aspx
• 원문(캘리포니아 WIC — Am I Eligible? (2026-12-30 접속)): https://myfamily.wic.ca.gov/Home/AmIEligible
• 이용 조건: 글 — 공공기관 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 인물 얼굴 없음
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명)
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6'
group by 1, 2, 3 order by 1;
