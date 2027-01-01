-- LA Korea Times 지역(남가주·텍사스) 섹션 '남가주 폭우' 기사 3건 (한글, 승인 대기) — 정부·공공기관 공개 안내를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA Korea Times), 섹션: categories.slug = 'lkt-local-ca-tx'
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다. 기자명 David Oh
--   · 출처: 미 기상청 LA/옥스나드·샌디에이고, LA카운티 공공사업국·비상 페이지, 오렌지카운티·보안관실, OCTA, 캘트랜스 (2026-12-31 밤~2027-01-01 확인)
--   · 사진: /sites/lakoreatimes/photos/lkt-n5-rain-01~03.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용). 캡션과 AI 메모에 명시
--   · 대표님 지시에 따라 본문 끝 'AI의 도움을 받아 작성되었습니다' 문장은 넣지 않았다. AI 작성 사실은 AI 메모에 남겼다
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
  ('lkt-local-ca-tx', 'in_review', '남가주 폭우 1일 오후~저녁 정점 예보…기상청 “LA 산지 8~16인치, 샌디에이고 관할은 위험 4단계”', '<p>[LA Korea Times=David Oh 기자]&nbsp;미 기상청(NWS)은 남가주 폭풍의 정점을 1월 1일(금) 오후에서 저녁으로 예보했다. 12월 31일 오후 4시 16분 LA·옥스나드 사무소 예보 토의는 비가 1일 저녁까지 강하게 이어지다 LA카운티에서는 자정 이후 약해지기 시작한다고 밝혔다. 이 글은 12월 31일 밤까지 공개된 예보를 1월 1일 기준으로 정리한 것이다.</p><img src="/sites/lakoreatimes/photos/lkt-n5-rain-01.webp" alt="폭풍우 속 젖은 도로와 야자수가 보이는 해안 도시의 저녁 풍경"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 남가주 거리가 아니다.</em></p><p>같은 사무소의 토의문 기준 예상 강수량은 해안·계곡 3~8인치, 산기슭·산지 8~16인치다. 시간당 0.8인치를 넘는 비가 넓게 내릴 수 있고 남향 산비탈에서는 시간당 2인치까지 가능하다고 했다. 사무소 대문 페이지에는 12월 31일 밤 8시 56분 기준 LA·벤투라 4~8인치, 산지 6~12인치로 적혀 있어, 두 자료의 범위가 다르다. 홍수주의보는 LA카운티에 12월 30일 밤 10시부터 금요일 늦은 밤까지 내려져 있다. 12월 31일 오전 9시 47분 벤투라 카운티 남동부에 낸 돌발홍수경보는 오후 3시에 끝났다.</p><p>샌디에이고 사무소는 12월 31일 오후 3시 23분 토의에서 1일을 ‘과도한 강우’ 위험 4단계 중 최고인 높음(4/4)으로 올렸다. 시간당 1~1.25인치 비가 예상되며 남쪽 지역은 1일부터 토요일 이른 아침까지 가장 강하다. 리버사이드·샌버나디노 산지에는 1일 오후 1시부터 2일 오전 4시까지 겨울폭풍경보가 나 있고, 눈은 해발 6,000~6,500피트 위에서 1피트 이상 쌓일 수 있다. 오렌지·샌디에이고 해안은 해안 침수 주의보가 2일 오전 10시까지, 높은 파도 주의보가 오후 4시까지다.</p><p>예보는 바뀔 수 있어 발표 시각을 확인해야 한다. 한국어 안내는 확인되지 않았다.</p>', '미 기상청은 12월 31일 발표에서 남가주 폭풍이 1월 1일 오후~저녁 가장 강하다고 예보했다. LA·옥스나드 관할 해안·계곡 3~8인치, 산지 8~16인치다.', '/sites/lakoreatimes/photos/lkt-n5-rain-01.webp', null::timestamptz, array['폭우','홍수주의보','기상청','남가주','겨울폭풍경보'], '• 확인할 점: 발행 시점(1월 1일 이후)에는 강수가 이미 진행·종료됐을 수 있다. 본문은 12월 31일 오후~밤 발표 기준이며 ''예보''로 썼다. 발행 직전 weather.gov/lox, weather.gov/sgx 최신 내용과 대조할 것.
• 확인할 점: LA·옥스나드 토의문(3~8인치/8~16인치)과 대문 페이지(LA·벤투라 4~8인치, 산지 6~12인치)의 수치가 달라 둘 다 출처를 밝혀 적었다. 대문 페이지의 ''금요일 새벽 2시~오후 6시 최고 우려'' 시간대는 쓰지 않았다.
• 확인할 점: 홍수주의보 종료 시각은 발표문에 ''금요일 늦은 밤''으로만 나와 그대로 썼다(경보 부호상 1월 2일 새벽 4시). ''해안 침수 주의보''는 coastal flood advisory를 옮긴 말이다. 바람경보·돌발홍수경보 세부는 줄였다. 샌디에이고 강 홍수주의보 내용은 남가주 범위 밖이라 뺐다.
• 원문(미 기상청 LA/옥스나드 — Area Forecast Discussion (2026-12-31 오후 4:16 PST)): https://forecast.weather.gov/product.php?site=LOX&issuedby=LOX&product=AFD
• 원문(미 기상청 LA/옥스나드 — Flood Watch (2026-12-30 오후 2:54 PST)): https://forecast.weather.gov/product.php?site=LOX&issuedby=LOX&product=FFA
• 원문(미 기상청 LA/옥스나드 — Flash Flood Warning (2026-12-31 오전 9:47 PST)): https://forecast.weather.gov/product.php?site=LOX&issuedby=LOX&product=FFW
• 원문(미 기상청 샌디에이고 — Area Forecast Discussion (2026-12-31 오후 3:23 PST)): https://forecast.weather.gov/product.php?site=SGX&issuedby=SGX&product=AFD
• 원문(미 기상청 LA/옥스나드·샌디에이고 대문 페이지 (2026-12-31 오후 8:56 PST)): https://www.weather.gov/lox/ , https://www.weather.gov/sgx/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 예보·경보·통제 정보는 시시각각 바뀌므로 발행 직전 다시 확인해야 한다.'),
  ('lkt-local-ca-tx', 'in_review', 'LA카운티 도로 통제 63건·화재 피해 지역 토석류 2단계…OC 에어포트 화재 지역 강제 대피', '<p>[LA Korea Times=David Oh 기자]&nbsp;LA카운티 공공사업국은 12월 31일 오후 6시 33분 갱신한 도로 통제 목록에서 침수·폭풍 피해 구간을 다수 올렸다. 목록은 현재 통제가 63건이라고 밝혔으며, 대부분 종료 시점은 ‘미정’이다. 이 글은 1월 1일 기준 12월 31일 밤까지의 안내다.</p><img src="/sites/lakoreatimes/photos/lkt-n5-rain-02.webp" alt="바리케이드로 막힌 비 젖은 산길과 흙더미가 흘러내린 비탈"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 통제 현장이 아니다.</em></p><p>란카스터·팜데일·레이크 LA 일대 애버뉴 H·J·K·N·Q, 팜데일 블러바드 등이 침수로 닫혔다. 산악 지역에서는 말리부 캐년 로드(피우마 로드~프란시스코 랜치 로드)가 긴급차량 전용이고, 리틀 투한가 캐년 로드는 토사가 차로를 덮었으며, 앵젤레스 포레스트 하이웨이 등은 폭풍 피해로 닫혔다.</p><p>화재 피해 지역은 토석류 위험이 크다. 공공사업국의 토석류 예보(12월 29일 오전 8시 7분 갱신)는 12월 30일 오후 6시부터 1월 2일 오전 8시까지 14개 화재 피해 지역 모두를 ‘2단계(더 넓은 곳에서 중간 수준의 토석류 가능)’로 두었다. 이튼·팰리세이즈·프랭클린 화재 지역이 포함되며, 일부 도로는 완전히 막히고 건물이 위험할 수 있다고 했다. 오렌지카운티에서는 에어포트 화재 피해 지역의 트라부코 크릭·벨 캐년·핫스프링스 캐년에 12월 31일 오후 3시 강제 대피 명령이 내려졌고, 트라부코 로드·그레이록 등이 통제됐다.</p><p>대중교통은 OC버스(OCTA)가 악천후로 지연·우회가 있을 수 있다고 안내했다(714-636-7433). LA 메트로 경보 페이지는 확인 당시 폭풍 관련 공지를 보여 주지 않았고, 문의는 323-466-3876이다. 고속도로 상황은 캘트랜스 퀵맵과 1-800-427-7623에서 확인할 수 있다. 한국어 안내는 확인되지 않았다.</p>', 'LA카운티 공공사업국은 12월 31일 저녁 기준 침수·폭풍 피해 도로 통제를 안내했고, 오렌지카운티는 에어포트 화재 피해 지역 3곳에 강제 대피 명령을 냈다.', '/sites/lakoreatimes/photos/lkt-n5-rain-02.webp', null::timestamptz, array['도로 통제','토석류','화재 피해 지역','대피 명령','OC버스'], '• 확인할 점: 도로·대피 상태는 시시각각 바뀐다. 발행 직전 pw.lacounty.gov/roadclosures/, quickmap.dot.ca.gov, ocsheriff.gov/AirportFire 를 다시 볼 것. 공공사업국 표는 ''일부 목록''이라고 밝혀 63건 전부를 쓰지 않았고 카운티 관리 도로만 해당한다.
• 확인할 점: 토석류 예보는 12월 29일 갱신본이라 이후 단계가 바뀌었을 수 있다. 대피 ''경고'' 구역(LA카운티)은 별도 기사·원문 확인 필요.
• 확인할 점: 메트로(go.metro.net/alerts)는 접속 당시 경보 내용이 불러와지지 않았다. 메트로 서비스 변경은 확인 못 했고 그 사실을 본문에 적었다. OC버스 원문은 일반 공지만 있고 날짜 있는 폭풍 우회는 없었다.
• 확인할 점: 캘트랜스 7·8·12지구 뉴스 페이지에는 12월 29일 이후 폭풍 공지가 없어 고속도로 통제 수치는 쓰지 않았다. PCH 벤투라 구간은 이전 기사에서 다뤘다. 리버사이드·샌버나디노 도로 통제는 확인된 공식 자료가 없어 쓰지 못했다.
• 원문(LA카운티 공공사업국 — Road Closures (2026-12-31 오후 6:33 갱신)): https://pw.lacounty.gov/roadclosures/
• 원문(LA카운티 공공사업국 — Mud and Debris Flow Forecast (2026-12-29 오전 8:07 갱신)): https://dpw.lacounty.gov/wrd/forecast/index.cfm
• 원문(오렌지카운티 보안관실 — Airport Fire (대피 명령 2026-12-31 오후 3:00 발효)): https://ocsheriff.gov/AirportFire
• 원문(오렌지카운티 정부 — 대문 페이지·El Niño 안내 (확인일 2027-01-01)): https://www.ocgov.com/ , https://www.ocgov.com/el-nino
• 원문(OCTA — Rider Alerts (확인일 2027-01-01)): https://www.octa.net/getting-around/bus/oc-bus/rider-alerts/rider-alerts
• 원문(캘트랜스 7지구 뉴스 (확인일 2027-01-01)): https://dot.ca.gov/caltrans-near-me/district-7/district-7-news
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 예보·경보·통제 정보는 시시각각 바뀌므로 발행 직전 다시 확인해야 한다.'),
  ('lkt-local-ca-tx', 'in_review', '폭풍 중 주민 안내 정리…LA·OC 경보 등록, 대피소, 침수 보험은 가입 뒤 최소 30일', '<p>[LA Korea Times=David Oh 기자]&nbsp;LA카운티와 오렌지카운티는 폭풍 중 주민이 확인할 경보 등록처, 샌드백 위치, 보험 가입 기간을 공식 페이지에 안내하고 있다. 이 글은 1월 1일 기준 12월 31일까지의 안내다.</p><img src="/sites/lakoreatimes/photos/lkt-n5-rain-03.webp" alt="비 내리는 창가 탁자 위 손전등과 라디오, 생수, 방수 서류 봉투"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 가정집이 아니다.</em></p><p>LA카운티는 대피 구역을 genasysprotect.com에서 주소로 확인하고 alert.lacounty.gov에서 경보를 신청하라고 했다. 샌드백 위치는 pw.lacounty.gov/dsg/sandbags에서 찾는다. 진흙·토석류 상담은 공공사업국 엔지니어가 800-933-0930으로 받는다. 카운티 비상 페이지(12월 29일 기준)는 대피 ‘경고’가 1월 2일 오전 8시까지라고 했다. 사람 대피소로는 란카스터 애버뉴 H의 앤털롭밸리 페어 센터와 모로비아의 산타아니타 패밀리 YMCA 등이 올라 있다.</p><p>오렌지카운티는 AlertOC.com에서 가입하거나 ‘AlertOC’를 888777로 문자 전송하라고 했다. 에어포트 화재 지역 대피 주민용 대피소는 푸트힐 랜치 도서관 별관(27002 Cabriole Way)이며, 장애·거동 불편으로 대피 지원이 필요하면 보안관실 714-647-7000에 연락한다. 폭풍 중 공공사업국 스톰센터는 714-955-0333이다. 카운티 El Niño 페이지는 한국어로도 볼 수 있다.</p><p>차량은 침수 도로에 들어가지 말아야 한다. LA카운티는 6인치 물에도 성인이 넘어질 수 있고 18~24인치면 대형 SUV도 떠내려갈 수 있다고 했다. 끊어진 전선은 100피트 이상 떨어져 911에 알리고, 정전은 SCE·LADWP 등 해당 전력사에 확인한다. 일반 주택보험은 홍수 피해를 보상하지 않으며 별도 홍수보험은 효력이 생기기까지 최소 30일 걸릴 수 있다고 했다. 이는 AI 점검이며 보험 자문이 아니다.</p>', 'LA카운티와 오렌지카운티는 경보 등록처, 샌드백 위치, 대피소, 침수 보험 대기 기간 등을 공식 페이지로 안내하고 있다.', '/sites/lakoreatimes/photos/lkt-n5-rain-03.webp', null::timestamptz, array['폭우 대비','경보 등록','대피소','침수 보험','AlertOC'], '• 확인할 점: 카운티 비상 페이지의 대피소·경고 정보는 ''2026-12-29 기준''으로 표시돼 있고 페이지 스스로 일부 시각 표기가 일관되지 않다고 했다. 발행 전 lacounty.gov/emergency, genasysprotect.com 에서 현재 대피소·경고 구역을 다시 확인할 것. 강제 명령 여부는 갱신됐을 수 있다.
• 확인할 점: 전력 정전 현황은 원문에 수치가 없어 확인 경로만 적었다. 샌드백 수량·위치는 기사에서 다루지 않았다(LA시 소방국 안내는 이전 기사에서 다룸).
• 확인할 점: 침수 보험 ''최소 30일''은 LA카운티 안내 표현이다. FEMA 원문 페이지에서는 확인되지 않았다(접속한 FEMA 페이지에 해당 내용 없음). 예외 규정은 쓰지 않았다. 보험 자문 아님 취지 문구를 본문에 넣었다.
• 확인할 점: 오렌지카운티 한국어 표시는 El Niño 페이지 언어 선택에 한국어가 있는 것을 근거로 했다. LA카운티 준비 안내서는 영어·스페인어·중국어이며 한국어는 확인되지 않았다.
• 원문(LA카운티 — Rain and storm preparedness (확인일 2027-01-01)): https://ready.lacounty.gov/rain/
• 원문(LA카운티 — Emergency 현황 (페이지 표시 2026-12-29 기준)): https://lacounty.gov/emergency/
• 원문(오렌지카운티 — El Niño 2026-27 (확인일 2027-01-01)): https://www.ocgov.com/el-nino
• 원문(오렌지카운티 보안관실 — Airport Fire): https://ocsheriff.gov/AirportFire
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 예보·경보·통제 정보는 시시각각 바뀌므로 발행 직전 다시 확인해야 한다.')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 — 이 파일의 기사 3건(승인 대기)이 나와야 한다. 0건이면 매체에 slug 'lkt-local-ca-tx' 카테고리가 없는 것
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'lkt-local-ca-tx' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n5-rain-%'
group by 1, 2, 3 order by 1;

select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'lkt-local-ca-tx' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n5-rain-%'
order by a.thumbnail_url;
