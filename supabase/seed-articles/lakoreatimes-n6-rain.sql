-- LA Korea Times 지역(남가주·텍사스) 섹션 '남가주 폭풍 갱신(2027-01-02 기준)' 기사 3건 (한글, 승인 대기) — 정부·공공기관 공개 안내를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA Korea Times), 섹션: categories.slug = 'lkt-local-ca-tx'
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다. 기자명 David Oh
--   · 출처: 미 기상청 LA/옥스나드·샌디에이고 토의·경보·폭풍 보고, LA카운티 공공사업국·비상 페이지·ready.lacounty.gov, 오렌지카운티·보안관실, OCTA, 캘트랜스 7지구, 연방 FEMA·FloodSmart, 211 LA (2027-01-02 확인)
--   · 사진: /sites/lakoreatimes/photos/lkt-n6-rain-01~03.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용). 캡션과 AI 메모에 명시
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
  ('lkt-local-ca-tx', 'in_review', '남가주 폭풍 2일 새벽 기준 ‘가장 센 비는 LA 남쪽으로’…일요일 오후 다시 비 예보', '<p>[LA Korea Times=David Oh 기자]&nbsp;미 기상청(NWS) LA·옥스나드 사무소는 2일(토) 오전 3시 51분 예보 토의에서 가장 강한 비가 LA카운티 관할 지역을 벗어나 LA 분지 남쪽으로 옮겨갔다고 밝혔다. 이 기사는 2027년 1월 2일 오전 기준이다.</p><img src="/sites/lakoreatimes/photos/lkt-n6-rain-01.webp" alt="비가 갠 뒤 젖은 도로와 야자수, 눈 덮인 먼 산이 보이는 남가주 도시의 아침"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 남가주 거리가 아니다.</em></p><p>LA·옥스나드 토의문 기준 홍수주의보는 2일 오전 4시, 해안 침수 주의보는 오전 9시, 높은 파도 주의보는 오후 2시까지다. 샌디에이고 사무소는 오전 2시 35분 토의에서 소나기가 오전 8시까지 잦아들고 홍수주의보도 그때 끝난다고 했다. 기상청 경보 자료에는 산타마가리타강·샌디에이고강(패션밸리)·빅토빌 모하비강의 홍수경보 3건이 2일 오후 2시 15분~7시에 끝나는 것으로 올라 있었다.</p><p>1일 최대 돌풍은 채츠워스 북쪽 시속 99마일, 크레스트라인 북서쪽 93마일로 보고됐다. 기록된 강수량 합계는 확인한 문서에 없어 쓰지 않는다.</p><p>남은 예보는 다시 비다. LA·옥스나드 사무소는 일요일 오후 한랭전선이 오면서 LA카운티에 비 확률 50%, 예상 강수량 0.5~1인치(산타모니카 산지 등에서 많음)라고 했다. 월요일에는 0.1~0.2인치가 더해진다. 샌디에이고 사무소는 땅이 젖어 있어 오렌지카운티에서 샌가브리엘 산지까지 도시 침수가 생길 수 있고, 1인치 이상 확률은 샌디에이고 북서부~오렌지카운티 30~40%라고 했다.</p><p>한국어 안내는 확인되지 않았다.</p>', '미 기상청은 2일 새벽 발표에서 가장 강한 비가 LA 남쪽으로 옮겨갔다고 밝혔다. 일요일 오후~월요일 다시 비가 오며 오렌지카운티 등에서 도시 침수 가능성이 있다.', '/sites/lakoreatimes/photos/lkt-n6-rain-01.webp', null::timestamptz, array['남가주 폭풍','기상청','경보 해제','예보'], '• 확인할 점: 기록된 강수량(관측 합계)은 LA·옥스나드·샌디에이고 사무소 토의문, 대문 페이지, 지역 폭풍 보고(LSR)·공공정보문(PNS) 어디에서도 확인하지 못했다. 본문에 ''확인하지 못했다'' 취지로 적었다. 기상청 기록 요약이 나오면 보완해야 한다.
• 확인할 점: 토의문 발표 시각(LOX 2일 오전 3:51, SGX 오전 2:35) 이후 경보가 해제·연장됐을 수 있다. 발행 직전 weather.gov/lox, weather.gov/sgx의 현재 경보를 다시 확인해야 한다. 경보 api.weather.gov 응답(플러드 경고 3건)은 조회 시각이 표시되지 않았고 LOX 발령분은 확인하지 못했다.
• 확인할 점: 토의문의 ''겨울폭풍경보 10am'' 구역 번호(377·380)가 어느 산지인지는 원문에서 확인하지 못해 ''산지 일부''로 썼다. 센트럴코스트·샌루이스오비스포 예보는 남가주 범위 밖이라 뺐다. 돌풍 수치는 1일 오후 공공정보문(PNS)으로 ''공식 자료 아님'' 표기가 있는 비공식 보고가 섞여 있다.
• 원문(미 기상청 LA/옥스나드 — Area Forecast Discussion (2027-01-02 오전 3:51 PST)): https://forecast.weather.gov/product.php?site=LOX&issuedby=LOX&product=AFD
• 원문(미 기상청 샌디에이고 — Area Forecast Discussion (2027-01-02 오전 2:35 PST)): https://forecast.weather.gov/product.php?site=SGX&issuedby=SGX&product=AFD
• 원문(미 기상청 — 활성 경보 API (확인일 2027-01-02)): https://api.weather.gov/alerts/active
• 원문(미 기상청 LA/옥스나드·샌디에이고 — Public Information Statement 최대 돌풍 (2027-01-01 오후 7:32·5:49 PST)): https://forecast.weather.gov/product.php?site=LOX&issuedby=LOX&product=PNS , https://forecast.weather.gov/product.php?site=SGX&issuedby=SGX&product=PNS
• 원문(미 기상청 LA/옥스나드·샌디에이고 대문 페이지 (2027-01-02 오전 7:08·7:10 PST)): https://www.weather.gov/lox/ , https://www.weather.gov/sgx/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 예보·경보·통제 정보는 시시각각 바뀌므로 발행 직전 다시 확인해야 한다.'),
  ('lkt-local-ca-tx', 'in_review', 'LA카운티 도로 통제 95건으로 늘어…화재 피해 지역 토석류 예보는 12월 29일 자료', '<p>[LA Korea Times=David Oh 기자]&nbsp;LA카운티 공공사업국은 2027년 1월 2일 오전 4시 30분 갱신한 도로 통제 목록에서 현재 통제가 95건이고 계획된 통제가 1건 더 있다고 밝혔다. 재난 대응 경로(디재스터 루트)에 걸린 통제는 25건이다. 12월 31일 저녁 갱신본의 63건보다 늘었다. 이 기사는 1월 2일 기준이다.</p><img src="/sites/lakoreatimes/photos/lkt-n6-rain-02.webp" alt="바리케이드가 놓인 비 젖은 산길과 흙과 돌이 쏟아진 비탈"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 통제 현장이 아니다.</em></p><p>목록 일부에 올라 있는 통제는 모두 ‘폭풍’이 사유다. 팜데일 애버뉴 P, 발리에르모 로드, 샌프란시스키토 캐년 로드(거주민·긴급차량만), 애거듀스 캐년 로드, 앤젤레스 국유림 이스트 포크 로드 등이다. 끝나는 시점은 전부 ‘미정’이다. 목록이 잘려 나머지는 확인하지 못했다.</p><p>화재 피해 지역 토석류 예보는 12월 29일 오전 8시 7분 갱신본이 마지막으로 확인됐다. 14개 지역이 모두 ‘2단계(더 넓은 곳에서 중간 수준의 토석류 가능)’이며 유효 기간은 1월 2일 오전 8시까지다. 이후 새 예보는 확인하지 못했다. 오렌지카운티 보안관실 페이지에는 트라부코 크릭·벨 캐년·핫스프링스 캐년 강제 대피 명령(12월 31일 오후 3시)이 있고 해제 안내는 없었다.</p><p>캘트랜스 7지구 뉴스에는 폭풍 관련 공지가 없었다. OC버스는 악천후 지연 가능 배너만 있고, 메트로 공지 페이지는 열리지 않아 확인하지 못했다.</p>', 'LA카운티 공공사업국은 2일 오전 4시 30분 기준 도로 통제가 95건이라고 밝혔다. 화재 피해 지역 토석류 예보는 12월 29일 갱신본이 마지막으로 확인됐다.', '/sites/lakoreatimes/photos/lkt-n6-rain-02.webp', null::timestamptz, array['도로 통제','토석류','LA카운티','남가주 폭풍'], '• 확인할 점: 공공사업국 목록은 페이지가 잘려 일부만 읽었다. 95건 전체 내용과 ''토석류·침수'' 사유는 확인하지 못했다. 본문의 도로 이름은 읽은 항목만이다. 한국어 표기(발리에르모 로드=Valyermo Road, 애거듀스=Agua Dulce, 샌프란시스키토=San Francisquito 등)는 발음 옮김이라 편집장 확인 권장.
• 확인할 점: 토석류 예보는 12월 29일 갱신본이며 1월 2일 오전 8시 유효기간 뒤 새 예보를 확인하지 못했다. LA카운티 비상 페이지에 나온 대피 경고·명령(SCL-NORLAND-A 강제 대피 1곳, 시각 표시 없음)은 기사에 쓰지 않았다. 페이지 시점이 섞여 현재 상태 확인이 안 됐다.
• 확인할 점: 오렌지카운티 보안관실 페이지에는 갱신 시각이 없어 12월 31일 오후 3시 명령이 1월 2일에도 유효한지 확인하지 못했다. 카운티 대문 페이지에는 1월 1일 도로 추가 통제가 언급됐으나 목록이 잘려 있었다.
• 확인할 점: 캘트랜스 7지구 뉴스에는 폭풍 공지 없이 1월 4~8일 계획 공사(101번 카후엥가 패스, 91번 서리토스~가디나)만 있어 쓰지 않았다. 고속도로 통제 수치는 확인하지 못했다. 메트로(metro.net 경보 페이지 404) 서비스 변경은 확인하지 못했다. 리버사이드·샌버나디노·샌디에이고 도로 통제는 확인된 공식 자료가 없어 쓰지 않았다.
• 원문(LA카운티 공공사업국 — Road Closures (2027-01-02 오전 4:30 갱신)): https://pw.lacounty.gov/roadclosures/
• 원문(LA카운티 공공사업국 — Mud and Debris Flow Forecast (2026-12-29 오전 8:07 갱신)): https://dpw.lacounty.gov/wrd/forecast/index.cfm
• 원문(오렌지카운티 보안관실 — Airport Fire (대피 명령 2026-12-31 오후 3:00 발효)): https://ocsheriff.gov/AirportFire
• 원문(오렌지카운티 정부 — 대문 페이지 (확인일 2027-01-02)): https://www.ocgov.com/
• 원문(캘트랜스 7지구 뉴스 (확인일 2027-01-02)): https://dot.ca.gov/caltrans-near-me/district-7/district-7-news
• 원문(OCTA — Rider Alerts (확인일 2027-01-02)): https://www.octa.net/getting-around/bus/oc-bus/rider-alerts/rider-alerts
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 예보·경보·통제 정보는 시시각각 바뀌므로 발행 직전 다시 확인해야 한다.'),
  ('lkt-local-ca-tx', 'in_review', '폭풍 뒤 주민 안내…침수 청소 전 사진 기록, 끊어진 전선 100피트 밖, 침수보험 청구 절차', '<p>[LA Korea Times=David Oh 기자]&nbsp;폭풍이 잦아든 2027년 1월 2일 기준으로, 공공기관 공식 페이지의 폭풍 뒤 행동 요령을 정리했다. 일요일 오후 다시 비가 예보돼 있다.</p><img src="/sites/lakoreatimes/photos/lkt-n6-rain-03.webp" alt="침수된 차고 바닥에서 양동이와 습식 청소기를 두고 일하는 주민의 뒷모습"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 가정집이 아니다.</em></p><p>Ready.gov는 당국이 안전하다고 할 때만 집에 돌아가고, 젖은 전기기구 근처나 물에 서 있을 때는 전기 장비를 만지지 말라고 한다. 홍수물에는 전기가 흐를 수 있다. LA카운티는 끊어진 전선에서 100피트 이상 떨어져 911에 알리라고 했다. 청소할 때는 장갑·장화·마스크를 쓰고 발전기는 바깥에서만 돌린다. 식수 안전 안내는 읽은 페이지에서 확인하지 못했고, 홍수물이 오염됐을 수 있다는 경고만 있다.</p><p>연방 홍수보험 안내는 피해 뒤 가능한 빨리 보험사에 알리고, 청소 전에 사진·영상으로 기록하라고 한다. 곰팡이는 보상되지 않는다. 사전 지급은 서류 없이 최대 5천 달러, 승인·서류가 있으면 최대 2만 달러이며 지급은 대개 4~8주 걸린다. LA카운티는 일반 주택보험이 홍수 피해를 보상하지 않는다고 안내한다. 이는 AI 점검이며 보험·법률 자문이 아니다.</p><p>진흙·토석류 문의는 LA카운티 공공사업국 엔지니어(800-933-0930)가 받는다. 강제 대피 명령으로 집을 떠난 가구는 211LA.org/el-nino에서 임시 주거 지원을 요청할 수 있고, 사이트는 한국어 화면을 고를 수 있다(전화 한국어 지원은 확인하지 못했다). 오렌지카운티는 폭풍 피해 신고 절차를 확인하지 못했다. 이번 폭풍에 대한 연방 재난 지원 대상 지정 여부도 확인하지 못했다.</p>', '폭풍이 잦아든 2일, 공식 페이지 안내를 정리했다. 끊어진 전선 100피트 밖, 청소 전 사진 기록, 침수보험 청구 절차를 담았다. 보험·법률 자문은 아니다.', '/sites/lakoreatimes/photos/lkt-n6-rain-03.webp', null::timestamptz, array['폭풍 피해','침수 청소','재난지원','보험 청구'], '• 확인할 점: 이번 폭풍에 대한 대통령·주지사 재난 선포나 FEMA 개인 지원 대상 지정은 읽은 자료에서 확인하지 못했다. 본문에 그렇게 적었다(FEMA 헬프라인 800-621-3362는 일반 안내라 뺐다). 쓰러진 나무 신고(공공사업국 문의 페이지), 오렌지카운티 서비스 요청 포털은 본문에서 뺐다. 오렌지카운티 폭풍 피해 신고 절차도 확인하지 못했다(risk.ocgov.com ''안전 위험'' 링크는 신고 절차로 확인하지 못해 뺐다).
• 확인할 점: 식수(수돗물) 안전 안내는 읽은 공식 페이지에서 확인하지 못해 쓰지 않았다(Ready.gov는 홍수물 오염 경고만). 전력 정전 현황은 확인하지 못했다.
• 확인할 점: 연방 홍수보험(NFIP) 안내 수치(사전 지급 5천·2만 달러, 4~8주)는 보험사·가입 여부에 따라 다르다. 캘리포니아주 보험국 페이지에서는 청구 절차·한국어 안내를 확인하지 못했다(한국어 확인 안 됨). 주택보험·민간 보험 청구는 각 보험사 약관을 따라야 한다. 보험·법률 자문 아님 한 줄을 본문에 넣었다.
• 확인할 점: LA카운티 비상 페이지는 임시 주거 지원(211 LA, Airbnb.org)을 ''강제 대피 명령으로 집을 떠난 가구'' 대상으로 적었다. 자격 요건 세부는 확인하지 못했다.
• 원문(연방 재난관리청 Ready.gov — Floods (확인일 2027-01-02)): https://www.ready.gov/floods
• 원문(연방 홍수보험 FloodSmart — Start a Claim (확인일 2027-01-02)): https://www.floodsmart.gov/recover/start-a-claim
• 원문(LA카운티 — Rain and storm preparedness (확인일 2027-01-02)): https://ready.lacounty.gov/rain/
• 원문(LA카운티 — Emergency (확인일 2027-01-02)): https://lacounty.gov/emergency/
• 원문(211 LA — El Niño (확인일 2027-01-02)): https://211la.org/el-nino
• 원문(오렌지카운티 — 대문 페이지 (확인일 2027-01-02)): https://www.ocgov.com/
• 원문(캘리포니아주 보험국 — Dealing with Catastrophes (확인일 2027-01-02)): https://www.insurance.ca.gov/01-consumers/140-catastrophes/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 예보·경보·통제 정보는 시시각각 바뀌므로 발행 직전 다시 확인해야 한다.')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 — 이 파일의 기사 3건(승인 대기)이 나와야 한다. 0건이면 매체에 slug 'lkt-local-ca-tx' 카테고리가 없는 것
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'lkt-local-ca-tx' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n6-rain-%'
group by 1, 2, 3 order by 1;

select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'lkt-local-ca-tx' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-n6-rain-%'
order by a.thumbnail_url;
