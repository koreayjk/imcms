-- LA korea times 인랜드 엠파이어·벤투라·샌디에이고 지역 기사 8건 (한글, 승인 대기) — 정부·공공기관·공식 안내를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA korea times), 섹션: categories.slug = lkt-local-ca-tx(2)·lkt-local-gov(2)·lkt-local-dev(2)·lkt-local-events(2)
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다
--   · 기자명: 편집장 David Oh. 본문 첫머리 [LA Korea Times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 → 관리자 → 총관리자 계정. 기자명은 어느 경우나 David Oh)
--   · 출처: RCTC·SBCTA·옴니트랜스·랜초쿠카몽가시·코로나시·PRONTO(샌디에이고 MTS/NCTD) 공식 페이지 (2026-12-31 확인). 본문 끝에 AI 활용 표시
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-n4-ie-01~08.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용, 이번 기사 한정). 캡션과 AI 메모에 그 사실을 적었다. 배포가 끝난 뒤에 보인다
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
  ('lkt-local-gov', 'in_review', '리버사이드카운티 유권자, 반 센트 교통세 ‘메저 A’ 갱신 승인…세율 그대로, 2039년 이후도 유지', '<p>[LA Korea Times=David Oh 기자]&nbsp;리버사이드카운티 유권자들이 2026년 11월 총선에서 지역 교통 사업에 쓰이는 반 센트 판매세 ‘메저 A’의 갱신을 승인했다. 리버사이드카운티교통위원회(RCTC)는 12월 1일 올린 글에서 3분의 2 넘는 유권자가 찬성했다고 밝혔다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-01.webp" alt="햇빛 아래 남가주 도시 도로에서 아스팔트 포장 공사가 진행되는 모습"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 공사 현장이 아니다.</em></p><p>RCTC에 따르면 이번 갱신으로 세율은 오르지 않는다. 기존 반 센트 세율이 그대로 유지되며, 2039년 이후에도 유권자가 폐지하지 않는 한 계속 적용된다. 메저 A는 1988년 처음 승인됐고 2002년 한 차례 갱신됐다.</p><p>수입은 지역 도로 개선, 고속도로 사업, 대중교통 서비스에만 쓸 수 있다. 세금이 걷힌 지역에 따라 서부 리버사이드카운티, 코치엘라 밸리, 팔로 베르데 밸리로 나뉘어 배분된다. 지역 주민으로 구성된 납세자 감독위원회가 매년 감사 결과와 재무 보고서를 검토하며, 급여와 복리후생에 쓸 수 있는 비율은 전체의 1%로 제한된다.</p><p>구체적인 사업 목록은 ‘리버사이드카운티 교통개선계획(RCTIP)’에 담겨 있다고 RCTC는 안내했다. 총수입 전망이나 사업별 배분 금액은 해당 글에 나와 있지 않다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'RCTC는 2026년 11월 총선에서 반 센트 판매세 메저 A 갱신이 3분의 2 넘는 찬성으로 승인됐다고 밝혔다. 세율은 오르지 않는다.', '/sites/lakoreatimes/photos/lkt-n4-ie-01.webp', null::timestamptz, array['리버사이드카운티','메저 A','RCTC','교통','판매세']::text[], '• 확인할 점: ‘3분의 2 넘는 찬성’은 RCTC 글의 표현이다(정확한 득표율은 글에 없음). 선거 공식 결과는 카운티 선거관리국 발표로 확인해야 한다.
• 확인할 점: ‘2039년 이후에도 유지’는 글의 ‘funding continues beyond 2039’를 옮긴 것이다. 현재 세율 외의 세부 조건은 쓰지 않았다.
• 확인할 점: 지역별 배분 비율·RCTIP 사업 목록은 원문에서 확인하지 못해 쓰지 않았다.
• 원문(리버사이드카운티교통위원회 RCTC — Riverside County Voters Renew Measure A (2026-12-01)): https://www.rctc.org/riverside-county-voters-renew-measure-a/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-gov', 'in_review', '샌버나디노카운티 교통세 ‘메저 I’ 갱신 69.66% 찬성…도로·대중교통·자전거길 사업 계속', '<p>[LA Korea Times=David Oh 기자]&nbsp;샌버나디노카운티 유권자들이 2026년 11월 선거에서 교통 사업 재원인 ‘메저 I’ 갱신을 승인했다. 샌버나디노카운티교통청(SBCTA)은 12월 10일 올린 글에서 찬성률이 69.66%였다고 밝혔다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-02.webp" alt="고속도로 나들목과 고가도로 위를 달리는 차량과 먼 산"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 샌버나디노카운티 도로가 아니다.</em></p><p>SBCTA에 따르면 갱신된 메저 I로 고속도로와 나들목(인터체인지) 개선, 지역 도로 정비, 대중교통 서비스, 자전거·보행 등 이동 수단 사업을 계속 추진할 수 있다. 글은 이 투자가 앞으로도 이어진다고 설명했다.</p><p>다만 해당 글에는 갱신 기간, 세율, 금액이 나와 있지 않다. 구체적인 사업 목록과 재원 규모는 SBCTA 홈페이지의 후속 안내를 확인해야 한다.</p><p>SBCTA는 같은 시기 홈페이지에서 ‘SB 루프’ 밴풀 프로그램의 2026~2027 회계연도 안전계획 승인, 마운틴 트랜짓의 2027~2028 회계연도 이후 5개년 단거리 교통계획, 캘트랜스 지원금으로 진행하는 대피·회복 센터 설계 연구도 함께 소개했다. 같은 홈페이지에는 서부 밸리 커넥터 버스급행(BRT), I-15 화물·익스프레스 레인 사업과 통근 보상 프로그램 ‘고머니마일스’도 안내돼 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'SBCTA는 2026년 11월 선거에서 메저 I 갱신이 69.66% 찬성으로 승인됐다고 밝혔다. 도로·대중교통 등 사업이 이어진다.', '/sites/lakoreatimes/photos/lkt-n4-ie-02.webp', null::timestamptz, array['샌버나디노카운티','메저 I','SBCTA','교통','인랜드 엠파이어']::text[], '• 확인할 점: 원문에 갱신 기간·세율·금액이 없어 쓰지 않았다. 필요하면 SBCTA 후속 안내 확인.
• 확인할 점: SB 루프 밴풀·대피 센터 연구는 홈페이지 제목 수준만 언급했다.
• 원문(샌버나디노카운티교통청 SBCTA — Voters Renew Their Commitment to Measure I (2026-12-10)): https://www.gosbcta.com/voters-renew-their-commitment-to-measure-i/
• 원문(SBCTA 홈페이지 (확인일 2026-12-31)): https://www.gosbcta.com/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-ca-tx', 'in_review', '옴니트랜스, 샌버나디노카운티 K-12 학생 버스 무료…등록 없이 학생증만 보여주면 탑승', '<p>[LA Korea Times=David Oh 기자]&nbsp;샌버나디노카운티 버스를 운영하는 옴니트랜스(Omnitrans)는 K-12 학생에게 버스 요금을 받지 않는 ‘학생 무료 승차(Free Fares for School)’ 프로그램을 운영 중이다. 기존 18세 이하 청소년 요금제를 대체한 것으로, 2021년 8월 1일 시범 사업으로 시작됐다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-03.webp" alt="배낭을 멘 학생들이 뒷모습으로 서 있고 정류장에 흰색 버스가 서 있는 모습"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 학생이나 옴니트랜스 버스가 아니다.</em></p><p>대상은 유치원부터 12학년까지의 학생이다. 성인 학교 학생은 해당되지 않는다. 학생들은 등교는 물론 방과 후 활동과 그 밖의 목적지에도 무료로 탈 수 있다.</p><p>따로 구매하거나 등록할 필요는 없다. 탑승할 때 유효한 K-12 학생증을 보여주면 되며, 기사가 학생증 제시를 요청할 수 있다. 동반 승객은 해당 요금을 내야 한다. 예약제 공유 차량 ‘옴니라이드’의 일회 요금은 학생증을 보여주면 2달러로 50% 할인된다.</p><p>옴니트랜스는 홈페이지 경로 검색과 노선·시간표 페이지로 집과 학교를 지나는 노선을 찾을 수 있다고 안내했다. 한국어를 포함한 번역 자료는 홈페이지의 타이틀 VI(민권법 6편) 안내 페이지에서 제공된다고 밝혔다. 프로그램 안내 페이지는 영어로 되어 있고, 종료 시점은 명시되어 있지 않다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '옴니트랜스는 샌버나디노카운티 K-12 학생이 학생증만 보여주면 버스를 무료로 탈 수 있다고 안내했다. 동반 승객은 요금을 내야 한다.', '/sites/lakoreatimes/photos/lkt-n4-ie-03.webp', null::timestamptz, array['옴니트랜스','샌버나디노카운티','학생 무료 승차','K-12','버스']::text[], '• 확인할 점: 프로그램은 2021년 8월 1일 시범 사업으로 시작했고 페이지에 종료일이 없다. 발행 시점에 계속되는지 확인.
• 확인할 점: 한국어 번역은 ‘Title VI 페이지에서 한국어 등 번역 제공’이라는 안내를 근거로 썼다. 프로그램 페이지 자체는 영어다.
• 확인할 점: 학생증 형식·기사 확인 방식 등 세부 조건은 원문 범위 안에서만 적었다.
• 원문(옴니트랜스 — Free Fares for School (확인일 2026-12-31)): https://omnitrans.org/buy-a-pass/free-fares-for-school/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-dev', 'in_review', '옴니트랜스 ‘옴니라이드’ 호출 차량, 치노힐스·업랜드·치노·블루밍턴 운행…1회 4달러', '<p>[LA Korea Times=David Oh 기자]&nbsp;샌버나디노카운티 옴니트랜스는 예약제 공유 차량 서비스 ‘옴니라이드(OmniRide)’를 치노·치노힐스, 업랜드, 블루밍턴에서 운영한다고 홈페이지에서 안내했다. 우버나 리프트처럼 앱이나 전화로 호출하는 방식이다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-04.webp" alt="스마트폰 지도 화면을 들고 있는 손과 교차로로 다가오는 흰색 승합차"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 옴니라이드 차량이 아니다.</em></p><p>운행 시간은 치노, 치노힐스, 업랜드가 평일 오전 6시~오후 8시, 블루밍턴이 매일 오전 5시~오후 10시다. 호출은 운행 시간 안에 해야 한다.</p><p>요금은 1회 4달러로, 같은 날 옴니트랜스 버스를 갈아탈 수 있는 일일 패스가 포함돼 있다. 재향군인, 노인, 장애인, 메디케어 가입자는 1회 1달러다. ‘트랜짓(Transit)’ 앱이나 909-383-1680으로 예약할 수 있고, 앱에서 카드로 결제하거나 차에서 현금(잔돈 준비)으로 낼 수 있다.</p><p>차량은 이용자를 가장 가까운 ‘가상 정류장’(대개 인근 교차로)에서 태워 목적지 근처 가상 정류장에 내려준다. 호출 뒤 15분 안에 도착한다고 옴니트랜스는 설명했다. 차량은 장애인법(ADA) 기준 접근이 가능하다. 한국어 안내는 홈페이지 타이틀 VI 페이지에서 번역 자료를 제공한다고 밝혔다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '옴니트랜스는 치노힐스·업랜드·치노·블루밍턴에서 예약제 공유 차량 옴니라이드를 1회 4달러로 운영한다고 안내했다.', '/sites/lakoreatimes/photos/lkt-n4-ie-04.webp', null::timestamptz, array['옴니트랜스','옴니라이드','치노힐스','업랜드','호출 교통']::text[], '• 확인할 점: 요금·운행 시간·전화번호는 옴니라이드 안내 페이지(확인일 2026-12-31) 기준. 발행 전 재확인 권장. 도착 시간 ‘15분 이내’는 페이지 표현이다.
• 확인할 점: 치노힐스를 한인 거주가 많은 지역으로 지목하는 문장은 쓰지 않았다. 지역명만 적었다.
• 확인할 점: 한국어 번역은 Title VI 페이지 안내 근거이며 앱·예약 화면의 한국어 지원 여부는 확인하지 못했다.
• 원문(옴니트랜스 — OmniRide (확인일 2026-12-31)): https://omnitrans.org/promotions/omniride/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-events', 'in_review', '랜초쿠카몽가 5회 설날 축제 1월 16~17일…R.C. 스포츠센터, 입장·주차 무료', '<p>[LA Korea Times=David Oh 기자]&nbsp;랜초쿠카몽가시는 제5회 ‘음력설(Lunar New Year) 축제’를 2027년 1월 16일(토)과 17일(일) R.C. 스포츠센터(8303 Rochester Avenue)에서 연다고 밝혔다. 입장과 주차는 모두 무료다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-05.webp" alt="붉은 등이 걸린 광장에서 용 조형물을 바라보는 멀리 서 있는 관람객들"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 랜초쿠카몽가 축제 장면이 아니다.</em></p><p>시 행사 안내 설명에는 두 날 모두 오전 11시~오후 6시로 적혀 있고, 토요일은 오후 8시까지라는 문구도 함께 있다. 다만 행사 목록에는 16일 오전 11시~오후 6시만 표시돼 있어 방문 전 시에 시간을 확인해야 한다.</p><p>행사장에는 문화 공연과 지역 음식 업체의 먹거리 판매, 장인과 소상공인이 참여하는 마켓이 마련된다. 체험 전시, 문화 시연, 모든 연령을 위한 어린이 놀이 공간도 있다.</p><p>토요일에는 ‘용 깨우기(Awakening the Dragon)’ 프로그램이 진행된다. 방문객이 가족·건강·평화·번영 등 새해 소망을 적어 공동 제작 용에 비늘처럼 붙이고, 오후 7시 27분에 용을 ‘깨우는’ 행사를 연다고 시는 설명했다.</p><p>행사 이름은 음력설 축제이며, 시 안내에는 한국 설날 관련 프로그램이나 한국어 안내는 나와 있지 않다. 홈페이지 행사 목록에는 같은 달 시 도서관·공연장 행사도 함께 올라 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '랜초쿠카몽가시는 제5회 음력설 축제를 1월 16~17일 R.C. 스포츠센터에서 연다. 입장과 주차는 무료다.', '/sites/lakoreatimes/photos/lkt-n4-ie-05.webp', null::timestamptz, array['랜초쿠카몽가','음력설','설날 축제','R.C. 스포츠센터','인랜드 엠파이어']::text[], '• 확인할 점: 행사 상세 페이지의 설명에는 16·17일 오전 11시~오후 6시, 토요일 오후 8시까지가 함께 적혀 있고, 목록·머리말에는 16일 오전 11시~오후 6시만 있다. 시간이 서로 달라 본문에 병기했다. 발행 전 시에 확인.
• 확인할 점: ‘용 깨우기’ 오후 7시 27분 행사는 토요일 프로그램으로 적혀 있다. 한국 설날 관련 프로그램은 원문에 없어 쓰지 않았다.
• 확인할 점: 행사가 지난 뒤(1월 17일 이후)에는 기사 폐기.
• 원문(랜초쿠카몽가시 — Lunar New Year Festival (확인일 2026-12-31)): https://www.cityofrc.us/events/lunar-new-year-festival
• 원문(랜초쿠카몽가시 — Events (확인일 2026-12-31)): https://www.cityofrc.us/events
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-ca-tx', 'in_review', '코로나시, 폭우 대비 샌드백 산타나 공원서 1인 최대 10개…신분증 지참·사전 전화 확인', '<p>[LA Korea Times=David Oh 기자]&nbsp;리버사이드카운티 코로나시는 11월 17일 올린 ‘겨울 대비 안내’에서 폭우 때 주민에게 샌드백을 제공한다고 밝혔다. 장소는 산타나 파크(Santana Park)로, 산타나 웨이와 켈로그 애비뉴 인근이다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-06.webp" alt="비에 젖은 주택가 공원 옆 배수구 곁에 쌓인 모래주머니"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 산타나 파크가 아니다.</em></p><p>시에 따르면 미리 채워진 샌드백을 1인당 최대 10개까지 받을 수 있다. 큰 비가 예상될 때 운영되며 신분증이 필요하다. 시 안내에는 운영 시간과 비용은 나와 있지 않으므로, 가기 전 951-736-2241로 전화해 재고를 확인하라고 했다.</p><p>시는 폭풍 전에 안전한 선에서 배수구와 빗물받이를 치우고, 며칠 치 비상용품과 가족 연락·대피 계획을 준비하라고 권했다. 폭풍 예보가 나오면 국립기상청 예보를 확인하고 야외 물건을 고정하며 기기를 충전하고 불필요한 외출을 피해야 한다.</p><p>홍수 중에는 물이 찬 곳을 걷거나 운전하거나 자전거로 건너지 말고, 하천·수로·지하도와 끊어진 전선을 피하라고 했다. 발전기·그릴·캠핑 스토브는 실내나 차고에서 쓰지 않는다. 시는 주민과 사업체가 휴대전화·이메일·문자로 시 비상 알림을 등록할 수 있다고 안내했다.</p><p>긴급 상황은 911, 배수구 막힘이나 불법 투기 신고는 951-736-2301이다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '코로나시는 큰 비가 올 때 산타나 파크에서 샌드백을 1인 10개까지 준다고 안내했다. 신분증이 필요하고 방문 전 전화로 재고를 확인해야 한다.', '/sites/lakoreatimes/photos/lkt-n4-ie-06.webp', null::timestamptz, array['코로나시','샌드백','폭우 대비','리버사이드카운티','겨울 폭풍']::text[], '• 확인할 점: 안내는 11월 17일 자다. 샌드백 제공 시기·장소·한도는 발행 전에 시에 다시 확인해야 한다. 무료 여부·운영 시간은 원문에 없어 쓰지 않았다.
• 확인할 점: 한국어 안내는 원문에서 확인하지 못했다.
• 원문(코로나시 — Winter Preparedness: Sandbags, Alerts and Safety Tips (2026-11-17)): https://www.coronaca.gov/news/winter-preparedness-sandbags-alerts-and-safety-tips-from-the-city-of-corona
• 원문(코로나시 홈페이지 (확인일 2026-12-31)): https://www.coronaca.gov/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-events', 'in_review', '코로나 소방서 무료 심폐소생술(CPR) 교육…약 2시간, 격월 운영·사전 신청', '<p>[LA Korea Times=David Oh 기자]&nbsp;리버사이드카운티 코로나시 소방국은 주민과 학교, 단체, 사업체를 대상으로 무료 CPR(심폐소생술) 교육을 운영한다고 홈페이지에서 안내했다. 소방관과 응급구조사가 가르친다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-07.webp" alt="교실 책상 위 CPR 연습용 마네킹 위에 손을 얹은 강사의 손"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 코로나 소방서 교육 장면이 아니다.</em></p><p>교육은 약 두 달에 한 번 열리며 한 번에 약 2시간 걸린다. 홈페이지에는 구체적인 날짜가 적혀 있지 않고, 정원이 한정돼 있어 일찍 신청하라고 했다. 장소는 코로나 소방본부(735 Public Safety Way, Corona, CA 92878)다. 신청은 홈페이지의 SignUpGenius 링크로 한다.</p><p>40명 이상 단체는 951-736-2220으로 전화하거나 CoronaFireCPR@CoronaCA.gov로 메일을 보내 별도 교육을 요청할 수 있다.</p><p>이 교육은 교육용 비자격 과정이다. CPR 자격증 카드가 필요하면 미국심장협회, 적십자 리버사이드카운티 지부 등 홈페이지에 소개된 인증 과정을 따로 들어야 한다. 교육이 어떤 언어로 진행되는지는 안내에 나와 있지 않다. 코로나시 홈페이지는 이 밖에 지역 긴급대응팀(CERT) 교육과 자원봉사 프로그램도 소개하고 있다.</p><p>※ 이 기사는 시 안내를 전하는 것으로, AI 점검이며 의료 자문이 아니다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '코로나시 소방국은 주민과 단체를 대상으로 무료 CPR 교육을 약 2개월마다 연다. 정원이 한정돼 사전 신청이 필요하다.', '/sites/lakoreatimes/photos/lkt-n4-ie-07.webp', null::timestamptz, array['코로나시','CPR','심폐소생술','소방국','무료 교육']::text[], '• 확인할 점: 홈페이지에 구체 날짜가 없다(‘약 격월’). 다음 일정은 SignUpGenius 링크에서 확인해야 한다. 한국어 진행 여부는 확인하지 못했다.
• 확인할 점: 의료 관련 내용이므로 AI 점검, 의료 자문 아님.
• 원문(코로나시 소방국 — Free CPR Training (확인일 2026-12-31)): https://www.coronaca.gov/departments/fire/free-cpr-training
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.'),
  ('lkt-local-dev', 'in_review', '샌디에이고 MTS·NCTD 버스·트롤리, 신용카드·휴대폰 태그로 바로 결제…편도 3달러, 요금 상한제는 아직 없어', '<p>[LA Korea Times=David Oh 기자]&nbsp;샌디에이고 대중교통 요금 시스템 ‘프론토(PRONTO)’는 MTS 버스·트롤리와 NCTD의 코스터·스프린터 등에서 비접촉 결제를 받는다고 안내했다. 프론토 카드나 앱 없이 신용·체크카드나 휴대폰·스마트워치를 단말기에 대면 된다.</p><img src="/sites/lakoreatimes/photos/lkt-n4-ie-08.webp" alt="트롤리 안 단말기 옆에서 비접촉 결제를 하는 스마트폰을 든 손"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 프론토 단말기가 아니다.</em></p><p>대부분 노선은 편도 3달러이며 2시간 동안 환승이 된다. 급행 280·290번이나 일부 지방 노선은 더 비쌀 수 있고, 코스터는 성인 편도 6.5달러로 승·하차 모두 같은 카드나 기기를 태그해야 한다. 승차할 때마다, 환승할 때도 태그해야 한다.</p><p>주의할 점도 있다. 현재 비접촉 결제에는 요금 상한제가 없어 매번 성인 편도 요금이 부과된다. 노인·청소년 할인도 적용되지 않고, 한 카드는 한 사람만 쓸 수 있다. 티켓 판매기에서는 쓸 수 없다. 18세 이하는 ‘유스 오퍼튜니티 패스’로, 5세 이하는 무료다.</p><p>프론토는 하루 또는 월 패스보다 많이 내지 않으려면 프론토 카드나 앱을 쓰라고 안내했다. 카드사에는 임시 승인이 먼저 뜰 수 있고 최종 요금은 2~5영업일 안에 청구된다. 웹사이트는 영어와 스페인어로 제공되며, 문의 전화는 619-595-5636이다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '프론토는 샌디에이고 MTS·NCTD에서 카드·휴대폰 태그로 편도 3달러 결제가 된다고 안내했다. 현재 요금 상한제는 없다.', '/sites/lakoreatimes/photos/lkt-n4-ie-08.webp', null::timestamptz, array['샌디에이고','MTS','프론토','비접촉 결제','대중교통']::text[], '• 확인할 점: 요금·상한제 유무는 PRONTO 안내 페이지(확인일 2026-12-31)이며 안내가 바뀔 수 있다. 한국어 안내는 없고 영어·스페인어만 확인했다.
• 확인할 점: MTS 홈페이지에는 12월 31일 오후 6시부터 버스·트롤리 무료(신년 전야) 안내가 있으나 당일이라 이 기사에서는 제외했다.
• 원문(PRONTO — Contactless Payments (확인일 2026-12-31)): https://www.ridepronto.com/contactless-payments
• 원문(샌디에이고 MTS 홈페이지 (확인일 2026-12-31)): https://www.sdmts.com/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다.')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명) — 이 파일의 기사 8건(승인 대기)이 나와야 한다(ca-tx 2, gov 2, dev 2, events 2). 0건이면 매체에 해당 slug 카테고리가 없는 것
select c.slug as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug like 'lkt-local-%' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n4-ie-%'
group by 1, 2, 3 order by 1;

-- 확인 (제목·사진·AI 메모 유무)
select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug like 'lkt-local-%' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n4-ie-%'
order by a.thumbnail_url;
