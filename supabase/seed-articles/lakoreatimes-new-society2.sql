-- LA korea times: 사회 섹션 추가 기사 2건 (한글, 소액 사건 법원 안내·LA카운티 노인 서비스 안내) — 승인 대기(in_review), 발행은 편집장이 한다
-- Supabase SQL 에디터에서 실행. 여러 번 실행해도 된다 (같은 제목 기사는 건너뛴다)
--   · 캘리포니아 법원 셀프헬프 센터(소액 사건·통역 안내), LA카운티 노인장애인국 공개 안내를 바탕으로 AI가 새로 쓴 기사
--     본문 끝에 AI 활용 표시. 기사마다 확인할 점·원문 주소·이용 조건을 AI 메모(ai_notes)에 남겼다
--   · 기자명: 편집장 David Oh. 본문 첫머리는 [LA korea times=David Oh 기자]
--   · 사진: 저장소 /sites/lakoreatimes/photos/lkt-nw-soc-09~10.webp — AI 생성 이미지(힉스필드, 설명용, 이번 기사에 한해 대표님 허용). 캡션에 표시했다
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
  ('society', 'in_review', '캘리포니아 소액 사건 법원, 변호사 없이 최대 1만 2,500달러까지 청구', '<p>[LA korea times=David Oh 기자]&nbsp;LA — 캘리포니아 법원은 셀프헬프 안내 사이트에서 소액 사건 법원(스몰클레임)을 이용하면 변호사 없이 비교적 적은 비용으로 돈 문제를 다툴 수 있다고 소개했다. 개인은 대체로 1만 2,500달러까지, 사업체는 6,250달러까지 청구할 수 있다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-09.webp" alt="법원 복도 나무 벤치 옆 탁자 위에 놓인 서류철과 펜(AI로 생성한 설명용 이미지, 실제 사진 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 법원 복도 나무 벤치 옆 탁자 위에 놓인 서류철과 펜</em></p><p>누구든 사람, 업체, 정부기관이 돈을 주어야 한다고 생각하면 소송을 낼 수 있다. 접수비는 30달러에서 100달러 사이이고, 낼 형편이 안 되면 수수료 면제를 신청할 수 있다. 다만 법정에는 변호사를 대리인으로 데려갈 수 없다. 사전에 법률 자문을 받는 것은 가능하다고 안내했다.</p><p>안내문은 소송을 내기로 했다면 먼저 상대에게 돈이나 원하는 바를 요구하는 것이 첫 단계라고 설명했다. 소송을 낼 수 있는 기한은 서면 계약 위반 4년, 구두 계약 위반 2년, 인적 피해 2년, 재산 피해 3년 등으로 사례가 달라 늦으면 청구를 잃을 수 있다. 사업체는 공식 등록 이름으로 소송을 내야 하고, 상대가 캘리포니아 밖에 살면 소액 법원에서 다루지 못할 수 있다. 한 해에 두 번을 넘어 소송을 낼 때는 2,500달러 이하 청구만 가능하다.</p><p>법원 통역은 무료로 제공되며, 사건 번호와 필요한 언어를 적은 요청서(INT-300)를 가능한 한 일찍 법원에 내야 한다. 사이트 소액 사건 안내는 영어와 스페인어판만 확인됐고, 한국어 통역 여부는 담당 법원에 문의해야 한다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', '캘리포니아 법원 셀프헬프 사이트는 소액 사건 법원에서 개인은 대체로 1만 2,500달러, 사업체는 6,250달러까지 청구할 수 있고 접수비는 30~100달러라고 안내했다.', '/sites/lakoreatimes/photos/lkt-nw-soc-09.webp', null::timestamptz, array['소액 사건','스몰클레임','캘리포니아 법원','법원 통역','소송 비용']::text[], '• 확인할 점: 원문 페이지에 게시일이 없고 하단 표기가 ''© 2026'' 뿐이다. 2026-12-31 접속 시점 내용이며 금액·수수료는 발행 직전 다시 확인할 것. 접수비 30~100달러는 청구 금액별 구간을 원문에서 확인하지 못해 범위로만 썼다.
• 확인할 점: ''먼저 상대에게 요구''는 원문에 법적 의무라고 적혀 있지 않아 ''첫 단계''로만 썼다. 소송 제기 기한 예시(4·2·2·3년)는 일반 예시이며 정부기관 상대 소송은 기한이 다르다.
• 확인할 점: 소액 사건 안내 페이지는 스페인어판 링크만 있고 한국어판·한국어 통역 가능 여부는 확인하지 못했다(통역은 무료, 사전 요청, INT-300 양식 — 일반 통역 안내 페이지 기준, 소액 사건 전용 설명은 아님). 법원별 요청 기한은 각 법원 안내를 봐야 한다.
• 확인할 점: 소송 접수·송달 방법, 소액 사건 상담관 무료 여부, 시작 절차 세부는 원문에서 확인하지 못해 쓰지 않았다. 이민·법률 관련 내용이므로 AI 점검, 법률 자문 아님.
• 원문(캘리포니아 법원 — Small claims in California (2026-12-31 접속)): https://selfhelp.courts.ca.gov/small-claims-california
• 원문(캘리포니아 법원 — Before you start a small claims case (2026-12-31 접속)): https://selfhelp.courts.ca.gov/small-claims/before-you-start
• 원문(캘리포니아 법원 — Request an interpreter (2026-12-31 접속)): https://selfhelp.courts.ca.gov/ask-interpreter
• 이용 조건: 글 — 공공기관 안내 페이지를 바탕으로 새로 씀 / 사진 — AI 생성 이미지(힉스필드), 설명용. 실제 장면이 아니며 캡션에 그렇게 밝혔다
• 상태: 승인 대기(AI 초안). 기자명 David Oh. 법적 검수는 AI 점검이며 법률 자문이 아님'),
  ('society', 'in_review', 'LA카운티 노인장애인국, 60세 이상 식사·재가 돌봄·보험 상담 안내', '<p>[LA korea times=David Oh 기자]&nbsp;LA — LA카운티 노인장애인국(Aging & Disability)은 60세 이상 주민을 위한 식사, 재가 지원, 보험·법률 상담 프로그램을 운영한다고 홈페이지에서 안내했다. 이 부서는 LA시를 제외한 카운티 전역의 지역 노인 지원 기관(Area Agency on Aging) 역할을 한다.</p><img src="/sites/lakoreatimes/photos/lkt-nw-soc-10.webp" alt="햇빛이 드는 시니어 센터 식당의 식탁과 점심 쟁반(AI로 생성한 설명용 이미지, 실제 사진 아님)"><p><em>▲ AI로 생성한 설명용 이미지(실제 사진 아님): 햇빛이 드는 시니어 센터 식당의 식탁과 점심 쟁반</em></p><p>프로그램에는 집으로 배달하거나 모여서 먹는 노인 식사 사업, 만성질환·낙상 예방 강좌, 지역 시니어 센터를 통한 긴급 식품 지원이 들어 있다. 집에서 개인 돌봄과 가사를 돕는 서비스, 지역 서비스를 연결하는 사례 관리, 무보수 가족 돌봄자를 위한 상담·교육·휴식 지원도 소개됐다.</p><p>건강보험 상담(HICAP)은 메디케어·메디칼·장기요양보험을, 법률 지원은 노인과 돌봄자를 위한 무료 법률 상담과 대리를 다룬다. 요양시설 입소자를 위한 옹호 사업과 시간제 유급 직업 훈련 프로그램도 있다. 프로그램별 자격과 신청 방법은 안내 페이지에 나와 있지 않아 문의가 필요하다.</p><p>어디서 시작할지 모르면 정보·상담 전화 1-800-510-2020이나 211로 연락하면 된다. 노인·부양가족 학대 신고 전화는 1-877-477-3646이며 청각장애인용 연결은 711이다. 사이트에는 언어 선택 기능과 무료 언어 지원 안내가 있으나 한국어 상담이 되는지는 확인되지 않았다.</p><p><em>이 기사는 공개 자료를 바탕으로 AI의 도움을 받아 작성되었습니다.</em></p>', 'LA카운티 노인장애인국은 60세 이상을 위한 식사, 재가 지원, 보험·법률 상담 프로그램을 소개했다. 안내 전화는 1-800-510-2020이다.', '/sites/lakoreatimes/photos/lkt-nw-soc-10.webp', null::timestamptz, array['노인 복지','LA카운티','시니어 서비스','노인장애인국','건강보험 상담']::text[], '• 확인할 점: 두 페이지 모두 게시일이 없어 2026-12-31 접속 시점 내용이다. 전화번호·프로그램은 발행 직전 ad.lacounty.gov 에서 다시 확인할 것.
• 확인할 점: 원문은 ''60세 이상을 위한 서비스를 계획·제공''이라고만 밝히며 프로그램별 자격·소득 조건·신청 방법·비용은 적지 않았다. 무료라고 원문에 명시된 것은 보험 상담(HICAP)과 법률 지원(TLAP)뿐이라 그것만 ''무료''라고 썼다.
• 확인할 점: ''LA시 제외, 시는 별도 지원 기관''은 검색 결과에 인용된 부서 설명을 근거로 한 것으로 소개 페이지 본문에서는 직접 확인하지 못했다. LA시 거주 한인은 시 노인국 안내를 따로 확인해야 한다고 발행 때 덧붙일 수 있다.
• 확인할 점: 사이트에 언어 선택과 무료 언어 지원 안내는 있으나 한국어를 명시하지 않았다. 한인 시니어 센터(Asian Community Service Center) 정보는 공식 페이지에서 확인하지 못해 쓰지 않았다. 본사 전화·센터(1-800-689-8514)·교통(1-888-863-7411) 번호는 뺐다.
• 원문(LA카운티 노인장애인국 — Older Adult Services (2026-12-31 접속)): https://ad.lacounty.gov/services/older-adult-services/
• 원문(LA카운티 노인장애인국 — Language Access (2026-12-31 접속)): https://ad.lacounty.gov/language-access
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
