# 지자체 산하 공공기관 보도자료 수집 진행표

원자료: 행정안전부 '지방공공기관 현황'(공공데이터포털 15114862, 2025-12-31 기준 CSV, 1,306곳). 직영기업(상하수도)·장학재단은 뺐다.
조사표: 운영 DB `public.public_org_survey` (구조·1차 서울·경기 251곳 목록은 `supabase/public-org-survey.sql`).
코드: 읽기 규칙은 `lib/press-local.ts` 의 `BOARDS` (`lg-pub-*`), 출처 등록은 `lib/press-sources.ts`.
규칙·원칙은 지자체 때와 같다(`docs/local-gov-progress.md`): 접속 대기열·봇 확인·로그인·차단을 우회하지 않고, 막히면 '불가'로 적고 넘어간다.

## 조사 방법
1. CSV에서 서울·경기 251곳을 조사표에 넣는다.
2. 운영 DB 서버에서 `net.http_get` 으로 홈페이지를 받아 '보도자료' 계열 메뉴 링크를 찾는다(`verdict`). 첫 화면이 이동 페이지면 한 번 따라간다.
3. 찾은 목록 페이지를 받아 최근(2026-10 이후) 날짜가 있는지 본다 → 등급 `tier`.
   A 보도자료 목록+최근 글 75 / B 언론보도 목록+최근 글 19 / C 목록은 있으나 불확실 39 / D 메뉴 못 찾음 66 / X 접속 불가 52 (2026-12-19, 서울·경기 251곳)
4. A등급 중 같은 게시판 틀을 묶어 읽기 규칙을 만들고, 목록·글이 실제로 읽히는지 저장한 HTML로 시험한 뒤 출처로 등록한다.

## 등록함 (코드만, 배포·수집 확인 전)
| 출처 키 | 기관 | 틀 |
|---|---|---|
| lg-pub-nowon-fmc | 서울 노원구시설관리공단 | fmcs/134 |
| lg-pub-eunpyeong-fmc | 서울 은평구시설관리공단 | fmcs/60 (외부 신문 기사 전재 글이 섞여 있음 — 저작권 주의) |
| lg-pub-yangcheon-fmc | 서울 양천구시설관리공단 | fmcs/103 |
| lg-pub-hswf | 화성시여성가족청소년재단 | fmcs/480 (사진 카드 목록) |
| lg-pub-hsbiz | 화성산업진흥원 | BBSMSTR_…59 (목록 button, 글 view.do?nttId= GET) |
| lg-pub-aict | 차세대융합기술연구원 | BBSMSTR_…02 (카드 목록) |

- 시험: 목록은 모두 10~20건·날짜가 읽혔고, 글 4~5건씩 본문 문단·사진이 읽혔다(노원은 첫 글이 스캔 이미지뿐이라 비었으나 나머지 4건은 읽힘).
- fmcs 틀: 글 주소 `?action=read&action-value=32자리`(세션과 무관하게 같은 값). 첨부(PDF·스캔 사진)만 있는 글은 본문이 비어 제목만 들어온다.
- 코드 변경: `BoardCfg` 에 `button`(목록 제목이 `<button onclick=…>`)·`title`(제목 칸 지정) 추가, `parseNttDetail` 은 접근성 숨김 글(`span.skip`)을 본문에서 뺀다.

### 같은 .do 게시판 계열 15곳 (2026-12-19)
| 출처 키 | 기관 | 글 열기 |
|---|---|---|
| lg-pub-seoulmetro | 서울교통공사 | board.do?menuIdx=547&bbsIdx= |
| lg-pub-happysd | 서울 성동구도시관리공단 | brd/m_14/view.do?seq= |
| lg-pub-gncity | 서울 강남구도시관리공단 | bbs/BMSR00054/view.do?boardId= (목록은 javascript:view(), 본문 앞 MP3 안내 문장은 뺌) |
| lg-pub-gfac | 강남문화재단 | gangnam.go.kr/office/gfac/board/gfac_media/글번호/view.do |
| lg-pub-si | 서울연구원 | bbs/view.do?key=…&pstSn= (본문이 짧은 요약뿐인 글이 많음) |
| lg-pub-gtrans | 경기교통공사 | web/lay1/bbs/S1T399C504/A/16/view.do?article_seq= |
| lg-pub-gfgf | 경기도미래세대재단 | web/lay1/bbs/S1T40C45/A/30/view.do?article_seq= (목록에 구분 열) |
| lg-pub-ansanuc | 안산도시공사 | bbsDetail.do?bbsIdx= (폼 전송이지만 GET 으로 열림, 한글 편집기 본문) |
| lg-pub-hu | 화성도시공사 | user/bbs/BD_selectBbs.do?q_bbscttSn= |
| lg-pub-ddcsiseol | 동두천시시설관리공단 | main/board/13/글번호/board_view.do (한글 편집기 본문) |
| lg-pub-gsic | 경기도사회적경제원 | board.do?idx=64자리&act=detail |
| lg-pub-gjf | 경기도일자리재단 | main/pst/view.do?pst_id=news_data&pst_sn= (카드 목록) |
| lg-pub-gcf | 김포문화재단 | main/pst/view.do?pst_id=news&pst_sn= |
| lg-pub-gcon | 경기콘텐츠진흥원 | gcon/bbs/B0000006/view.do?nttId= |
| lg-pub-syf | 수원시청소년청년재단 | web/board.do?menuIdx=300&bbsIdx= |

