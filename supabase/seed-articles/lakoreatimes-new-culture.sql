-- LA korea times 문화 섹션 추가 기사 4건 (한글, 승인 대기) — 정부·공공기관·공식 주최 측 공개 안내를 바탕으로 AI가 새로 쓴 기사
-- Supabase SQL 에디터에서 한 번 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 매체: outlets.id = '72bb5531-db9f-4361-866f-b7ec35326ca6' (LA korea times), 섹션: categories.slug = 'culture'
--   · 상태: in_review(승인 대기), published_at 비움. 발행은 편집장이 한다
--   · 기자명: 편집장 David Oh. 본문 첫머리 [LA korea times=David Oh 기자]
--     David Oh 계정이 있으면 작성자도 그 계정 (없으면 이 매체 편집장 → 관리자 → 총관리자 계정. 기자명은 어느 경우나 David Oh)
--   · 출처: Pasadena Tournament of Roses·미국 국립공원관리청(NPS)·UCLA 해머 미술관·로스앤젤레스 현대미술관(MOCA) 공식 페이지 (2026-12-30 확인). 본문 끝에 AI 활용 표시
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-nw-pc-04~07.webp — 전부 AI 생성 설명용 이미지(힉스필드, 실제 사진 아님. 대표님 허용, 이번 기사 한정). 캡션과 AI 메모에 그 사실을 적었다. 배포가 끝난 뒤에 보인다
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
  ('culture', 'in_review', '새해 첫날 오전 8시 138회 로즈 퍼레이드…메트로 A선·TV 중계 안내', '<p>[LA korea times=David Oh 기자]&nbsp;제138회 로즈 퍼레이드가 2027년 1월 1일 오전 8시 패서디나에서 열린다. 주최 측인 토너먼트 오브 로지스는 올해 주제를 ‘환영(Welcome)’으로, 그랜드 마셜을 가수 돌리 파튼으로 정했다고 밝혔다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-04.webp" alt="겨울 아침 가로수 길을 지나가는 장미로 꾸민 꽃수레와 길가의 관람객"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 로즈 퍼레이드 장면이 아니다.</em></p><p>행진 경로는 약 5.5마일이다. 그린 스트리트와 오렌지 그로브 대로 모퉁이에서 출발해 오렌지 그로브를 따라 북쪽으로 간 뒤 콜로라도 대로에서 동쪽으로 꺾는다. 관람객 대부분은 콜로라도 대로 구간에서 본다. 12월 31일 오후 10시부터 1월 1일 오후 2시까지 콜로라도 대로(오렌지 그로브~시에라 마드레 대로) 등은 차량 통행이 막힌다.</p><p>주최 측은 주차 대신 대중교통을 권한다. 메트로 A선 델마·메모리얼 파크 역에서는 경로까지 두 블록, 레이크·앨런 역에서는 네 블록이다. 메트로링크도 퍼레이드를 위한 새벽 특별 열차를 운행한다고 알렸다.</p><p>직접 가지 않아도 볼 수 있다. 같은 시각 ABC·CNN·FOX·KTLA·NBC·텔레문도·유니비전 등이 생중계하며, 로스앤젤레스 타임스 등 스트리밍 제공 업체도 있다. 퍼레이드 뒤에는 꽃수레를 가까이서 보는 ‘플로트페스트’가 1월 1일 오후 1시 30분부터 3일 오후 4시까지 시에라 마드레 대로와 워싱턴 대로 일대에서 열린다.</p><p>자리·티켓·주차 요금은 주최 측 안내를 따라야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '제138회 로즈 퍼레이드가 1월 1일 오전 8시 패서디나 콜로라도 대로에서 열린다. 주최 측은 메트로 A선 이용과 TV 중계 시청을 안내했다.', '/sites/lakoreatimes/photos/lkt-nw-pc-04.webp', null::timestamptz, array['로즈 퍼레이드','패서디나','새해','메트로 A선','플로트페스트']::text[], '• 확인할 점: ‘환영(Welcome)’은 2027 주제의 직역, 그랜드 마셜 돌리 파튼은 주최 측 ‘Theme & Grand Marshal’ 페이지 기준. 한글 표기는 AI 표기.
• 확인할 점: 방송사·스트리밍 목록은 ‘Where to Watch’ 페이지(2026-12-23 갱신) 기준, 전체 목록은 쓰지 않고 일부만 적었다. 무료 관람 여부·좌석 요금은 자료에서 확인하지 못해 쓰지 않았다.
• 확인할 점: 도로 통제 시간(12월 31일 오후 10시~1월 1일 오후 2시)은 주최 측 안내 기준. 로즈볼 경기·티켓은 다루지 않았다. 발행 시점이 1월 1일 이후라면 기사 폐기.
• 원문(Pasadena Tournament of Roses — 138th Rose Parade presented by Honda (확인일 2026-12-30)): https://tournamentofroses.com/event/rose-parade/
• 원문(Pasadena Tournament of Roses — Theme & Grand Marshal (확인일 2026-12-30)): https://tournamentofroses.com/events/about-rose-parade/
• 원문(Pasadena Tournament of Roses — Where to Watch (2026-12-23)): https://tournamentofroses.com/where-to-watch/
• 원문(Pasadena Tournament of Roses — Floatfest: A Rose Parade Showcase (확인일 2026-12-30)): https://tournamentofroses.com/events/floatfest-a-rose-parade-showcase/
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('culture', 'in_review', '2027년 국립공원 무료 입장일 5일…2월 15일 프레지던츠데이부터', '<p>[LA korea times=David Oh 기자]&nbsp;미국 국립공원관리청(NPS)은 2027년 입장료를 받는 모든 관리청 지점이 무료로 문을 여는 날을 다섯 번 정했다고 안내했다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-05.webp" alt="황금빛 저녁 햇살 속 조슈아 나무와 바위 사이 길을 걷는 두 등산객"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 실제 국립공원 사진이 아니다.</em></p><p>날짜는 2월 15일 프레지던츠데이(워싱턴 탄생일), 6월 14일 플래그데이, 8월 25일 국립공원관리청 창설 기념일, 10월 27일 시어도어 루스벨트 탄생일, 11월 11일 재향군인의 날이다. 2027년 목록에는 1월의 마틴 루서 킹 주니어 데이가 들어 있지 않다. 관리청은 이날 입장료는 받지 않지만 시간제 입장권이나 예약 요금 등 다른 요금은 있을 수 있다고 덧붙였다.</p><p>같은 페이지의 비거주자 요금 안내에는 미국 시민권자와 영주권자만 무료 입장일을 쓸 수 있고, 비거주자는 입장료와 비거주자 요금을 내야 한다는 문장이 있다. 한국에서 가족이 방문하는 경우 미리 확인하는 것이 좋다. 비거주자 요금(16세 이상 100달러)이 붙는 국립공원으로는 요세미티·세쿼이아&킹스캐년·그랜드캐니언·자이언 등 11곳이 적혀 있다.</p><p>관리청은 연간 이용권 안내와 비거주자 연간 이용권(250달러) 안내도 같은 페이지에 올렸다. 가려는 공원이 입장료를 받는지는 해당 공원 페이지에서 확인할 수 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '국립공원관리청은 2027년 입장료 무료 날을 2월 15일, 6월 14일, 8월 25일, 10월 27일, 11월 11일로 안내했다.', '/sites/lakoreatimes/photos/lkt-nw-pc-05.webp', null::timestamptz, array['국립공원','무료 입장일','NPS','프레지던츠데이','비거주자 요금']::text[], '• 확인할 점: 같은 페이지 안에서 ‘free admission to everyone’(무료 입장일 목록 부분)과 ‘Free entrance days only apply to US citizens and permanent residents’(비거주자 요금 부분)가 함께 있다. 두 문장을 모두 전했고 어느 쪽이 우선하는지는 판단하지 않았다. 발행 전 관리청 확인 필요.
• 확인할 점: 6월 14일 원문 표기는 ‘Flag Day and President Trump’s birthday’. 기사에는 플래그데이만 썼다. 한글 날짜 명칭은 AI 표기.
• 확인할 점: 비거주자 요금 100달러(16세 이상) 적용 공원은 원문 11곳 중 4곳만 이름을 적었다. 연간 이용권·비거주자 연간 이용권 250달러는 원문 기준. 페이지 갱신일 2026-12-15.
• 원문(미국 국립공원관리청 — Entrance Passes (확인일 2026-12-30, 갱신 2026-12-15)): https://www.nps.gov/planyourvisit/passes.htm
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('culture', 'in_review', '해머 미술관 입장 무료…1월 1일 휴관, 칼랑 회고전은 2월 28일까지', '<p>[LA korea times=David Oh 기자]&nbsp;UCLA가 운영하는 웨스트우드의 해머 미술관(Hammer Museum)은 입장이 무료이고 사전 예약도 필요 없다고 홈페이지에 밝혔다. 주소는 윌셔 대로 10899번지다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-06.webp" alt="흰 벽에 추상화가 걸린 밝은 미술관 전시실과 관람객들의 뒷모습"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). 해머 미술관의 실제 전시실이 아니다.</em></p><p>개관 시간은 화~일요일 오전 11시~오후 6시이고 월요일은 쉰다. 12월 31일은 오후 4시에 문을 닫고 새해 첫날인 1월 1일은 하루 종일 휴관한다. 10명 이상 단체는 자율 관람 단체로 등록해야 한다.</p><p>현재 전시 중에는 레바논 출신 작가 위게트 칼랑의 ‘A Life in a Few Lines’(2026년 9월 27일~2027년 2월 28일), 자메이카 출신 작가 마비스 푸지의 ‘Mobile Images’(10월 11일~2월 28일), 펠리페 바에사의 ‘Anima’(11월 21일~4월 4일)가 있다. 소규모 ‘해머 프로젝트’ 시리즈의 마이크 클라우드(1월 3일까지)와 비베케 마시니(1월 17일까지) 전시는 곧 끝난다.</p><p>주차는 미술관 지하에서 할 수 있다. 홈페이지에는 미술관 확인을 받으면 처음 3시간 9달러, 이후 20분마다 3달러(하루 최대 30달러)이고, 평일 오후 5시 이후와 주말은 9달러 정액이라고 적혀 있다. 윌셔 대로 지하철 공사로 교통이 막힐 수 있다고도 안내했다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '해머 미술관은 입장이 무료이고 예약이 필요 없다. 12월 31일은 오후 4시에 닫고 1월 1일은 휴관하며, 칼랑·푸지 전시는 2월 28일까지다.', '/sites/lakoreatimes/photos/lkt-nw-pc-06.webp', null::timestamptz, array['해머 미술관','웨스트우드','무료 전시','LA 미술관','새해']::text[], '• 확인할 점: 작가·전시 제목 한글 표기(위게트 칼랑 Huguette Caland, 마비스 푸지 Mavis Pusey, 펠리페 바에사 Felipe Baeza, 마이크 클라우드, 비베케 마시니)는 AI 표기. 편집장 확인 필요. 전시 제목은 원어 그대로 둠.
• 확인할 점: 작가 국적(레바논 출신, 자메이카 출신)은 전시 소개 문구 요약. 휴관·단축 시간은 홈페이지 공지 기준이며 폭풍 등으로 바뀔 수 있다. 주차 요금은 ‘미술관 확인(validation)’ 조건 포함 원문 기준.
• 확인할 점: 사진은 해머 미술관 실제 전시실이 아닌 설명용 이미지. 발행 시 실제 사진으로 교체해도 된다. 폐관 이후(1월 3일 이후)에는 종료 전시 문구 수정.
• 원문(UCLA 해머 미술관 — Hours & Directions (확인일 2026-12-30)): https://hammer.ucla.edu/visit
• 원문(UCLA 해머 미술관 — Exhibitions (확인일 2026-12-30)): https://hammer.ucla.edu/exhibitions
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.'),
  ('culture', 'in_review', 'MOCA 그랜드 애비뉴 일반 입장 무료…비쿠냐 전시 6월 6일까지', '<p>[LA korea times=David Oh 기자]&nbsp;로스앤젤레스 현대미술관(MOCA)은 다운타운 그랜드 애비뉴 관(250 S. Grand Ave.)의 일반 입장이 무료이며 사전 예약을 권한다고 홈페이지에 밝혔다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-pc-07.webp" alt="천장에서 늘어진 실과 섬유 설치 작품을 올려다보는 관람객"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님). MOCA 전시와 무관한 설명용 이미지다.</em></p><p>개관 시간은 화~금요일 오전 11시~오후 5시, 토·일요일 오전 11시~오후 6시이고 월요일은 쉰다. 매달 첫째 목요일은 밤 8시까지 연다. 12월 31일은 오후 3시에 일찍 닫고, 새해 첫날은 휴관한다.</p><p>현재 전시는 네 개다. 작가 세실리아 비쿠냐의 ‘The Dream of Water: Quipu of Encounters Maricunga’와 줄리앙 샤리에르의 ‘Deep End’는 2026년 11월 15일부터 2027년 6월 6일까지, 소장품전 ‘In These Times’와 알렉산더 아포스톨의 ‘Regime: Dramatis Personae’는 1월 3일까지다.</p><p>미술관은 2월 23일 시작하는 ‘Afterlives: Japanese American Artists and the Postwar Era’(9월 12일까지)도 예고했다. 같은 홈페이지에 따르면 리틀 도쿄의 게펜 컨템포러리는 설치 작업 때문에 임시 휴관 중이다. 1월 7일과 9일에는 투어·대담 행사도 잡혀 있다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'MOCA 그랜드 애비뉴는 일반 입장이 무료이며 예약을 권한다. 12월 31일은 오후 3시에 닫고 1월 1일은 휴관하며 비쿠냐·샤리에르 전시는 6월 6일까지다.', '/sites/lakoreatimes/photos/lkt-nw-pc-07.webp', null::timestamptz, array['MOCA','현대미술관','다운타운 LA','무료 입장','LA 전시']::text[], '• 확인할 점: 작가 한글 표기(세실리아 비쿠냐 Cecilia Vicuña, 줄리앙 샤리에르 Julian Charrière, 알렉산더 아포스톨 Alexander Apóstol)는 AI 표기. 편집장 확인 필요.
• 확인할 점: 홈페이지는 ‘first Thursday of every month’ 연장 개관(오후 8시까지)을 적고 있다. 1월 7일 대담 행사의 정확한 이름·시간은 쓰지 않았다.
• 확인할 점: 게펜 컨템포러리는 ‘temporarily closed for deinstallation and installation’(홈페이지). ‘2월 23일 시작 Afterlives 전시’는 Upcoming 목록 기준. 일부 전시는 1월 3일 종료라 발행 시점에 따라 문구 수정 필요.
• 확인할 점: 사진은 MOCA 실제 전시가 아닌 설명용 이미지. 발행 시 실제 사진으로 교체해도 된다.
• 원문(로스앤젤레스 현대미술관 MOCA — Plan Your Visit (확인일 2026-12-30)): https://www.moca.org/visit
• 원문(로스앤젤레스 현대미술관 MOCA — Exhibitions (확인일 2026-12-30)): https://www.moca.org/exhibitions
• 이용 조건: 글 — 공개 자료를 바탕으로 새로 씀(문장 복사 없음) / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 사진·실제 장소가 아니며 글자·로고·인물 식별 요소를 넣지 않았다
• 상태: 승인 대기(in_review). AI가 작성한 초안이며 발행은 편집장이 확인한 뒤 한다. 이민·법률 관련 내용은 AI 점검이며 법률 자문이 아니다.')
) as v(section, status, title, body, excerpt, thumb, published_at, tags, notes)
join categories c on c.outlet_id = ctx.outlet_id and c.slug = v.section
where not exists (select 1 from articles a where a.outlet_id = ctx.outlet_id and a.title = v.title);

-- 확인 (섹션별 기사 수·상태·기자명) — 이 파일의 문화 기사 4건(승인 대기)이 나와야 한다. 0건이면 매체에 slug 'culture' 카테고리가 없는 것
select c.name as "섹션", a.byline as "기자명", a.status as "상태", count(*) as "기사 수"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'culture' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-nw-pc-%'
group by 1, 2, 3 order by 1;

-- 확인 (제목·사진·AI 메모 유무)
select a.title, a.status, a.byline, a.published_at, a.thumbnail_url, a.ai_notes is not null as "AI 메모"
from articles a join categories c on c.id = a.category_id
where a.outlet_id = '72bb5531-db9f-4361-866f-b7ec35326ca6' and c.slug = 'culture' and a.thumbnail_url like '/sites/lakoreatimes/photos/lkt-nw-pc-%'
order by a.thumbnail_url;
