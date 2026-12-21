export type PressSource = {
  key: string
  name: string
  url: string
  // newswire: 목록은 RSS, 전문은 기사 페이지에서 가져온다 / rss: RSS 설명란을 그대로 전문으로 쓴다
  // foreign: 해외 언론(영문) 기사. 목록은 RSS 요약만, 전문은 열 때 기사 페이지에서 읽는다.
  //          보도자료가 아니므로 AI는 번역하지 않고 출처를 밝힌 한국어 기사로 새로 쓴다 (매체 설정 '해외 언론 자료 받기'를 켠 매체만 본다)
  //   us: 미국(영문) 출처. 영문 매체(site.lang = en)만 본다. 목록은 RSS, 전문은 기사 페이지에서 읽고, AI가 영어 기사로 새로 쓴다
  kind: 'newswire' | 'rss' | 'foreign' | 'us' | 'gov'
  // gov: 지자체 게시판을 직접 읽는 출처 (press-local.ts). adapter 가 읽는 방법을 정한다
  adapter?: 'ansan' | 'gnews' | 'pyeongtaek' | 'ntt' | 'board' | 'incheon' | 'seoul' | 'jeju' | 'gyeongbuk'
  // 미국 출처 중 매체 지역·기관 소식: 추천 탭에 키워드 없이도 늘 보인다 (전국 뉴스와이어는 추천 키워드가 제목에 있을 때만)
  local?: boolean
  // 해외 언론: 기사에 밝힐 매체 이름
  outlet?: string
}

// 해외 언론 묶음: 매체 설정에서 묶음마다 켠다 (출처 key 는 묶음의 앞글자로 시작한다)
export type ForeignTopic = 'israel' | 'education' | 'reformed' | 'mission' | 'thailand' | 'malaysia' | 'shipping' | 'kchurch'
export const FOREIGN_TOPICS: { key: ForeignTopic; prefix: string; label: string; hint: string }[] = [
  { key: 'israel', prefix: 'il-', label: '이스라엘 언론', hint: '예루살렘포스트·JNS·와이넷 등' },
  { key: 'education', prefix: 'ed-', label: '해외 교육·유학 언론', hint: 'Inside Higher Ed·The PIE News·ICEF Monitor 등' },
  { key: 'mission', prefix: 'ms-', label: '해외 선교 언론', hint: 'IMB·OMF·위클리프·ICC(박해받는 교회)·크리스채너티투데이' },
  { key: 'reformed', prefix: 'rf-', label: '해외 개혁주의·기독교교육 언론', hint: '가스펠코얼리션·리포메이션21·9Marks·고전기독교학교협회(ACCS) 등' },
  { key: 'thailand', prefix: 'th-', label: '태국 언론', hint: '태국관광청·방콕포스트·타이거 등' },
  { key: 'malaysia', prefix: 'my-', label: '말레이시아 언론', hint: 'MIDA(투자청)·베르나마·말레이메일 등' },
  { key: 'shipping', prefix: 'sh-', label: '해운·물류 업계 언론', hint: 'Splash247·gCaptain·Seatrade·Hellenic Shipping News' },
  { key: 'kchurch', prefix: 'kc-', label: '한국 교계 언론', hint: '기독신문·뉴스앤조이·기독일보' },
]
export const foreignTopicOf = (key: string): ForeignTopic | null => FOREIGN_TOPICS.find((t) => key.startsWith(t.prefix))?.key ?? null
// 미국(영문) 출처: 키가 us- 로 시작. 영문 매체만 보고, 한국어 매체는 보지 않는다
export const US_PREFIX = 'us-'
export const isUsSource = (key: string) => key.startsWith(US_PREFIX)
export const isForeignSource = (key: string) => foreignTopicOf(key) !== null || isUsSource(key)

// 뉴스와이어: 언론사가 하루 5건을 넘게 쓰려면 뉴스와이어의 사전 허락이 필요하다 (저작권 안내)
export const NEWSWIRE_DAILY_FREE = 5

