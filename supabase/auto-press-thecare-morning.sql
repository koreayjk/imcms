-- 더케어타임즈: 매일 아침 10건 자동 작성 → 오전 7시(한국 시간) 발행 (운영 DB에 2027-01-02 적용. 여러 번 실행해도 된다)
--   뉴스폭탄(auto-press-publish.sql 끝, 크론 auto-press-newsbomb-morning)과 같은 방식이다.
--   · 하루 10건, 한국 시간 6시대에만 만들고(start_hour = end_hour = 6), 기사는 그날 7시 발행으로 예약된다 (publish_hour = 7)
--   · 크론이 한국 시간 06:01~06:20(UTC 21:01~21:20)에 1분마다 서버를 불러, 부를 때마다 1건씩 만든다. 오늘 10건을 채우면 나머지 호출은 건너뛴다
--   · 뉴스폭탄(06:30~06:44)과 시간이 겹치지 않게 했다
--   · AI 활용 표시는 매체 설정(outlets.site.aiNotice)이 꺼져 있어 본문에 붙지 않는다 (이미 { "on": false })
--   · 법적 검수를 못 했거나 위험도가 '높음'이면 자동 발행하지 않고 승인 대기로 둔다 (lib/auto-press.ts)
--   · 그날 맞는 보도자료가 모자라면 10건에 못 미칠 수 있다 (로그: '맞는 보도자료가 없습니다')
--   · 끄기:   select cron.unschedule('auto-press-thecare-morning');  그리고  update auto_press_outlets set publish_hour = null where outlet_id = (select id from outlets where name = '더케어타임즈');
update auto_press_outlets set daily_limit = 10, start_hour = 6, end_hour = 6, publish_hour = 7, updated_at = now()
where outlet_id = (select id from outlets where name = '더케어타임즈' limit 1);

select cron.schedule(
  'auto-press-thecare-morning',
  '1-20 21 * * *',
  $$
  select net.http_get(
    url := 'https://imcms.vercel.app/api/cron/auto-articles?outlet=5b4c82a2-4a84-49a9-829d-6abb3572cf6b',
    headers := jsonb_build_object('x-cron-secret', (select value from private.settings where key = 'press_cron_secret')),
    timeout_milliseconds := 60000
  );
  $$
);
-- 확인: select o.name, c.daily_limit, c.start_hour, c.end_hour, c.publish_hour from auto_press_outlets c join outlets o on o.id = c.outlet_id where o.name = '더케어타임즈';
-- 기록: select to_char(l.created_at at time zone 'Asia/Seoul','MM-DD HH24:MI') kst, l.ok, left(l.message,80) from auto_press_log l join outlets o on o.id = l.outlet_id where o.name = '더케어타임즈' order by l.created_at desc limit 30;
