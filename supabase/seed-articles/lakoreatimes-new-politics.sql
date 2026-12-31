-- LA korea times 정치 섹션 추가 기사 3건 (한글, 승인 대기) — 정부·공공기관·공식 주최 측 공개 안내를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA korea times), 섹션: categories.slug = 'politics'
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다
--   · 기자명: 편집장 David Oh. 본문 첫머리 [LA korea times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 → 관리자 → 총관리자 계정. 기자명은 어느 경우나 David Oh)
--   · 출처: 캘리포니아 개인정보보호청(CalPrivacy)·캘리포니아 검찰총장실·LA카운티 등록관·기록관 공개 자료 (2026-12-30 확인). 본문 끝에 AI 활용 표시
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-nw-pc-01~03.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용, 이번 기사 한정). 캡션과 AI 메모에 그 사실을 적었다. 배포가 끝난 뒤에 보인다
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
  ('politics', 'in_review', '브라우저 ‘판매·공유 거부’ 신호 1월 시행…개인정보 삭제는 DROP으로', '<p>[LA korea times=David Oh 기자]&nbsp;캘리포니아 개인정보보호청(CalPrivacy, 옛 CPPA)은 2025년 10월 주지사가 서명한 ‘옵트 미 아웃 법(California Opt Me Out Act, AB 566)’이 2027년 1월 시행되면 웹 브라우저에 개인정보 ‘판매·공유 거부’ 기능이 들어간다고 밝혔다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-01.webp" alt="노트북 자판을 치는 손과 흐릿한 웹 브라우저 화면"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 기사 내용과 직접 관련은 없다.</em></p><p>이 법에 따라 캘리포니아에서 쓰이는 브라우저는 이용자가 쉽게 켤 수 있는 ‘옵트아웃 선호 신호(OOPS)’ 설정을 제공해야 한다. 켜 두면 브라우저가 방문하는 웹사이트마다 개인정보를 팔거나 공유하지 말라는 뜻을 자동으로 알린다. 청은 지금까지는 사이트마다 따로 거부 의사를 밝히거나 이 신호를 지원하는 일부 브라우저를 써야 했다고 설명했다.</p><p>이미 퍼진 정보를 지우는 방법도 있다. 청은 ‘삭제 요청·옵트아웃 플랫폼(DROP)’으로 캘리포니아 주민이 한 번의 요청만으로 등록된 모든 정보중개업체(데이터 브로커)에 개인정보 삭제를 요구할 수 있다고 안내한다. 청 웹사이트에는 2026년 1월 1일부터 이용할 수 있다고 적혀 있다.</p><p>청 사무국장은 올해 1월 자료에서 정보중개업체의 개인정보 판매가 걱정되면 DROP에 가입하라고 권했고, 한국·프랑스·영국의 개인정보 감독기관과 정보를 나누고 있다고 소개했다. 신청 방법과 대상은 privacy.ca.gov에서 확인할 수 있다.</p><p>이 기사는 청의 공개 자료만 바탕으로 했다. 브라우저별 기능 제공 시기와 DROP 이용 조건은 발행 시점에 달라질 수 있다. AI 점검, 법률 자문 아님.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '캘리포니아 개인정보보호청은 2027년 1월 시행되는 옵트 미 아웃 법에 따라 브라우저에 판매·공유 거부 신호 설정이 들어가며, DROP으로 정보중개업체에 삭제를 한 번에 요청할 수 있다고 안내했다.', '/sites/lakoreatimes/photos/lkt-nw-pc-01.webp', null::timestamptz, array['개인정보','옵트 미 아웃 법','DROP','데이터 브로커','캘리포니아 신법']::text[], '• 확인할 점: ‘옵트 미 아웃 법’은 AI가 옮긴 임시 표기(원문 California Opt Me Out Act). ‘정보중개업체’는 data broker의 직역. 한국 언론의 통용 표기가 있으면 맞출 것.
• 확인할 점: ‘2027년 1월 시행’은 2025-10-08 청 보도자료 문구(takes effect in January 2027)이며 정확한 시행일은 자료에 없다. 법안 본문(leginfo.legislature.ca.gov)은 봇 검사로 열리지 않아 읽지 못했다.
• 확인할 점: DROP 안내 페이지(privacy.ca.gov/drop)는 접속이 막혀 읽지 못했다. ‘2026-01-01부터 이용’은 청 정보중개업체 등록부 페이지, ‘한 번의 요청으로 모든 정보중개업체에 삭제 요구’는 2026-01-08 청 보도자료 문구. 신청 자격·처리 기간은 쓰지 않았다.
• 확인할 점: 청 이름이 CPPA에서 CalPrivacy로 바뀐 것은 청 사이트 표기 기준. 발행 전 최신 상황 확인 필요. 법률 자문 아님.
• 원문(캘리포니아 개인정보보호청 — Governor Signs Groundbreaking Privacy Bill Making It Easier for Californians to Protect Their Personal Data (2025-10-08)): https://cppa.ca.gov/announcements/2025/20251008_2.html
• 원문(캘리포니아 개인정보보호청 — CalPrivacy Brings New Round of Enforcement Actions Against Data Brokers (2026-01-08)): https://cppa.ca.gov/announcements/2026/20260108.html
• 원문(캘리포니아 개인정보보호청 — Data Broker Registry (확인일 2026-12-30)): https://cppa.ca.gov/data_broker_registry/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('politics', 'in_review', '항소법원 “리모델링 뒤 재임대 목적 엘리스법 퇴거 불가”…웨스트LA 아파트 사건', '<p>[LA korea times=David Oh 기자]&nbsp;롭 본타 캘리포니아 검찰총장은 12월 30일 성명에서 캘리포니아 항소법원(제2항소지구)이 임대료 규제 아파트 세입자의 퇴거 보호를 유지하는 판결을 내린 것을 환영했다. 사건은 ‘배링턴 플라자 세입자협회 대 더글러스 에밋사(Barrington Plaza Tenant Association v. Douglas Emmitt, Inc.)’다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-02.webp" alt="야자수가 늘어선 거리 옆의 중층 임대 아파트 건물"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 특정 건물과 기사 내용은 무관하다.</em></p><p>검찰총장실 설명에 따르면 웨스트 로스앤젤레스의 대형 임대료 규제 아파트 단지 소유주는 엘리스법(Ellis Act)의 예외 조항을 들어 수백 가구 세입자를 내보낸 뒤 건물을 고쳐 다시 임대하려 했다. 1심 법원은 엘리스법이 집주인이 임대업을 영구히 그만둘 의사가 있을 때만 퇴거 권리를 준다며 세입자협회 손을 들어 줬다.</p><p>항소법원은 12월 24일 1심 판결을 유지하며 리모델링 뒤 재임대하겠다는 계획은 엘리스법의 보호를 받지 못한다고 봤다. 본타 총장은 항소심에서 세입자 쪽을 지지하는 법정 의견서(amicus brief)를 냈다고 밝혔다.</p><p>총장은 성명에서 주택난이 심각한 가운데 집주인이 지켜야 할 세입자 보호법이 있으며, 어기면 검찰이 책임을 묻겠다는 취지로 말했다. 이 판결이 개별 세입자에게 어떻게 적용되는지는 판결문과 상담 기관을 통해 확인해야 한다.</p><p>이 기사는 검찰총장실 공개 자료만 바탕으로 했다. AI 점검, 법률 자문 아님.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '캘리포니아 항소법원이 웨스트LA 임대료 규제 아파트 단지의 엘리스법 퇴거 시도를 막은 1심 판결을 유지했다고 검찰총장실이 밝혔다.', '/sites/lakoreatimes/photos/lkt-nw-pc-02.webp', null::timestamptz, array['엘리스법','세입자 보호','임대료 규제','항소법원','로스앤젤레스']::text[], '• 확인할 점: ‘엘리스법’은 Ellis Act의 통용 표기. 사건명 표기와 한글 인명은 AI가 옮긴 것이므로 편집장 확인 필요.
• 확인할 점: 판결 내용은 검찰총장 성명의 ‘BACKGROUND’ 서술을 요약한 것이다. 판결문 원문은 읽지 못했다. 상고(캘리포니아 대법원 검토) 여부·판결 확정 시점은 자료에 없어 쓰지 않았다.
• 확인할 점: 12월 24일은 판결 날짜, 12월 30일은 성명 날짜(원문 기준). 코리아타운 등 특정 지역 세입자에게 미치는 영향은 자료에 없어 쓰지 않았다. 법률 자문 아님.
• 원문(캘리포니아 검찰총장실 — Attorney General Bonta Celebrates Decision Protecting California Tenants (2026-12-30)): https://oag.ca.gov/news/press-releases/attorney-general-bonta-celebrates-decision-protecting-california-tenants
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('politics', 'in_review', 'LA카운티 선거 한국어 안내 받는 법…언어 선호 설정하면 번역 우편투표 용지', '<p>[LA korea times=David Oh 기자]&nbsp;LA카운티 등록관·기록관(RR/CC)은 영어 외 18개 언어로 번역된 선거 자료와 구두 안내를 제공하며 한국어도 포함된다고 홈페이지에 밝혔다. 카운티는 주 기준보다 한 걸음 더 나아가 직접 표시할 수 있는 번역 투표용지를 준다고 설명했다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-03.webp" alt="투표소 칸막이 앞에서 투표용지를 넣는 유권자의 뒷모습"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 특정 투표소와 기사 내용은 무관하다.</em></p><p>한국어 안내를 받으려면 언어 선호를 정하면 된다. 이미 유권자로 등록돼 있다면 온라인 언어 신청서를 내거나, 샘플 투표 안내서 뒷면의 신청서를 보내거나, 언어 지원 전화 (800) 815-2666(3번)으로 요청한다. 한 번 정하면 이후 모든 선거에서 우편투표 용지와 샘플 투표 안내서를 번역본으로 받는다. 한국어 직통 번호는 213-358-2738이다.</p><p>카운티 어느 투표센터에서든 한국어 안내를 요청할 수 있고, 투표용지 표기 기기로 18개 언어 화면과 음성을 지원받는다. 센터별 필요에 맞춰 이중언어 선거 요원이 배치된다. 등록한 유권자는 온라인 ‘대화형 샘플 투표지’로 선택지를 미리 볼 수 있다.</p><p>한국어와 영어를 모두 할 수 있다면 선거 요원으로 지원하는 길도 있다. 카운티는 23개 서비스 언어를 쓰는 사람의 지원을 받는다고 안내했다. 다음 선거 일정은 등록관실 사이트에서 확인해야 한다.</p><p>이 기사는 LA카운티 등록관·기록관 공개 안내만 바탕으로 했다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LA카운티는 한국어를 포함한 18개 언어로 선거 자료를 제공한다. 언어 선호를 정하면 이후 선거마다 번역 우편투표 용지와 샘플 투표 안내서를 받는다.', '/sites/lakoreatimes/photos/lkt-nw-pc-03.webp', null::timestamptz, array['LA카운티','선거','한국어 안내','유권자','언어 접근']::text[], '• 확인할 점: ‘전화 (800) 815-2666, 3번(option 3)’과 한국어 직통 213-358-2738은 원문 표 기준. 발행 직전 번호 재확인 필요.
• 확인할 점: ‘18개 언어’는 번역 자료·음성 지원 언어, ‘23개 서비스 언어’는 전화·투표센터 구두 지원(신규 5개 포함) 기준으로 원문이 구분한다. 선거 요원 지원 조건은 ‘23개 언어 중 하나와 영어를 하는 사람’(원문)이며 한국어는 이에 포함.
• 확인할 점: 다음 선거 일정은 확인하지 못해 쓰지 않았다. 사진은 LA카운티 투표센터가 아닌 설명용 이미지. 발행 시 실제 사진으로 교체해도 된다.
• 원문(LA카운티 등록관·기록관 — Multilingual Services Program (확인일 2026-12-30)): https://www.lavote.gov/home/voting-elections/voter-education/multilingual-services-program
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명) — 이 파일의 정치 기사 3건(승인 대기)이 나와야 한다. 0건이면 매체에 slug 'politics' 카테고리가 없는 것
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'politics' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-nw-pc-%'
group by 1, 2, 3 order by 1;

-- 확인 (제목·사진·AI 메모 유무)
select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'politics' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-nw-pc-%'
order by a.thumbnail_url;
