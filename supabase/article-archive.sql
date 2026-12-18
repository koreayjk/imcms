-- 기사 보관: 삭제하지 않고 비공개로 보관해 두는 상태 ('archived')
-- 공개 화면은 status = 'published' 만 보여 주므로 보관 기사는 홈페이지·검색·RSS에 나오지 않는다.
-- 기존 기사는 바뀌지 않는다. 여러 번 실행해도 된다.
alter type article_status add value if not exists 'archived';
