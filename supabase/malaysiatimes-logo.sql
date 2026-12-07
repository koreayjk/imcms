-- 말레이시아 타임즈 새 로고·연락처 (2026-12-07). 로고 파일: public/sites/malaysiatimes/logo-full.png, logo-mark.png
update outlets set site = jsonb_set(jsonb_set(jsonb_set(site,'{logoUrl}','"/sites/malaysiatimes/logo-full.png"'),'{colors}','{"brand":"#1B2A4A","accent":"#7B3427"}'),'{legal}', coalesce(site->'legal','{}'::jsonb) || '{"phone":"+60 11 3773 5352","email":"malaysiatimes01@gmail.com","address":"No 01-2B, Jalan Desa 9/2, Bandar Country Homes, 48000 Rawang, Selangor, Malaysia"}'::jsonb)
where name = '말레이시아 타임즈';
