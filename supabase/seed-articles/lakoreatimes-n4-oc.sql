-- LA korea times 오렌지카운티 기사 8건 (한글, 승인 대기) — 오렌지카운티 정부·OC 공원국·OCTA·OC 공공도서관·어바인시 공식 페이지를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA korea times), 섹션: categories.slug = lkt-local-ca-tx(1)·lkt-local-gov(2)·lkt-local-dev(2)·lkt-local-events(1)·lkt-events(1)·lkt-realestate(1)
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다
--   · 기자명: 편집장 David Oh. 본문 첫머리 [LA Korea Times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 → 관리자 → 총관리자 계정. 기자명은 어느 경우나 David Oh)
--   · 출처: 오렌지카운티 정부(ocgov.com)·OC Parks·OCTA·OC Public Libraries·어바인시 공식 페이지 (2026-12-31 확인). 본문 끝에 AI 활용 표시
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-n4-oc-01~08.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용, 이번 기사 한정). 캡션과 AI 메모에 그 사실을 적었다. 배포가 끝난 뒤에 보인다
--   · 기사마다 확인할 점·원문 주소·이용 조건을 AI 메모(ai_notes)에 남겼다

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
  ('lkt-local-ca-tx', 'in_review', '오렌지카운티 홍수주의보 1월 2일 오전까지…카운티, 도시·소방청 샌드백 안내', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 정부는 기상청(NWS)이 카운티 해안과 내륙 지역에 홍수주의보를 발령했다고 안내했다. 주의보는 12월 30일 수요일 저녁부터 1월 2일 토요일 오전까지다. 카운티 엘니뇨 안내 페이지는 하천과 개울이 불어 넘칠 수 있고, 도로가 넓게 잠길 수 있다고 설명했다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-01.webp" alt="주택가 보도 옆에 쌓아 둔 샌드백과 비에 젖은 도로"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 오렌지카운티 현장이 아니다.</em></p><p>샌드백은 각 도시나 오렌지카운티 소방청(OCFA)을 통해 구할 수 있는 경우가 있다. 카운티 페이지에는 애너하임·부에나파크·풀러턴·가든그로브·어바인·플레이센티아·터스틴 등 34개 도시별 샌드백 안내 링크가 걸려 있고, OCFA 소방서별 빈 자루·모래 배부처는 안내문(전단)에 적혀 있다. 다만 재고, 1인당 수량 제한, 거주 확인 여부, 자루를 직접 채워야 하는지는 기관마다 달라서 가기 전에 해당 기관에 확인하라고 카운티는 당부했다. 카운티 공공사업국(OC Public Works) 문의 전화는 714-955-0200이다.</p><p>카운티는 가족 대비책으로 비상 계획 세우기, 서류·약을 방수 가방에 넣은 비상 가방, 긴급 알림 서비스 AlertOC 가입, 차량 배터리·와이퍼·타이어 점검을 꼽았다. 쓰레기와 잔해는 바람에 날리거나 물에 쓸려가지 않게 단단히 묶어 두라고 했다. 「재난 대비 안내서(Disaster Ready Guide)」는 영어·스페인어·베트남어판이 제공되며 한국어판은 목록에 없다.</p><p>카운티 행정 사무실은 1월 1일 금요일 휴무이고 4일 월요일부터 정상 운영한다. 해안 지역 만조인 킹타이드는 캘리포니아 해안위원회 기준 1월 21~22일에도 예정돼 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '오렌지카운티 정부는 12월 30일 저녁부터 1월 2일 오전까지 홍수주의보가 발령됐다고 안내했다. 샌드백은 도시·소방청별로 조건이 다르다.', '/sites/lakoreatimes/photos/lkt-n4-oc-01.webp', null::timestamptz, array['오렌지카운티','홍수주의보','샌드백','엘니뇨','AlertOC']::text[], '• 확인할 점: 홍수주의보 기간은 카운티 엘니뇨 페이지 12월 29일자 항목(NWS 발령) 기준. 발행 시점에 해제·연장됐는지 NWS 최신 안내 확인.
• 확인할 점: 34개 도시는 샌드백 페이지 도시 목록 개수. 각 도시 링크의 배부 내용은 열어 보지 않았다. OCFA 소방서별 배부처 전단은 열람하지 못해 소방서 이름·시간은 쓰지 않았다.
• 확인할 점: 킹타이드 날짜는 카운티 ‘King Tides’ 페이지가 인용한 해안위원회 안내 기준. 번호 714-955-0200은 샌드백 페이지 기재.
• 원문(오렌지카운티 정부 — El Niño 2026-27 in Orange County, CA (확인일 2026-12-31)): https://ocgov.com/el-nino
• 원문(오렌지카운티 정부 — Sandbag Resources in Orange County (확인일 2026-12-31)): https://ocgov.com/about-county/emergency/el-nino-2026-27-orange-county/sandbag-resources-orange-county
• 원문(오렌지카운티 정부 — Preparing Your Family for El Niño (확인일 2026-12-31)): https://ocgov.com/preparing-family-for-el-nino
• 원문(오렌지카운티 정부 — King Tides Dates to Know (확인일 2026-12-31)): https://ocgov.com/king-tides-dates
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-realestate', 'in_review', '폭우 전 집·마당 점검 요령…오렌지카운티, 경사지·지붕·문틀 확인 안내', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 정부는 엘니뇨 폭우에 대비해 집과 부지에서 확인할 곳을 정리해 안내했다. 카운티는 홍수와 토사 유출이 폭우 중은 물론 그 뒤에도 주택에 큰 위협이 된다고 설명했다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-02.webp" alt="지붕 기와와 배수로, 정원 옹벽이 보이는 단독주택 외관"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 주택이 아니다.</em></p><p>먼저 나무다. 강풍과 폭우 전에 부러져 떨어질 수 있는 가지는 쳐내거나 제거한다. 경사지는 침식으로 생긴 도랑, 진입로·보도의 균열, 기울어진 나무·울타리·전신주·담, 어떤 형태든 땅이 움직인 흔적이 있는지 본다. 건물·파티오·옹벽·정원 담에 금이 가거나 돌아간 곳이 있으면 경사가 움직였을 수 있어, 그럴 땐 캘리포니아 면허를 가진 지질학자나 지반공학 기술자의 현장 점검을 고려할 수 있다고 했다.</p><p>맨땅이 넓은 곳은 진흙이 쓸려 내려오는 통로가 될 수 있으므로 폭우철 전에 덮거나 식물을 심고, 쌓아 둔 흙더미는 덮어 고정하라고 권했다. 진입로·보도·방조벽·배수로 같은 구조물은 손상, 재료 유실, 막힌 배수구, 드러난 철근이 있는지 폭풍철 전과 폭풍 뒤마다 살핀다. 지붕과 플래싱(이음부 방수재)은 들뜬 기와나 구멍이 없는지 본다.</p><p>문과 창문이 처음으로 뻑뻑해지거나 문틀 주위에 틈이 벌어지는 것은 산사태·토석류가 일어날 수 있다는 신호로 꼽혔다. 구조 문제가 의심되면 면허 있는 전문가와 상의하는 것이 좋다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '오렌지카운티 정부는 폭우 전 나무 가지, 경사지 균열, 지붕·배수로, 문틀 틈새를 점검하라고 안내했다.', '/sites/lakoreatimes/photos/lkt-n4-oc-02.webp', null::timestamptz, array['오렌지카운티','주택 점검','엘니뇨','경사지','지붕']::text[], '• 확인할 점: 본문은 카운티 ‘Preparing Your Home and Property for El Niño’ 페이지 내용만 정리했다. 구체적 비용·보험 보장 여부는 원문에 없어 쓰지 않았다.
• 확인할 점: 전문가 점검 권고는 ‘고려할 수 있다(may consider)’ 수준의 표현이라 같은 강도로 옮겼다.
• 확인할 점: 주택 안전·건축 관련 일반 안내이며 법률·보험 자문이 아님을 편집장 확인 시 유지.
• 원문(오렌지카운티 정부 — Preparing Your Home and Property for El Niño (확인일 2026-12-31)): https://ocgov.com/preparing-home-for-el-nino
• 원문(오렌지카운티 정부 — El Niño 2026-27 in Orange County, CA (확인일 2026-12-31)): https://ocgov.com/el-nino
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-local-gov', 'in_review', 'OC 공원 요금 1월 1일부터 개정…주차·연간 이용권 요율 바뀐다, 기존 예약은 12월 31일까지 현 요금', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 공원국(OC Parks)은 2027년 1월 1일부터 일부 시설과 편의시설의 요금을 개정한다고 밝혔다. 개정 대상에는 주차와 연간 이용권이 들어 있다. 2026년 12월 31일까지 낸 요금과 그 전에 한 예약에는 현행 요금이 적용된다. 예약은 최대 1년 전부터 할 수 있다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-03.webp" alt="지역공원 진입로와 주차된 차량, 잔디밭과 나무"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 OC 공원이 아니다.</em></p><p>공원국 요금 페이지에 실린 현행 일일 이용 요금은 이렇다. 차량 1대 입장·주차는 월~금 3달러, 토·일 5달러다. 야생공원·자연보호구역은 7일 모두 3달러다. 입장 부스가 있는 지역공원은 부활절 일요일·어머니날 7달러(캐스퍼스 제외), 메모리얼데이·7월 4일·노동절 7달러(캐스퍼스·오닐 제외)이고, 메이슨공원 이란 새해 행사일은 15달러다. 카운티 해변의 요금기 주차는 시간당 1달러다.</p><p>연간 주차 이용권은 구입일부터 1년간 유효하다. 새로 사면 우편으로 7~10일 안에 오고, 그 전에는 일일 주차료를 내야 하며 환불되지 않는다. 갱신하면 기존 카드를 계속 쓴다. 카드 분실·훼손은 공원 주차 서비스(714-619-8057)에 알린다.</p><p>2027년 새 요율표와 요약 안내문은 공원국이 따로 게시했다. 바뀐 금액은 가기 전에 공원국 요금 페이지에서 확인해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'OC 공원국은 2027년 1월 1일부터 주차·연간 이용권 등 일부 요금을 개정한다. 12월 31일까지 낸 요금과 기존 예약은 현행 요금이 적용된다.', '/sites/lakoreatimes/photos/lkt-n4-oc-03.webp', null::timestamptz, array['OC 공원','공원 요금','연간 이용권','오렌지카운티','주차']::text[], '• 확인할 점: 새 요율표 PDF(‘OC Parks Fee Schedule (eff. 1-1-27)’)와 요약 안내문은 확인일에 서버가 404를 돌려줘 열지 못했다. 새 금액은 쓰지 않았고, 본문의 금액은 요금 페이지의 현행 표기이며 개정 전 값일 수 있다.
• 확인할 점: ‘Persian New Year $15, Mason Park only’는 페이지 표기를 ‘이란 새해 행사일’로 옮겼다. 편집장 확인 권장.
• 확인할 점: 공식 공지의 “honored at the current rate through December 31, 2026” 문장을 ‘12월 31일까지 낸 요금과 예약에 현행 요금 적용’으로 옮겼다. 연간 이용권 가격은 원문 페이지에 없어 쓰지 않았다.
• 원문(OC Parks — OC Parks Announces Updated Fees for County Park Facilities (확인일 2026-12-31)): https://parks.oc.gov/news/oc-parks-announces-updated-fees-county-park-facilities
• 원문(OC Parks — OC Parks Fees (확인일 2026-12-31)): https://parks.oc.gov/about-us/oc-parks-fees
• 원문(OC Parks — Annual Pass FAQs (확인일 2026-12-31)): https://parks.oc.gov/about-us/oc-parks-fees/purchase-pass/annual-pass-faqs
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-local-events', 'in_review', '어바인시 연말연시 운영 안내…1월 1일 시설 휴무, 팜코트 조명 3일까지, 트리 수거 15일까지', '<p>[LA Korea Times=David Oh 기자]&nbsp;어바인시는 연말연시 시설 운영 일정을 공지했다. 시청과 커뮤니티센터는 12월 21~25일과 1월 1일에 문을 닫는다. 새해 첫날인 1월 1일은 어바인 도서관, 파인아트센터, 동물보호센터, 경찰 민원창구, 시니어센터 3곳(레이크뷰·랜초·트라부코), 스위트셰이드 어빌리티 센터, 윌리엄 울럿 주니어 아쿠아틱 센터, 어드벤처 놀이터가 휴무다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-04.webp" alt="해질녘 조명이 켜진 공원 광장과 큰 나무"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 어바인 그레이트파크가 아니다.</em></p><p>어바인 그레이트파크는 새해에도 열린다. 공원은 산책 등 자유 이용이 가능하고, 팜코트 조명 전시는 1월 3일까지 매일 해질녘부터 밤 10시까지 볼 수 있다. 그레이트파크 갤러리는 1월 30일까지 쉬고 31일 새 전시를 연다. 파인아트센터는 1월 2일 토요일 오전 9시~오후 5시에 문을 연다.</p><p>교통·청소 일정도 바뀐다. 1월 1일에는 도시 순환 서비스 TRIPS·WeRide와 어바인 CONNECT 셔틀이 운행하지 않고 가로 청소도 없다. 쓰레기 수거일이 새해 첫날이면 하루 늦어진다. 크리스마스트리는 12월 26일부터 1월 15일까지 수거일에 집 앞에 내놓으면 WM이 수거해 재활용한다.</p><p>12월 31일 당일 운영 시간은 시설별로 단축된 곳이 있다. 도서관은 오전 10시~오후 6시, 파인아트센터는 오전 8시 30분~오후 4시다. 자세한 시간은 시 공지를 따른다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '어바인시는 1월 1일 도서관·파인아트센터·시니어센터 등이 쉰다고 공지했다. 그레이트파크 팜코트 조명은 1월 3일까지, 트리 수거는 15일까지다.', '/sites/lakoreatimes/photos/lkt-n4-oc-04.webp', null::timestamptz, array['어바인','연말연시','휴무','그레이트파크','트리 수거']::text[], '• 확인할 점: 공지는 12월 8일자. 이후 변경 여부는 시 홈페이지에서 재확인. 1월 2일 이후 일정은 원문 기준.
• 확인할 점: 12월 31일 단축 시간은 ‘12월 28~31일’ 구간 표기를 옮긴 것. 동물보호센터·경찰 창구의 31일 운영 시간은 원문에 없어 쓰지 않았다. 시청 개방 여부는 시 공지의 ‘City offices closed Dec. 21–25 and Jan. 1’ 기준.
• 확인할 점: ‘어빈’ 대신 ‘어바인’ 표기 사용(AI 표기). ‘그레이트파크 갤러리’ 한글 표기는 AI 번역. 발행이 1월 1일 이후라면 기사 폐기 또는 수정.
• 원문(어바인시 — Winter Holiday Closures (2026-12-08 게시, 확인일 2026-12-31)): https://cityofirvine.gov/news-media/news-article/holiday-closures
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-events', 'in_review', 'OCTA, 12월 31일 오후 6시~1월 1일 오전 2시 30분 모든 OC 버스 무료', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 교통국(OCTA)은 12월 31일 목요일 오후 6시부터 1월 1일 금요일 오전 2시 30분까지 모든 OC 버스 노선을 무료로 운행한다고 밝혔다. 이 시간에 타는 승객은 요금을 내거나 승차권을 보여 줄 필요가 없다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-05.webp" alt="밤 정류장 쉼터와 다가오는 시내버스"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 OC 버스가 아니다.</em></p><p>OCTA는 새해맞이 무료 승차를 20년 넘게 이어 왔으며, 행사를 즐긴 뒤 안전하게 귀가하도록 돕는 취지라고 설명했다. 12월 31일 오후 6시 이전에는 평소 요금인 2달러가 적용된다.</p><p>OCTA는 갈 때뿐 아니라 돌아오는 길 정류장과 탑승 시간도 미리 확인하라고 당부했다. 노선과 시간표는 OCBus.com에서, 무료 승차 안내는 OCBus.com/RideFree에서 볼 수 있다. OCTA는 지난 12월 7일 성과 발표에서 웨이브로 결제하면 무료 환승과 최저 요금이 보장된다고 설명했다.</p><p>평소에도 6~18세 청소년과 대학 패스 프로그램에 해당하는 대학생은 웨이브(Wave) 요금 결제 시스템에 등록하면 연중 무료로 탈 수 있다. 오렌지카운티 한인 밀집 지역인 어바인·애너하임·풀러턴·가든그로브 등에도 OC 버스가 다니지만, 노선별 운행 시간은 다르므로 막차 시간을 반드시 확인해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'OCTA는 12월 31일 오후 6시부터 1월 1일 오전 2시 30분까지 모든 OC 버스 노선을 무료로 운행한다. 이전에는 평소 요금 2달러가 적용된다.', '/sites/lakoreatimes/photos/lkt-n4-oc-05.webp', null::timestamptz, array['OCTA','OC 버스','새해맞이','무료 승차','오렌지카운티']::text[], '• 확인할 점: 발행 시점이 12월 31일 오후 6시 이후이거나 1월 1일 이후이면 기사 폐기. 보도자료는 12월 22일자.
• 확인할 점: 마지막 문단의 “한인 밀집 지역에도 OC 버스가 다닌다”는 일반 서술이며 노선 번호·막차 시간은 원문에 없어 쓰지 않았다. 필요하면 삭제.
• 확인할 점: ‘Wave’의 한글 표기 웨이브는 AI 표기. OC 버스 외 메트로링크 등은 무료 대상 여부가 원문에 없어 쓰지 않았다.
• 원문(OCTA — OCTA Offers Free Bus Rides on New Year’s Eve (2026-12-22, 확인일 2026-12-31)): https://www.octa.net/news/news-releases/octa-offers-free-bus-rides-on-new-year-s-eve-2026
• 원문(OCTA — OCTA Advances Major Transportation Improvements Across Orange County in 2026 (2026-12-07, 확인일 2026-12-31)): https://www.octa.net/news/news-releases/major-transportation-improvements-orange-county-2026
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-local-dev', 'in_review', 'SR-55 확장공사 막바지…I-405~I-5 구간 5억 600만 달러, 2027년 늦봄 완공 목표', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 교통국(OCTA)과 캘트랜스가 진행 중인 SR-55 개선 공사가 마지막 대형 공정에 들어섰다. OCTA는 10월 22일 발표에서 I-405와 I-5 사이 약 4마일 구간에서 운전자가 새로 깐 바깥 차로로 옮겨 달리게 되고, 이로써 중앙분리대를 헐고 다시 지어 양방향 카풀 차로를 놓는다고 밝혔다. 어바인·샌타애나·터스틴을 지나는 구간이다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-06.webp" alt="콘크리트 분리벽과 안전콘이 설치된 확장 중인 고속도로"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 SR-55 공사 현장이 아니다.</em></p><p>총 공사비는 약 5억 600만 달러, 완공 목표는 2027년 늦봄이다. 중앙분리대 재건설은 약 6개월 걸릴 것으로 예상됐다. 공사는 양방향에 일반 차로 1개와 카풀 차로 1개를 더하고, 합류 차로를 새로 만들며 방음벽·표지판·조명도 포함한다. 이 구간은 하루 26만 대 넘는 차량이 지나며 2040년에는 약 27만 5천 대로 늘 전망이다.</p><p>영구적인 변경이 하나 있다. 북행 SR-55의 맥페이든 애비뉴 진입로는 공사 뒤 북행 I-5로만 연결된다. 북행 SR-55와 남행 I-5로 가려면 다른 길을 써야 한다. 공사를 위해 야간(대략 오후 9시~오전 5시)에 일부 차로와 램프가 간헐적으로 닫히며, 10월 26일께부터 약 2주 이어질 것이라고 OCTA는 밝혔다. 남행 방향에서도 비슷한 작업이 뒤따른다.</p><p>OCTA는 12월 7일 연간 성과 보고에서 어바인·터스틴을 지나는 약 7억 1,600만 달러 규모 I-5 개선 사업이 올해 초 착공됐다고도 밝혔다. 최신 차로 폐쇄·우회 정보는 octa.net/sr55에서 알림 신청과 함께 볼 수 있으며, 일정은 날씨 등으로 바뀔 수 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'OCTA는 SR-55 I-405~I-5 구간 개선 공사가 마지막 대형 공정에 들어섰다고 밝혔다. 완공 목표는 2027년 늦봄이며 맥페이든 진입로는 영구 변경된다.', '/sites/lakoreatimes/photos/lkt-n4-oc-06.webp', null::timestamptz, array['SR-55','OCTA','어바인','터스틴','고속도로 공사']::text[], '• 확인할 점: 10월 22일 보도자료 기준 서술. 중앙분리대 공사 진행 상황·야간 폐쇄 일정이 이후 바뀌었는지 octa.net/sr55에서 재확인.
• 확인할 점: I-5 7억 1,600만 달러(어바인·터스틴)는 12월 7일 연간 성과 발표 기준. 카풀 차로 ‘연속 접근’ 등 세부는 쓰지 않았다.
• 확인할 점: ‘맥페이든’ 등 한글 지명은 AI 표기.
• 원문(OCTA — SR-55 Improvement Project Enters Final Major Construction Phase with Upcoming Traffic Shift (2026-10-22, 확인일 2026-12-31)): https://www.octa.net/news/news-releases/sr-55-improvement-project-enters-final-major-construction-phase
• 원문(OCTA — OCTA Advances Major Transportation Improvements Across Orange County in 2026 (2026-12-07, 확인일 2026-12-31)): https://www.octa.net/news/news-releases/major-transportation-improvements-orange-county-2026
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-local-gov', 'in_review', 'OC 공공도서관 12월 31일 오후 5시 폐관·1월 1일 휴관…한국어 자료 검색 가능', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 공공도서관(OC Public Libraries)은 연말연시 운영 일정을 공지했다. 분관들은 12월 31일 목요일 오후 5시에 일찍 문을 닫고, 2027년 1월 1일 금요일은 휴관한다. 라구나우즈 도서관은 시의 휴무 방침에 따라 12월 24일부터 1월 1일까지 쉰다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-07.webp" alt="책장과 빈 열람 탁자가 보이는 도서관 열람실"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 OC 도서관이 아니다.</em></p><p>또 가든그로브 본관(Garden Grove Main), 라하브라, 라구나힐스 도서관은 시설 개선 공사로 현재 문을 닫았다. 도서관은 재개관 일정을 홈페이지에서 확인하라고 안내했다. 가든그로브에는 틱보 루빈(Tibor Rubin), 채프먼 분관이 따로 있다.</p><p>도서관은 이용자 수요와 인구 정보를 바탕으로 세계 언어 자료를 갖추고 있다. 도서·오디오북·DVD·CD·잡지·신문 등이 성인·어린이·청소년용으로 있을 수 있으며, 분관마다 보유 언어가 다르다. 도서관 홈페이지 세계 언어 자료 페이지에는 한국어 버튼이 있어 온라인 목록에서 한국어 자료를 연령·분관·자료 형태별로 걸러 볼 수 있다. 전자책·오디오북 앱 리비(Libby) 컬렉션에서도 고급 검색으로 언어를 골라 볼 수 있다.</p><p>도서관 카드 신청, 온라인 이카드, 도서관 키트(Library of Things), 캘리포니아 주립공원 이용권 대출 등도 홈페이지에서 안내한다. 어바인은 시가 운영하는 어바인 공공도서관이 따로 있어 시 공지(1월 1일 휴관, 12월 31일 오전 10시~오후 6시)를 확인해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'OC 공공도서관 분관은 12월 31일 오후 5시에 폐관하고 1월 1일 휴관한다. 도서관 목록에서 한국어 자료를 검색할 수 있다.', '/sites/lakoreatimes/photos/lkt-n4-oc-07.webp', null::timestamptz, array['OC 도서관','연말연시','한국어 자료','가든그로브','오렌지카운티']::text[], '• 확인할 점: 휴관·조기 폐관 공지는 도서관 홈페이지 경고 배너(확인일 2026-12-31) 기준. 발행이 1월 1일 이후라면 기사 폐기.
• 확인할 점: 한국어 자료 보유 분관·규모는 원문에 없어 쓰지 않았다. ‘한국어 버튼’은 세계 언어 자료 페이지 표기 기준.
• 확인할 점: 마지막 문장의 어바인 도서관 일정은 어바인시 공지(Winter Holiday Closures) 기준이다. OC 공공도서관 소속 분관 전체 목록은 확인하지 못했다.
• 확인할 점: 카드 신청·Library of Things·주립공원 이용권은 홈페이지 메뉴 항목 이름만 옮긴 것이다.
• 원문(OC Public Libraries — 홈페이지 휴관 공지 (확인일 2026-12-31)): https://libraries.oc.gov/
• 원문(OC Public Libraries — World Language Materials (확인일 2026-12-31)): https://libraries.oc.gov/page/world-language-materials
• 원문(어바인시 — Winter Holiday Closures (2026-12-08, 확인일 2026-12-31)): https://cityofirvine.gov/news-media/news-article/holiday-closures
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('lkt-local-dev', 'in_review', 'OC 스트리트카 2027년 초 개통 예정…샌타애나~가든그로브 4.1마일', '<p>[LA Korea Times=David Oh 기자]&nbsp;오렌지카운티 최초의 현대식 전기 노면전차 OC 스트리트카(OC Streetcar)가 2027년 초 승객 운행을 시작할 예정이다. 오렌지카운티 교통국(OCTA)은 11월 18일 발표에서 노선이 샌타애나 지역교통센터에서 가든그로브 하버 대로까지 4.1마일이라고 밝혔다. 샌타애나 시내와 시민회관(Civic Center), 일자리·교육·여가 시설을 잇는다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-oc-08.webp" alt="시내 선로 위를 달리는 현대식 전기 노면전차"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 OC 스트리트카 차량이 아니다.</em></p><p>OCTA는 12월 7일 연간 성과 발표에서 스트리트카가 6월 샌타애나 시내에서 자체 동력으로 달렸고, 샌타애나~가든그로브 노선 시험 운행이 점점 일상화되고 있다고 전했다. 비상 대응 기관과의 협의와 시민 안전 교육도 이어 가고 있다.</p><p>이용자는 메트로링크 철도와 지역·시내 버스 노선으로 갈아탈 수 있다. 시험 운행 중이므로 노선 주변 운전자·자전거·보행자는 신호와 표지를 지키고 지정된 횡단보도로 건너라고 OCTA는 당부했다. 11월 21일에는 샌타애나 시내에서 정차한 차량을 둘러보는 행사가 열렸는데 이미 지났다.</p><p>구체적인 개통 날짜와 요금은 확인한 자료에 나와 있지 않다. 사업은 샌타애나·가든그로브시, 연방교통청과 협력해 진행하며, 측정세 M 등 연방·주·지방 재원이 쓰인다. 자세한 소식은 octa.net/OCStreetcar에서 확인할 수 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'OCTA는 OC 스트리트카가 2027년 초 승객 운행을 시작한다고 밝혔다. 노선은 샌타애나 지역교통센터에서 가든그로브 하버 대로까지 4.1마일이다.', '/sites/lakoreatimes/photos/lkt-n4-oc-08.webp', null::timestamptz, array['OC 스트리트카','OCTA','샌타애나','가든그로브','대중교통']::text[], '• 확인할 점: 개통일·요금은 확인한 보도자료에 없어 쓰지 않았다. 개통이 발표됐다면 기사 갱신.
• 확인할 점: ‘측정세 M’은 Measure M(반 센트 판매세)의 AI 번역. ‘샌타애나 지역교통센터’ 등 한글 지명은 AI 표기.
• 확인할 점: 11월 21일 행사는 11월 18일 보도자료 내용이며 이미 지난 행사로 표기했다.
• 원문(OCTA — Step Aboard the OC Streetcar Saturday for a Holiday Preview in Downtown Santa Ana (2026-11-18, 확인일 2026-12-31)): https://www.octa.net/news/news-releases/oc-streetcar-saturday-holiday-preview
• 원문(OCTA — OCTA Advances Major Transportation Improvements Across Orange County in 2026 (2026-12-07, 확인일 2026-12-31)): https://www.octa.net/news/news-releases/major-transportation-improvements-orange-county-2026
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명) — 이 파일의 기사 8건(승인 대기)이 나와야 한다(ca-tx 1, gov 2, dev 2, local-events 1, events 1, realestate 1). 모자라면 매체에 해당 slug 카테고리가 없는 것
select c.slug as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n4-oc-%'
group by 1, 2, 3 order by 1;

-- 확인 (제목·사진·AI 메모 유무)
select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n4-oc-%'
order by a.thumbnail_url;
