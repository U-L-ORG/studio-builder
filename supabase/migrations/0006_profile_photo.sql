-- Studio Builder: profile photos.
-- A small square JPEG (made in the browser, about 10 KB) kept with the profile, so teammates can read it like the name.
-- It can only be picture data: never a link, which could be used to see who looks at it.

alter table profiles add column if not exists photo text;
alter table profiles drop constraint if exists profiles_photo_check;
alter table profiles add constraint profiles_photo_check
  check (length(photo) <= 60000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$');

-- People change only their own profile (policy "own profile" in 0002).
grant select (photo), update (photo) on profiles to authenticated;

notify pgrst, 'reload schema';
