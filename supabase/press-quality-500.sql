-- 보도자료함 기준 상향 (2026-12-07): 한국어 500자 이상. 새 자료는 lib/press-quality.ts 가 판정한다.
-- 이미 'ok'로 판정된 최근 14일 한국어 자료 중 500자 미만(약 225건)을 'poor'로 내린다 (되돌리려면 quality='ok' 로 다시 올리면 된다).
-- 실행 전 사용자 허락을 받는다.
update press_releases set quality='poor', quality_note='글이 짧음 (500자 미만, 2026-12 기준 상향)'
where quality='ok' and source_key not in ('manual','email')
  and (published_at > now()-interval '14 days' or fetched_at > now()-interval '14 days')
  and length(regexp_replace(coalesce(body_html,''),'[^가-힣]','','g')) >= 0.3*length(regexp_replace(coalesce(body_html,''),'<[^>]+>|\s','','g'))
  and length(regexp_replace(regexp_replace(coalesce(body_html,''),'<[^>]+>','','g'),'\s','','g')) < 500;