export const PRESS_SOURCES: PressSource[] = [
  // ───── 미국(영문) 출처: 영문 매체(예: Breaking BCS) 전용 ─────
  { key: 'us-prn-texas', name: 'PR Newswire · Texas', outlet: 'PR Newswire', url: 'https://www.prnewswire.com/rss/texas-latest-news/texas-latest-news-list.rss', kind: 'us', local: true },
  { key: 'us-prn-sports', name: 'PR Newswire · Sports', outlet: 'PR Newswire', url: 'https://www.prnewswire.com/rss/sports-latest-news/sports-latest-news-list.rss', kind: 'us' },
  { key: 'us-prn-health', name: 'PR Newswire · Health', outlet: 'PR Newswire', url: 'https://www.prnewswire.com/rss/health-latest-news/health-latest-news-list.rss', kind: 'us' },
  { key: 'us-prn-consumer', name: 'PR Newswire · Consumer & lifestyle', outlet: 'PR Newswire', url: 'https://www.prnewswire.com/rss/consumer-products-latest-news/consumer-products-latest-news-list.rss', kind: 'us' },
  { key: 'us-prn-all', name: 'PR Newswire · All news', outlet: 'PR Newswire', url: 'https://www.prnewswire.com/rss/news-releases-list.rss', kind: 'us' },
  { key: 'us-tamu-today', name: 'Texas A&M Today', outlet: 'Texas A&M University', url: 'https://today.tamu.edu/feed/', kind: 'us', local: true },
  // 브라조스 밸리(브라이언·칼리지스테이션) 지역 공식 출처: 시청·대학·도서관 소식 (영문 매체 Breaking BCS 용)
  { key: 'us-cstx-news', name: 'City of College Station · News', outlet: 'City of College Station', url: 'https://www.cstx.gov/news/rss', kind: 'us', local: true },
  { key: 'us-bryan-news', name: 'City of Bryan · News', outlet: 'City of Bryan', url: 'https://www.bryantx.gov/news/rss', kind: 'us', local: true },
  { key: 'us-agrilife', name: 'Texas A&M AgriLife Today', outlet: 'Texas A&M AgriLife Today', url: 'https://agrilifetoday.tamu.edu/feed/', kind: 'us', local: true },
  { key: 'us-txgov', name: 'Office of the Texas Governor', outlet: 'Office of the Texas Governor', url: 'https://gov.texas.gov/news/rss', kind: 'us', local: true },
  { key: 'nw-hospital', name: '뉴스와이어 · 의료와 병원', url: 'https://api.newswire.co.kr/rss/industry/1007', kind: 'newswire' },
  { key: 'nw-elderly', name: '뉴스와이어 · 노인', url: 'https://api.newswire.co.kr/rss/industry/1901', kind: 'newswire' },
  { key: 'nw-welfare', name: '뉴스와이어 · 사회복지', url: 'https://api.newswire.co.kr/rss/industry/1903', kind: 'newswire' },
  { key: 'nw-medicine', name: '뉴스와이어 · 의학', url: 'https://api.newswire.co.kr/rss/industry/1002', kind: 'newswire' },
  { key: 'nw-pharma', name: '뉴스와이어 · 제약', url: 'https://api.newswire.co.kr/rss/industry/1001', kind: 'newswire' },
  { key: 'nw-device', name: '뉴스와이어 · 의료기기', url: 'https://api.newswire.co.kr/rss/industry/1006', kind: 'newswire' },
  { key: 'nw-gov', name: '뉴스와이어 · 중앙정부', url: 'https://api.newswire.co.kr/rss/industry/1407', kind: 'newswire' },
  { key: 'nw-public', name: '뉴스와이어 · 공공기관', url: 'https://api.newswire.co.kr/rss/industry/1409', kind: 'newswire' },
  // 국제물류·해운 (Shipping Times 등): 운송·산업·경제 분류
  { key: 'nw-logistics', name: '뉴스와이어 · 물류', url: 'https://api.newswire.co.kr/rss/industry/1802', kind: 'newswire' },
  { key: 'nw-shipping', name: '뉴스와이어 · 해운', url: 'https://api.newswire.co.kr/rss/industry/1805', kind: 'newswire' },
  { key: 'nw-airline', name: '뉴스와이어 · 항공사', url: 'https://api.newswire.co.kr/rss/industry/1804', kind: 'newswire' },
  { key: 'nw-shipbuilding', name: '뉴스와이어 · 조선', url: 'https://api.newswire.co.kr/rss/industry/404', kind: 'newswire' },
  { key: 'nw-ocean', name: '뉴스와이어 · 수산 해양', url: 'https://api.newswire.co.kr/rss/industry/414', kind: 'newswire' },
  { key: 'nw-trade', name: '뉴스와이어 · 무역과 박람회', url: 'https://api.newswire.co.kr/rss/industry/102', kind: 'newswire' },
  // 교육 (에듀와이드 등): 교육 일반·대학·초중등·유아·학원·온라인·직업교육
  { key: 'nw-edu', name: '뉴스와이어 · 교육 일반', url: 'https://api.newswire.co.kr/rss/industry/1101', kind: 'newswire' },
  { key: 'nw-university', name: '뉴스와이어 · 대학교', url: 'https://api.newswire.co.kr/rss/industry/1102', kind: 'newswire' },
  { key: 'nw-secondary', name: '뉴스와이어 · 중등교육', url: 'https://api.newswire.co.kr/rss/industry/1103', kind: 'newswire' },
  { key: 'nw-primary', name: '뉴스와이어 · 초등교육', url: 'https://api.newswire.co.kr/rss/industry/1104', kind: 'newswire' },
  { key: 'nw-academy', name: '뉴스와이어 · 학원', url: 'https://api.newswire.co.kr/rss/industry/1105', kind: 'newswire' },
  { key: 'nw-elearning', name: '뉴스와이어 · 온라인 교육', url: 'https://api.newswire.co.kr/rss/industry/1106', kind: 'newswire' },
  { key: 'nw-vocational', name: '뉴스와이어 · 직업교육', url: 'https://api.newswire.co.kr/rss/industry/1107', kind: 'newswire' },
  { key: 'nw-preschool', name: '뉴스와이어 · 유아교육', url: 'https://api.newswire.co.kr/rss/industry/1108', kind: 'newswire' },
  // 해외 교육·유학 언론 (에듀와이드 등 '해외 교육·유학 언론'을 켠 매체): 미국 대학·초중등, 국제 유학 동향, 에듀테크
  { key: 'ed-ihe', name: '해외 · 인사이드하이어에드', outlet: '인사이드하이어에드(Inside Higher Ed)', url: 'https://www.insidehighered.com/rss.xml', kind: 'foreign' },
  { key: 'ed-highereddive', name: '해외 · 하이어에드다이브', outlet: '하이어에드다이브(Higher Ed Dive)', url: 'https://www.highereddive.com/feeds/news/', kind: 'foreign' },
  { key: 'ed-k12dive', name: '해외 · K-12 다이브', outlet: 'K-12 다이브(K-12 Dive)', url: 'https://www.k12dive.com/feeds/news/', kind: 'foreign' },
  { key: 'ed-the74', name: '해외 · 더74', outlet: '더74(The 74)', url: 'https://www.the74million.org/feed/', kind: 'foreign' },
  { key: 'ed-hechinger', name: '해외 · 헤칭거리포트', outlet: '헤칭거리포트(The Hechinger Report)', url: 'https://hechingerreport.org/feed/', kind: 'foreign' },
  { key: 'ed-pie', name: '해외 · 더파이뉴스(유학)', outlet: '더파이뉴스(The PIE News)', url: 'https://thepienews.com/feed/', kind: 'foreign' },
  { key: 'ed-icef', name: '해외 · ICEF 모니터(유학)', outlet: 'ICEF 모니터(ICEF Monitor)', url: 'https://monitor.icef.com/feed/', kind: 'foreign' },
  { key: 'ed-edsurge', name: '해외 · 에드서지(에듀테크)', outlet: '에드서지(EdSurge)', url: 'https://www.edsurge.com/articles_rss', kind: 'foreign' },
  // 개혁주의·기독교교육 언론 (다음세대타임즈 등 '해외 개혁주의·기독교교육 언론'을 켠 매체): 개혁신학·교회·기독교학교·고전 기독교교육
  //   CiRCE 연구소·아퀼라리포트는 서버 접속을 막아(403) 원문을 읽을 수 없어 뺐다
  { key: 'rf-tgc', name: '해외 · 가스펠코얼리션', outlet: '가스펠코얼리션(The Gospel Coalition)', url: 'https://www.thegospelcoalition.org/feed/', kind: 'foreign' },
  { key: 'rf-ref21', name: '해외 · 리포메이션21', outlet: '리포메이션21(Reformation21)', url: 'https://www.reformation21.org/rss', kind: 'foreign' },
  { key: 'rf-9marks', name: '해외 · 9Marks(교회)', outlet: '9Marks', url: 'https://www.9marks.org/feed/', kind: 'foreign' },
  { key: 'rf-accs', name: '해외 · ACCS(기독교 고전교육 학교)', outlet: '고전기독교학교협회(ACCS)', url: 'https://classicalchristian.org/feed/', kind: 'foreign' },
  // 선교 언론 (월드미션타임즈 등 '해외 선교 언론'을 켠 매체): 선교 현장·미전도 종족·성경번역·박해 소식
  { key: 'ms-imb', name: '해외 · IMB(국제선교이사회)', outlet: 'IMB(미국 남침례교 국제선교이사회)', url: 'https://www.imb.org/feed/', kind: 'foreign' },
  { key: 'ms-wycliffe', name: '해외 · 위클리프(성경번역)', outlet: '위클리프 성경번역선교회(Wycliffe)', url: 'https://www.wycliffe.org/feed', kind: 'foreign' },
  { key: 'ms-icc', name: '해외 · ICC(박해받는 교회)', outlet: '국제기독연대(ICC)', url: 'https://www.persecution.org/feed/', kind: 'foreign' },
  { key: 'ms-ct', name: '해외 · 크리스채너티투데이', outlet: '크리스채너티투데이(Christianity Today)', url: 'https://www.christianitytoday.com/feed/', kind: 'foreign' },
  // 이스라엘 언론 (Israel Today 등 '이스라엘 언론'을 켠 매체). 타임스오브이스라엘·이스라엘하욤은 서버 접속을 막을 때가 있다
  { key: 'il-jpost', name: '해외 · 예루살렘포스트', outlet: '예루살렘포스트(The Jerusalem Post)', url: 'https://www.jpost.com/rss/rssfeedsisraelnews.aspx', kind: 'foreign' },
  { key: 'il-jpost-mideast', name: '해외 · 예루살렘포스트 중동', outlet: '예루살렘포스트(The Jerusalem Post)', url: 'https://www.jpost.com/rss/rssfeedsmiddleeastnews.aspx', kind: 'foreign' },
  { key: 'il-jpost-archaeology', name: '해외 · 예루살렘포스트 고고학', outlet: '예루살렘포스트(The Jerusalem Post)', url: 'https://www.jpost.com/rss/rssarchaeology', kind: 'foreign' },
  { key: 'il-jpost-judaism', name: '해외 · 예루살렘포스트 유대교', outlet: '예루살렘포스트(The Jerusalem Post)', url: 'https://www.jpost.com/rss/rssfeedsjudaism', kind: 'foreign' },
  { key: 'il-ynet', name: '해외 · 와이넷', outlet: '와이넷(Ynetnews)', url: 'https://www.ynetnews.com/Integration/StoryRss3082.xml', kind: 'foreign' },
  { key: 'il-jns', name: '해외 · JNS', outlet: 'JNS(Jewish News Syndicate)', url: 'https://www.jns.org/feed/', kind: 'foreign' },
  { key: 'il-inn', name: '해외 · 아루츠 셰바', outlet: '아루츠 셰바(Israel National News)', url: 'https://www.israelnationalnews.com/Rss.aspx', kind: 'foreign' },
  { key: 'il-cbn', name: '해외 · CBN 이스라엘', outlet: 'CBN 뉴스', url: 'https://www1.cbn.com/app_feeds/rss/news/rss.php?section=israel', kind: 'foreign' },
  // 태국 언론 (치앙마이 타임즈 등 '태국 언론'을 켠 매체): 관광청 공식 자료 + 영자 언론
  { key: 'th-tat', name: '해외 · 태국관광청 뉴스룸', outlet: '태국관광청(TAT)', url: 'https://www.tatnews.org/feed/', kind: 'foreign' },
  { key: 'th-bkkpost', name: '해외 · 방콕포스트', outlet: '방콕포스트(Bangkok Post)', url: 'https://www.bangkokpost.com/rss/data/topstories.xml', kind: 'foreign' },
  { key: 'th-bkkpost-biz', name: '해외 · 방콕포스트 경제', outlet: '방콕포스트(Bangkok Post)', url: 'https://www.bangkokpost.com/rss/data/business.xml', kind: 'foreign' },
  { key: 'th-thaiger', name: '해외 · 타이거', outlet: '타이거(The Thaiger)', url: 'https://thethaiger.com/feed', kind: 'foreign' },
  // 말레이시아 언론 (말레이시아 타임즈 등)
  { key: 'my-mida', name: '해외 · 말레이시아 투자청(MIDA)', outlet: '말레이시아 투자개발청(MIDA)', url: 'https://www.mida.gov.my/feed/', kind: 'foreign' },
  { key: 'my-bernama', name: '해외 · 베르나마', outlet: '베르나마(Bernama)', url: 'https://www.bernama.com/en/rssfeed.php?cat=general', kind: 'foreign' },
  { key: 'my-malaymail', name: '해외 · 말레이메일', outlet: '말레이메일(Malay Mail)', url: 'https://www.malaymail.com/feed/rss/malaysia', kind: 'foreign' },
  // 해운·물류 업계 언론 (Shipping Times 등)
  { key: 'sh-splash', name: '해외 · Splash247', outlet: '스플래시247(Splash247)', url: 'https://splash247.com/feed/', kind: 'foreign' },
  { key: 'sh-gcaptain', name: '해외 · gCaptain', outlet: 'gCaptain', url: 'https://gcaptain.com/feed/', kind: 'foreign' },
  { key: 'sh-seatrade', name: '해외 · 시트레이드 마리타임', outlet: '시트레이드 마리타임(Seatrade Maritime)', url: 'https://www.seatrade-maritime.com/rss.xml', kind: 'foreign' },
  { key: 'sh-hellenic', name: '해외 · 헬레닉 시핑뉴스', outlet: '헬레닉 시핑뉴스(Hellenic Shipping News)', url: 'https://www.hellenicshippingnews.com/feed/', kind: 'foreign' },
  // 한국 교계 언론 (선교·다음세대 매체): 한국어 기사 — 문장을 옮기지 않고 사실만 골라 새로 쓴다
  { key: 'kc-kidok', name: '교계 · 기독신문', outlet: '기독신문', url: 'https://www.kidok.com/rss/allArticle.xml', kind: 'foreign' },
  { key: 'kc-newsnjoy', name: '교계 · 뉴스앤조이', outlet: '뉴스앤조이', url: 'https://www.newsnjoy.or.kr/rss/allArticle.xml', kind: 'foreign' },
  { key: 'kc-christiandaily', name: '교계 · 기독일보', outlet: '기독일보', url: 'https://www.christiandaily.co.kr/rss', kind: 'foreign' },
  // 지자체 보도자료 (게시판을 직접 읽는다): 안산시, 경기도뉴스포털(경기도 본청 + 31개 시군 — 화성·평택 포함, 제목·담당부서에 시군 이름이 나온다)
  { key: 'lg-ansan', name: '안산시 보도자료', url: 'https://www.ansan.go.kr/www/common/bbs/selectPageListBbs.do?bbs_code=B0238', kind: 'gov', adapter: 'ansan' },
  { key: 'lg-pyeongtaek', name: '평택시 보도자료', url: 'https://www.pyeongtaek.go.kr/pyeongtaek/board/post/list.do?bcIdx=90&mid=0402010000', kind: 'gov', adapter: 'pyeongtaek' },
  // 표준 게시판형(selectBbsNttList.do) 지자체 보도자료 — 서울·충북·충남·강원·경기 일부
  { key: 'lg-chungbuk', name: '충청북도 보도자료', url: 'https://www.chungbuk.go.kr/www/selectBbsNttList.do?bbsNo=65&key=429', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-seosan', name: '서산시 보도자료', url: 'https://www.seosan.go.kr/www/selectBbsNttList.do?bbsNo=101&key=1260', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-anseong', name: '안성시 보도자료', url: 'https://www.anseong.go.kr/portal/saeol/newsList.do?mId=0502010100', kind: 'gov', adapter: 'board' },
  { key: 'lg-changwon', name: '창원특례시 보도자료', url: 'https://www.changwon.go.kr/cwportal/10310/10429/10432.web', kind: 'gov', adapter: 'board' },
  { key: 'lg-yeongwol', name: '영월군 보도자료', url: 'https://www.yw.go.kr/www/selectBbsNttList.do?bbsNo=19&key=21', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-dongducheon', name: '동두천시 보도자료', url: 'https://www.ddc.go.kr/ddc/selectBbsNttList.do?bbsNo=95&key=1914', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-yangpyeong', name: '양평군 보도자료', url: 'https://www.yp21.go.kr/www/selectBbsNttList.do?bbsNo=2&key=1112', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-eunpyeong', name: '서울 은평구 보도자료', url: 'https://www.ep.go.kr/www/selectBbsNttList.do?bbsNo=48&key=762', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-yeongdeungpo', name: '서울 영등포구 보도자료', url: 'https://www.ydp.go.kr/www/selectBbsNttList.do?bbsNo=45&key=2868', kind: 'gov', adapter: 'ntt' },
  // 사이트마다 모양이 다른 게시판 (규칙은 press-local.ts 의 BOARDS)
  { key: 'lg-jungnang', name: '서울 중랑구 보도자료', url: 'https://www.jungnang.go.kr/portal/bbs/list/B0000151.do?menuNo=200474', kind: 'gov', adapter: 'board' },
  { key: 'lg-mapo', name: '서울 마포구 보도자료', url: 'https://www.mapo.go.kr/site/main/board/press/list', kind: 'gov', adapter: 'board' },
  { key: 'lg-incheon', name: '인천광역시 보도자료', url: 'https://www.incheon.go.kr/IC010205', kind: 'gov', adapter: 'incheon' },
  { key: 'lg-seoul', name: '서울특별시 보도자료', url: 'https://www.seoul.go.kr/news/news_report.do', kind: 'gov', adapter: 'seoul' },
  { key: 'lg-chungnam', name: '충청남도 보도자료', url: 'https://www.chungnam.go.kr/cnportal/cnapcPressList/cnapcPress/list.do?menuNo=500498', kind: 'gov', adapter: 'board' },
  { key: 'lg-hanam', name: '하남시 보도자료', url: 'https://www.hanam.go.kr/www/selectBbsNttList.do?bbsNo=1164&key=10221', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-geumcheon', name: '서울 금천구 보도자료', url: 'https://www.geumcheon.go.kr/portal/selectBbsNttList.do?bbsNo=8&key=297', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-ulsan-donggu', name: '울산 동구 보도자료', url: 'https://www.donggu.ulsan.kr/cop/bbs/selectBoardList.do?bbsId=BBSMSTR_000000000322', kind: 'gov', adapter: 'board' },
  { key: 'lg-uiwang', name: '의왕시 보도자료', url: 'https://www.uiwang.go.kr/UWKORINFO0201', kind: 'gov', adapter: 'board' },
  { key: 'lg-muan', name: '무안군 보도자료', url: 'https://www.muan.go.kr/www/openmuan/new/report', kind: 'gov', adapter: 'board' },
  { key: 'lg-dangjin', name: '당진시 보도자료', url: 'https://www.dangjin.go.kr/cop/bbs/BBSMSTR_000000000014/selectBoardList.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-namdong', name: '인천 남동구 보도자료', url: 'https://www.namdong.go.kr/main/news/report.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-bupyeong', name: '인천 부평구 보도자료', url: 'https://www.icbp.go.kr/bbs/bbsMsgList.do?bcd=report', kind: 'gov', adapter: 'board' },
  { key: 'lg-michuhol', name: '인천 미추홀구 보도자료', url: 'https://www.michuhol.go.kr/main/board/list.do?board_code=news_item', kind: 'gov', adapter: 'board' },
  { key: 'lg-gwangjin', name: '서울 광진구 보도자료', url: 'https://www.gwangjin.go.kr/portal/bbs/B0000002/list.do?menuNo=200191', kind: 'gov', adapter: 'board' },
  { key: 'lg-gangseo', name: '서울 강서구 보도자료', url: 'https://www.gangseo.seoul.kr/gs040201', kind: 'gov', adapter: 'board' },
  { key: 'lg-dongjak', name: '서울 동작구 보도자료', url: 'https://www.dongjak.go.kr/portal/bbs/B0000171/list.do?menuNo=200647', kind: 'gov', adapter: 'board' },
  { key: 'lg-mokpo', name: '목포시 보도자료', url: 'https://www.mokpo.go.kr/www/mokpo_news/press_release', kind: 'gov', adapter: 'board' },
  { key: 'lg-naju', name: '나주시 보도자료', url: 'https://www.naju.go.kr/www/administration/reporting/coverage', kind: 'gov', adapter: 'board' },
  { key: 'lg-chuncheon', name: '춘천시 보도자료', url: 'https://www.chuncheon.go.kr/cityhall/about-chuncheon/promotion/news-material/', kind: 'gov', adapter: 'board' },
  { key: 'lg-gwangsan', name: '광주 광산구 보도자료', url: 'https://www.gwangsan.go.kr/boardList.do?boardId=REPORT_NEW&pageId=www16', kind: 'gov', adapter: 'board' },
  { key: 'lg-nowon', name: '서울 노원구 보도자료', url: 'https://www.nowon.kr/www/user/bbs/BD_selectBbsList.do?q_bbsCode=1027', kind: 'gov', adapter: 'board' },
  { key: 'lg-paju', name: '파주시 보도자료', url: 'https://www.paju.go.kr/user/board/BD_board.list.do?bbsCd=1023&q_ctgCds=5226,5227,5229', kind: 'gov', adapter: 'board' },
  { key: 'lg-jongno', name: '서울 종로구 보도자료', url: 'https://www.jongno.go.kr/portal/bbs/selectBoardList.do?bbsId=BBSMSTR_000000001618&menuNo=388338&menuId=388338', kind: 'gov', adapter: 'board' },
  { key: 'lg-yeongdo', name: '부산 영도구 보도자료', url: 'https://www.yeongdo.go.kr/00000/00007/00011.web', kind: 'gov', adapter: 'board' },
  { key: 'lg-jinju', name: '진주시 보도자료', url: 'https://www.jinju.go.kr/00138.web', kind: 'gov', adapter: 'board' },
  { key: 'lg-seongnam', name: '성남시 보도자료', url: 'https://www.seongnam.go.kr/bbs010501', kind: 'gov', adapter: 'board' },
  { key: 'lg-yangcheon', name: '서울 양천구 보도자료', url: 'https://www.yangcheon.go.kr/site/yangcheon/ex/bbs/List.do?cbIdx=290', kind: 'gov', adapter: 'board' },
  { key: 'lg-ulju', name: '울산 울주군 보도자료', url: 'https://www.ulju.ulsan.kr/ulju/bbs/list.do?ptIdx=146&mId=0404020000', kind: 'gov', adapter: 'board' },
  { key: 'lg-gimhae', name: '김해시 보도자료', url: 'https://www.gimhae.go.kr/03360/00023/00025.web', kind: 'gov', adapter: 'board' },
  { key: 'lg-sungbuk', name: '서울 성북구 보도자료', url: 'https://www.sb.go.kr/www/selectBbsNttList.do?bbsNo=46&key=6356', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-songpa', name: '서울 송파구 보도자료', url: 'https://www.songpa.go.kr/www/selectBbsNttList.do?bbsNo=96&key=2781', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-guro', name: '서울 구로구 보도자료', url: 'https://www.guro.go.kr/www/selectBbsNttList.do?bbsNo=665&key=1793', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-seocho', name: '서울 서초구 보도자료', url: 'https://www.seocho.go.kr/site/seocho/ex/bbs/List.do?cbIdx=61', kind: 'gov', adapter: 'board' },
  { key: 'lg-gangnam', name: '서울 강남구 보도자료', url: 'https://www.gangnam.go.kr/board/B_000031/list.do?mid=ID01_0313', kind: 'gov', adapter: 'board' },
  { key: 'lg-gangdong', name: '서울 강동구 보도자료', url: 'https://www.gangdong.go.kr/web/newportal/press/list', kind: 'gov', adapter: 'board' },
  { key: 'lg-guri', name: '구리시 보도자료', url: 'https://www.guri.go.kr/www/selectBbsNttList.do?bbsNo=42&key=393', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-namyangju', name: '남양주시 보도자료', url: 'https://www.nyj.go.kr/www/selectBbsNttList.do?key=2498&bbsNo=320', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-gunpo', name: '군포시 보도자료', url: 'https://www.gunpo.go.kr/www/selectBbsNttList.do?bbsNo=685&key=3893', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-gimpo', name: '김포시 보도자료', url: 'https://www.gimpo.go.kr/news/selectBbsNttList.do?bbsNo=466&key=9377', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-pocheon', name: '포천시 보도자료', url: 'https://www.pocheon.go.kr/www/selectBbsNttList.do?bbsNo=5014&key=3731', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-yeoncheon', name: '연천군 보도자료', url: 'https://www.yeoncheon.go.kr/www/selectBbsNttList.do?bbsNo=29&key=3398', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-seo-incheon', name: '인천 서구 보도자료', url: 'https://www.seo.incheon.kr/open_content/main/community/news/report.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-cheongyang', name: '청양군 보도자료', url: 'https://www.cheongyang.go.kr/cop/bbs/BBSMSTR_000000000064/selectBoardList.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-goyang', name: '고양시 보도자료', url: 'https://www.goyang.go.kr/news/user/bbs/BD_selectBbsList.do?q_bbsCode=1090', kind: 'gov', adapter: 'board' },
  { key: 'lg-cheongju', name: '청주시 보도자료', url: 'https://www.cheongju.go.kr/www/selectBbsNttList.do?bbsNo=40&key=23485', kind: 'gov', adapter: 'board' },
  { key: 'lg-boryeong', name: '보령시 보도자료', url: 'https://www.brcn.go.kr/prog/eminwon/kor/AA/sub04_02/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-ganghwa', name: '강화군 보도자료', url: 'https://www.ganghwa.go.kr/open_content/main/bbs/bbsMsgList.do?bcd=report', kind: 'gov', adapter: 'board' },
  { key: 'lg-yeonsu', name: '인천 연수구 보도자료', url: 'https://www.yeonsu.go.kr/main/community/notify/report.asp', kind: 'gov', adapter: 'board' },
  { key: 'lg-suwon', name: '수원시 보도자료', url: 'https://www.suwon.go.kr/web/board/BD_board.list.do?bbsCd=1043', kind: 'gov', adapter: 'board' },
  { key: 'lg-gwangmyeong', name: '광명시 보도자료', url: 'https://www.gm.go.kr/pt/user/bbs/BD_selectBbsList.do?q_bbsCode=2606', kind: 'gov', adapter: 'board' },
  { key: 'lg-boeun', name: '보은군 보도자료', url: 'https://www.boeun.go.kr/www/selectBbsNttList.do?bbsNo=209&key=138', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-okcheon', name: '옥천군 보도자료', url: 'https://www.oc.go.kr/www/selectBbsNttList.do?bbsNo=44&key=252', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-eumseong', name: '음성군 보도자료', url: 'https://www.eumseong.go.kr/www/selectBbsNttList.do?bbsNo=27&key=353', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-hoengseong', name: '횡성군 보도자료', url: 'https://www.hsg.go.kr/www/selectBbsNttList.do?bbsNo=67&key=827', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-wonju', name: '원주시 보도자료', url: 'https://www.wonju.go.kr/www/selectBbsNttList.do?bbsNo=145&key=222', kind: 'gov', adapter: 'ntt' },
  { key: 'lg-daejeon', name: '대전광역시 보도자료', url: 'https://www.daejeon.go.kr/drh/board/boardNormalList.do?boardId=normal_0189&menuSeq=1632', kind: 'gov', adapter: 'board' },
  { key: 'lg-jeju', name: '제주특별자치도 보도자료', url: 'https://www.jeju.go.kr/news/bodo/list.htm', kind: 'gov', adapter: 'jeju' },
  { key: 'lg-gyeongbuk', name: '경상북도 보도자료', url: 'https://www.gb.go.kr/page/link.do?mn=10107&pageNo=10004', kind: 'gov', adapter: 'gyeongbuk' },
  { key: 'lg-gg-sigun', name: '경기도뉴스포털 · 시군 보도자료', url: 'https://gnews.gg.go.kr/briefing/brief_sigun.do', kind: 'gov', adapter: 'gnews' },
  { key: 'lg-gg-do', name: '경기도뉴스포털 · 경기도 보도자료', url: 'https://gnews.gg.go.kr/briefing/brief_gongbo.do', kind: 'gov', adapter: 'gnews' },
  // 지자체 산하 공공기관(지방공사·공단·출자출연기관) 보도자료: 행정안전부 '지방공공기관 현황'(2025-12-31) 서울·경기 조사표(public_org_survey)에서 목록·글이 GET 으로 읽히는 곳.
  //   규칙은 press-local.ts 의 BOARDS (lg-pub-*). 첨부(PDF·스캔 사진)만 올리는 곳은 본문이 비어 제목만 들어온다
  { key: 'lg-pub-nowon-fmc', name: '서울 노원구시설관리공단 보도자료', url: 'http://www.nowonsc.kr/fmcs/134', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-yangcheon-fmc', name: '서울 양천구시설관리공단 보도자료', url: 'http://www.ycs.or.kr/fmcs/103', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-hswf', name: '화성시여성가족청소년재단 보도자료', url: 'https://www.hswf.or.kr/fmcs/480', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-hsbiz', name: '화성산업진흥원 보도자료', url: 'https://www.hsbiz.or.kr/bbs/BBSMSTR_000000000059/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-aict', name: '차세대융합기술연구원 보도자료', url: 'https://aict.snu.ac.kr/bbs/BBSMSTR_000000000002/list.do', kind: 'gov', adapter: 'board' },
  //   같은 .do 게시판 계열 15곳 (목록·본문 규칙은 press-local.ts BOARDS 의 같은 key)
  { key: 'lg-pub-seoulmetro', name: '서울교통공사 보도자료', url: 'http://www.seoulmetro.co.kr/kr/board.do?menuIdx=547', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-happysd', name: '서울 성동구도시관리공단 보도자료', url: 'http://www.happysd.or.kr/brd/m_14/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gncity', name: '서울 강남구도시관리공단 보도자료', url: 'http://www.gncity.or.kr/gncity/bbs/BMSR00054/list.do?menuNo=200209', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gtrans', name: '경기교통공사 보도자료', url: 'http://www.gtrans.or.kr/web/lay1/bbs/S1T399C504/A/16/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-ansanuc', name: '안산도시공사 보도자료', url: 'http://www.ansanuc.net/homenew/12007/20316/bbsList.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-hu', name: '화성도시공사 보도자료', url: 'http://www.hu.or.kr/user/bbs/BD_selectBbsList.do?q_bbsCode=1006', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-ddcsiseol', name: '동두천시시설관리공단 보도자료', url: 'https://www.ddcsiseol.or.kr/main/board/13/board_list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gsic', name: '경기도사회적경제원 보도자료', url: 'http://www.gsic.or.kr/home/kor/M209147177/board.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gjf', name: '경기도일자리재단 보도자료', url: 'https://www.gjf.or.kr/main/pst/list.do?pst_id=news_data', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gcf', name: '김포문화재단 보도자료', url: 'http://www.gcf.or.kr/main/pst/list.do?pst_id=news', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gfgf', name: '경기도미래세대재단 보도자료', url: 'https://www.gfgf.kr/web/lay1/bbs/S1T40C45/A/30/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gcon', name: '경기콘텐츠진흥원 보도자료', url: 'https://www.gcon.or.kr/gcon/bbs/B0000006/list.do?menuNo=200066', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-syf', name: '수원시청소년청년재단 보도자료', url: 'http://www.syf.or.kr/web/board.do?menuIdx=300', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gfac', name: '강남문화재단 보도자료', url: 'https://www.gangnam.go.kr/office/gfac/board/gfac_media/list.do?mid=gfac_data01', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-si', name: '서울연구원 보도자료', url: 'http://www.si.re.kr/bbs/list.do?key=2024100192', kind: 'gov', adapter: 'board' },
  //   PHP·워드프레스 등 틀이 제각각인 곳 (규칙은 BOARDS 의 같은 key)
  { key: 'lg-pub-ggwf', name: '경기복지재단 보도자료', url: 'https://ggwf.gg.go.kr/archives/category/gfnews/gfmedia01', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-amrf', name: '안산시상권활성화재단 보도자료', url: 'https://amrf.or.kr/%ec%9e%ac%eb%8b%a8%ec%86%8c%ec%8b%9d/%eb%b3%b4%eb%8f%84%ec%9e%90%eb%a3%8c/', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-gfac-gwanak', name: '관악문화재단 보도자료', url: 'https://www.gfac.or.kr/site/main/archive/post/category/보도자료', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-naruart', name: '광진문화재단 보도자료', url: 'http://www.naruart.or.kr/community/press_list.php', kind: 'gov', adapter: 'board' },
  //   큰 기관 (서울·성남)
  { key: 'lg-pub-i-se', name: '서울에너지공사 보도자료', url: 'http://www.i-se.co.kr/info02', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-sisul', name: '서울시설공단 보도자료', url: 'http://www.sisul.or.kr/open_content/main/introduce/report.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-isdc', name: '성남도시개발공사 보도자료', url: 'http://www.isdc.co.kr/board/photo/boardPhotoList.asp?HiddenBbsNo=3', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-sto', name: '서울관광재단 보도자료', url: 'http://www.sto.or.kr/press', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-welfare-seoul', name: '서울시복지재단 보도자료', url: 'https://www.welfare.seoul.kr/web/contents/archive1-6.do', kind: 'gov', adapter: 'board' },
  //   나머지 A등급 중 GET 으로 글이 열리고 본문이 읽힌 곳
  { key: 'lg-pub-jongno-fmc', name: '서울 종로구시설관리공단 보도자료', url: 'https://www.ijongno.co.kr/www/139', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-hcf', name: '화성시문화관광재단 보도자료', url: 'https://www.hcf.or.kr/hcf/62', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-uuc', name: '의왕도시공사 보도자료', url: 'https://www.uuc.or.kr/base/board/list?boardManagementNo=8&menuLevel=3&menuNo=140', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-nsart', name: '광주시문화재단 보도자료', url: 'https://www.nsart.or.kr/board/news.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-kocef', name: '한국도자재단 보도자료', url: 'http://www.kocef.org/html/?menuid=kcf070301', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-sida', name: '시흥산업진흥원 보도자료', url: 'http://www.sida.kr/notification/press.html', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-snip', name: '성남산업진흥원 보도자료', url: 'https://www.snip.or.kr/SNIP/contents/Participation11.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-ansanart', name: '안산문화재단 보도자료', url: 'http://www.ansanart.com/web/contents/ansanart0506.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-nowonarts', name: '노원문화재단 보도자료', url: 'https://www.nowonarts.kr/channels/press-release/posts', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-hnart', name: '하남문화재단 보도자료', url: 'https://www.hnart.or.kr/artcenter/selectBbsNttList.do?bbsNo=15&key=225', kind: 'gov', adapter: 'board' },
  //   인천·광역시·도 확대 (2026-12)
  { key: 'lg-pub-ictr', name: '인천교통공사 보도자료', url: 'http://www.ictr.or.kr/main/board/report.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-insiseol', name: '인천시설공단 보도자료', url: 'http://www.insiseol.or.kr/publicity/report.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-ysfsmc', name: '인천 연수구시설안전관리공단 보도자료', url: 'http://www.ysfsmc.or.kr/notice/report.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-ghwelf', name: '인천 강화군복지재단 보도자료', url: 'http://www.ghwelf.or.kr/community/news.jsp', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-sccf', name: '사천문화재단 보도자료', url: 'http://www.sccf.or.kr/bbs/board.php?bo_table=news', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-ccon', name: '충남콘텐츠진흥원 보도자료', url: 'https://www.ccon.kr/bbs/board.php?bo_table=news', kind: 'gov', adapter: 'board' },
  //   인천·광역시·도 A등급 21곳 (규칙은 press-local.ts BOARDS 의 같은 key)
  { key: 'lg-pub-r71', name: '광주 서구시설관리공단 보도자료', url: 'https://seogufmc.or.kr/menu.es?mid=a10201050000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r390', name: '사천시시설관리공단 보도자료', url: 'http://scfmc.or.kr/community/cablecar_news', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r407', name: '창녕군시설관리공단 보도자료', url: 'https://cfmc.kr/sub.html?code=04_02&Radd=04_02', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r439', name: '한국기후변화연구원 보도자료', url: 'http://www.kric.re.kr/front/notify/news/boardList.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r495', name: '태백시문화재단 보도자료', url: 'http://tbcf.or.kr/sub/sub04_02.php', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r502', name: '홍천문화재단 보도자료', url: 'https://www.hccf.or.kr/Home/H40000/H40200/boardList', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r675', name: '경남문화예술진흥원 보도자료', url: 'https://www.gcaf.or.kr/bbs/board.php?bo_table=sub3_2', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r676', name: '경상남도관광재단 보도자료', url: 'http://www.gnto.or.kr/sub04/sub05_01.php', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r728', name: '창원시정연구원 보도자료', url: 'http://www.chari.re.kr/news/press.php', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r792', name: '영양군영양축제관광재단 보도자료', url: 'https://cnrh2520.mycafe24.com/albino/bbs/board.php?bo_table=bodo', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r819', name: '광주광역시기후에너지진흥원 보도자료', url: 'http://gcea.or.kr/menu.es?mid=a10301000000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r820', name: '광주디자인진흥원 보도자료', url: 'http://www.gdc.or.kr/contents.do?S=S01&M=0301010000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r893', name: '부산연구원 보도자료', url: 'http://www.bdi.re.kr/www/board/3', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r897', name: '부산정보산업진흥원 보도자료', url: 'http://www.busanit.or.kr/media/press/list', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1085', name: '남도장터 보도자료', url: 'https://namdomarket.or.kr/board/news', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1170', name: '전주시복지재단 전주사람 보도자료', url: 'http://www.jjwf.or.kr/sub04/press.html', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1193', name: '계룡시문화관광재단 보도자료', url: 'https://www.gcfct.org/press_release', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1220', name: '서천문화관광재단 보도자료', url: 'https://www.seocheonctf.or.kr/board/pRelease/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1221', name: '아산시먹거리재단 보도자료', url: 'http://www.asanfood.or.kr/develop/m_board/?tb_nm=foundation', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1283', name: '청주시문화산업진흥재단 보도자료', url: 'http://cjculture.org/sub.php?code=38', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1162', name: '에코융합섬유연구원 보도자료', url: 'http://www.kictex.re.kr/bbs/board.php?bo_table=newsroom', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r93', name: '세종특별자치시시설관리공단 보도자료', url: 'http://www.sjfmc.or.kr/kor/sub02_05/cop/bbs/BBSMSTR_000000000016/selectBoardList.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r417', name: '제주관광공사 보도자료', url: 'http://www.ijto.or.kr/korean/Bd/list.php?btable=report_info', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r420', name: '제주에너지공사 보도자료', url: 'http://www.jejuenergy.or.kr/notify-press', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1039', name: '나주시천연염색문화재단 보도자료', url: 'http://www.naturaldyeing.or.kr/www/join/press_release', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r318', name: '여수시도시관리공단 보도자료', url: 'http://www.yumcorp.or.kr/www/notify/news_release', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r864', name: '대전광역시사회서비스원 보도자료', url: 'https://daejeon.pass.or.kr/menu.es?mid=a10206000000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r701', name: '남해군관광문화재단 보도자료', url: 'https://www.namhaetour.org/01254/01257.web', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1239', name: '청양군지역활성화재단 보도자료', url: 'http://www.ccf.or.kr/ccf/html/sub04/0403.html', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1071', name: '영암문화관광재단 보도자료', url: 'http://yacf.or.kr/notice/P.cs?m=304', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1022', name: '인천연구원 보도자료', url: 'http://www.ii.re.kr/base/linked/press/list?menuLevel=2&menuNo=89', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r387', name: '통영관광개발공사 보도자료', url: 'http://corp.ttdc.kr/board/board.aspx?tbl=news', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r472', name: '원주문화재단 보도자료', url: 'http://www.wcf.or.kr/community/news.php?tsort=4&msort=25&ssort=', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1041', name: '담양군문화재단 보도자료', url: 'https://www.damyangcf.or.kr/user/board/lists/board_cd/5010', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1172', name: '전주농생명소재연구원 보도자료', url: 'http://www.jami.re.kr/board/bbs/board.php?bo_table=news', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r886', name: '부산문화재단 보도자료', url: 'http://www.bscf.or.kr/view.do?no=1017', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r901', name: '부산진문화재단 보도자료', url: 'http://www.bsjincf.or.kr/02_new/new09.asp', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1242', name: '충남평생교육진흥원 보도자료', url: 'https://www.clehrd.or.kr/bbs/BBSMSTR_000000000042/list.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1113', name: '해남문화관광재단 보도자료', url: 'https://www.haenamct.or.kr/menu.es?mid=a10405000000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1248', name: '충남연구원 보도자료', url: 'https://www.cni.re.kr/main/board/list.do?no=34&baNo=5', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r62', name: '서해구시설공단 보도자료', url: 'https://www.issi.or.kr/sub/common_board.asp?mNo=MA050010000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r617', name: '오산문화재단 보도자료', url: 'https://osan.go.kr/arts/contents.do?mId=0601040000', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r767', name: '경주문화재단 보도자료', url: 'https://www.garts.kr/index.do?menuId=00000256', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r81', name: '울산시설공단 보도자료', url: 'http://www.uic.or.kr/notify/noti07.do', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1171', name: '전주시정연구원 보도자료', url: 'https://jjri.re.kr/cop/bbs/selectArticleList.do?bbsId=BBSMSTR_000000000031', kind: 'gov', adapter: 'board' },
  { key: 'lg-pub-r1018', name: '인천문화재단 보도자료', url: 'https://ifac.or.kr/bbs/list.do?key=m2503274391193', kind: 'gov', adapter: 'board' },
  // 정책브리핑(korea.kr) RSS는 2026-07-01에 서비스가 중단되어 뺐다 (저작권 보호를 이유로 제공 방식 변경).
  //   이미 받아 둔 'kr-press' 보도자료는 보도자료함에 그대로 남는다. 정부 보도자료는 부처 메일 구독 → 보도자료 메일함으로 받는다
]

export function findPressSource(key: string) {
  return PRESS_SOURCES.find((s) => s.key === key)
}

// 보도자료 분야: 매체마다 '추천' 탭에 넣을 뉴스와이어 분류 묶음
//   분야를 고른 매체의 추천 탭 = 그 분야 분류 + 켠 해외 언론 + 메일·직접 등록 + (정부·공공기관 보도자료 중 제목에 추천 키워드가 있는 것)
//   words: 매체 설정에서 분야를 아직 고르지 않았을 때 추천 키워드로 분야를 짐작하는 데 쓴다
export type PressField = 'medical' | 'shipping' | 'education'
export const PRESS_FIELDS: { key: PressField; label: string; sources: string[]; words: string[] }[] = [
  { key: 'medical', label: '의료·복지', sources: ['nw-hospital', 'nw-elderly', 'nw-welfare', 'nw-medicine', 'nw-pharma', 'nw-device'], words: ['의료', '병원', '복지', '요양', '돌봄', '노인', '제약'] },
  { key: 'shipping', label: '해운·물류·무역', sources: ['nw-logistics', 'nw-shipping', 'nw-airline', 'nw-shipbuilding', 'nw-ocean', 'nw-trade'], words: ['해운', '물류', '항만', '선박', '조선', '무역'] },
  { key: 'education', label: '교육', sources: ['nw-edu', 'nw-university', 'nw-secondary', 'nw-primary', 'nw-academy', 'nw-elearning', 'nw-vocational', 'nw-preschool'], words: ['교육', '학교', '대학', '입시'] },
]
// 분야에 속하지 않는 출처(정부·공공기관 등)는 제목 키워드로만 추천에 넣는다
export const fieldOfSource = (key: string): PressField | null => PRESS_FIELDS.find((f) => f.sources.includes(key))?.key ?? null

// 추천 분야·키워드를 따로 정하지 않은 매체: 매체의 섹션(메뉴) 이름으로 추천을 알아서 정한다
//   · 기사 형식·공통 메뉴(오피니언·칼럼·포토·종합 등)는 주제가 아니므로 뺀다
//   · 교육·의료·물류 같은 분야 섹션은 그 분야의 뉴스와이어 분류를 통째로 넣고, 나머지는 섹션 이름과 가까운 단어를 제목 키워드로 쓴다
const SECTION_SKIP = /^(종합|뉴스|전체|홈|오피니언|사설|칼럼|기자수첩|기고|인터뷰|기획|특집|기획특집|포토|포토뉴스|영상|동영상|로컬|사회|사회종합|국제이슈|이슈|속보|포토|사진|opinion|editorial|column|interview|feature|photo|video|news|local|world|home|all)$/i
// 지역 섹션(서울·경기·제주 등): 제목에 지역 이름이 든 자료가 너무 많아, 맞춤 키워드로는 쓰지 않는다 (섹션 버튼으로만 보인다)
export const isRegionSection = (name: string) => /^(서울|경기|인천|부산|대구|광주|대전|울산|세종|강원|충북|충남|충청|전북|전남|호남|경북|경남|영남|제주|수도권|충청권|호남권|영남권)(특별시|광역시|특별자치시|특별자치도|도|권)?$/.test(name.replace(/[\s·・/]+/g, ''))
const SECTION_WORDS: [RegExp, string[]][] = [
  [/인공지능|^ai$|AI/, ['인공지능', '생성형', '딥러닝']],
  [/빅데이터/, ['빅데이터', '데이터센터']],
  [/4차산업|산업/, ['4차산업', '스마트', '자율주행', '로봇', '반도체']],
  [/경제|금융|재테크/, ['경제', '수출', '금융', '투자']],
  [/정치|국회/, ['국회', '대통령', '정당']],
  [/스포츠|체육/, ['스포츠', '리그', '우승']],
  [/문화|공연|전시|예술/, ['문화', '공연', '전시', '축제']],
  [/연예|방송/, ['드라마', '가수', '영화']],
  [/부동산/, ['부동산', '아파트', '분양']],
  [/환경|기후/, ['환경', '탄소', '기후']],
  [/과학|기술|IT|테크/, ['기술', '플랫폼', '개발']],
  [/농업|농촌|농산/, ['농업', '농촌', '농산물']],
  [/관광|여행/, ['관광', '여행', '축제']],
  [/건강|의료|병원/, ['건강', '의료', '병원']],
]
export function pressHintsFromSections(names: string[]): { keywords: string[]; fields: PressField[] } {
  const kw = new Set<string>()
  const fields = new Set<PressField>()
  const regions: string[] = []
  for (const raw of names) {
    const name = raw.trim()
    if (!name || SECTION_SKIP.test(name.replace(/[\s·・/]+/g, ''))) continue
    if (isRegionSection(name)) { regions.push(name); continue }
    for (const f of PRESS_FIELDS) if (f.words.some((w) => name.includes(w)) || name.includes(f.label.split('·')[0])) fields.add(f.key)
    const hit = SECTION_WORDS.filter(([re]) => re.test(name))
    if (hit.length) hit.forEach(([, ws]) => ws.forEach((w) => kw.add(w)))
    else kw.add(name.replace(/(종합|뉴스|소식)$/, '').trim())
  }
  // 주제 섹션이 하나도 없는 지역 매체만 지역 이름을 키워드로 쓴다
  if (!kw.size && !fields.size) regions.forEach((r) => kw.add(r))
  return { keywords: usableKeywords([...kw]).filter((w) => w.length >= 2).slice(0, 40), fields: [...fields] }
}

// 추천 키워드로 쓸 단어: 짧은 영문 약어(IB, AI 등)는 다른 단어 속에 섞여 엉뚱한 자료가 걸리므로 뺀다
export function usableKeywords(words: string[]) {
  return words.map((w) => w.replace(/[,()*%\\]/g, '').trim()).filter((w) => w && !(/^[\x00-\x7F]+$/.test(w) && w.length < 4))
}

// ───────── 지자체 출처를 광역(특별시·광역시·도)별로 묶기 (보도자료함 "출처 고르기") ─────────
//   광역을 체크하면 그 아래 시·군·구 출처가 모두 체크되고, 그중 일부만 뺄 수 있다. 여기에 없는 lg-* 출처는 묶음 없이 '정부·공공기관·지자체'에 남는다
export const REGIONS: { key: string; label: string; sources: string[] }[] = [
  { key: 'seoul', label: '서울특별시', sources: ['lg-seoul', 'lg-jongno', 'lg-gwangjin', 'lg-dongjak', 'lg-nowon', 'lg-gangseo', 'lg-geumcheon', 'lg-yangcheon', 'lg-sungbuk', 'lg-songpa', 'lg-guro', 'lg-seocho', 'lg-gangnam', 'lg-gangdong', 'lg-eunpyeong', 'lg-yeongdeungpo', 'lg-mapo', 'lg-jungnang'] },
  { key: 'busan', label: '부산광역시', sources: ['lg-yeongdo'] },
  { key: 'incheon', label: '인천광역시', sources: ['lg-incheon', 'lg-namdong', 'lg-bupyeong', 'lg-michuhol', 'lg-seo-incheon', 'lg-ganghwa', 'lg-yeonsu'] },
  { key: 'gwangju', label: '광주광역시', sources: ['lg-gwangsan'] },
  { key: 'daejeon', label: '대전광역시', sources: ['lg-daejeon'] },
  { key: 'ulsan', label: '울산광역시', sources: ['lg-ulsan-donggu', 'lg-ulju'] },
  { key: 'gyeonggi', label: '경기도', sources: ['lg-goyang', 'lg-gg-do', 'lg-gg-sigun', 'lg-suwon', 'lg-seongnam', 'lg-ansan', 'lg-pyeongtaek', 'lg-dongducheon', 'lg-yangpyeong', 'lg-hanam', 'lg-uiwang', 'lg-paju', 'lg-guri', 'lg-namyangju', 'lg-gunpo', 'lg-gimpo', 'lg-pocheon', 'lg-yeoncheon', 'lg-gwangmyeong', 'lg-anseong'] },
  { key: 'gangwon', label: '강원특별자치도', sources: ['lg-chuncheon', 'lg-wonju', 'lg-hoengseong', 'lg-yeongwol'] },
  { key: 'chungbuk', label: '충청북도', sources: ['lg-chungbuk', 'lg-cheongju', 'lg-boeun', 'lg-okcheon', 'lg-eumseong'] },
  { key: 'chungnam', label: '충청남도', sources: ['lg-chungnam', 'lg-boryeong', 'lg-cheongyang', 'lg-seosan', 'lg-dangjin'] },
  { key: 'jeonnam', label: '전라남도', sources: ['lg-mokpo', 'lg-naju', 'lg-muan'] },
  { key: 'gyeongbuk', label: '경상북도', sources: ['lg-gyeongbuk'] },
  { key: 'gyeongnam', label: '경상남도', sources: ['lg-jinju', 'lg-gimhae', 'lg-changwon'] },
  { key: 'jeju', label: '제주특별자치도', sources: ['lg-jeju'] },
]
export const regionOfSource = (key: string) => REGIONS.find((r) => r.sources.includes(key))?.key