- 시험: 목록은 8~16건·날짜가 모두 읽혔고, 글 1~3건씩 본문이 읽혔다(저장한 HTML 기준). `decode` 에 `&ndash;`·`&mdash;` 추가.
- 주의: 경기도 소속 기관(일자리재단·콘텐츠진흥원 등)은 경기도 보도자료(gnews)에도 같은 글이 올라올 수 있어 보도자료함에 중복으로 보일 수 있다. 공공누리·이용 조건 확인 전.

### PHP·워드프레스 등 4곳 (2026-12-19)
| 출처 키 | 기관 | 틀 |
|---|---|---|
| lg-pub-ggwf | 경기복지재단 | 워드프레스 /archives/글번호 |
| lg-pub-amrf | 안산시상권활성화재단 | kboard ?uid=&mod=document (최근 글이 드문 편) |
| lg-pub-gfac-gwanak | 관악문화재단 | 글 주소가 제목 slug (PC·모바일 행 중복은 먼저 나온 행만 사용) |
| lg-pub-naruart | 광진문화재단 | press_view.php?idx= |

- 코드 변경: `parseBoardList` 의 표 읽기에서 같은 글 id 의 중복 행(PC용·모바일용)을 건너뛴다.

### 큰 기관 5곳 (2026-12-19)
| 출처 키 | 기관 | 비고 |
|---|---|---|
| lg-pub-i-se | 서울에너지공사 | '보도·해명' 게시판(해명자료가 섞일 수 있음) |
| lg-pub-sisul | 서울시설공단 | bbsMsgDetail.do?msg_seq=…&bcd=report |
| lg-pub-isdc | 성남도시개발공사 | 사진형 게시판 (글 본문은 첨부 줄 뒤 칸) |
| lg-pub-sto | 서울관광재단 | 글 주소에 제목 slug 가 필요(번호만으로는 404) |
| lg-pub-welfare-seoul | 서울시복지재단 | 같은 주소 + ?schM=view&id= |

## 제외 (사유)
- 서울주택도시개발공사(SH): 접속 대기열(NetFunnel) 스크립트가 붙은 글 열기 — 대기열은 우회하지 않으므로 제외.
- 서울물재생시설공단: 글 열기가 POST 전용(GET 은 빈 응답).
- 경기연구원: '보도자료 > 언론보도' 게시판(외부 기사 모음).
- 서울디자인재단·의정부도시공사: 글 열기가 스크립트 폼 전송·암호화 값이라 GET 주소를 찾지 못함(확인한 범위).
- 화성에프씨: 목록 제목이 글자 수 제한으로 잘려('…') 제목이 온전하지 않음.
- 평택시로컬푸드재단: 시험한 글 주소에서 본문이 읽히지 않음(갤러리·인기글 혼합 목록).
- 동대문문화재단(PHP, 글 열기는 GET 으로 열림)·서초문화재단: 글이 첨부(hwp)·사진 이미지뿐이라 본문 없음.
- 은평문화재단: 목록 링크가 외부 신문사(시사N 등) 기사.
- 성북구도시관리공단(gongdan.go.kr)·강남복지재단(welfare_report): 글이 사진(캡처 이미지)·첨부뿐이라 본문이 없음.
- 경기도의료원: 목록 링크가 경기도뉴스포털(gnews) 글로 연결 — 이미 수집하는 경기도 보도자료와 중복.
- 안산미래연구원: 목록 페이지가 21MB(이미지 내장)이고 최근 글이 드묾.
- 용인시청소년미래재단: 목록 링크가 외부 언론사 기사('언론보도').
- 평택시국제교류재단: 목록이 폼 전송(POST)이고 시험한 글이 채용 공고라 보도자료 게시판이 아님.
- 송파문화재단: 글 주소를 열면 홈페이지 첫 화면(songpaculture.or.kr)으로 넘어가 본문을 읽을 수 없음.
- 서울 중구시설관리공단(fmcs/401): 글이 PDF 첨부뿐이라 본문이 없음.
- 광명시청소년재단(ntt 118): 글이 사진·첨부뿐이라 본문이 없음.
- 부천도시공사(fmcs/163)·부천시여성청소년재단(ntt 11): '언론보도'(외부 기사 모음) 게시판.
- 여주도시공사(board/list.do): 글 열기가 POST 전용(GET 은 목록으로 돌아옴).

## 다음에 할 일
- A등급 나머지(약 28곳)는 기관별로 읽기 규칙이 필요하다(성남산업진흥원·한국도자재단·서울디자인재단 등 — 위에서 제외한 곳 포함 전수 재조사 필요).
- X(접속 불가 52곳) 재시도, 인천·광역시·도 확대.
- 이용 조건(공공누리 여부)은 기관마다 달라 확인 전이다.
