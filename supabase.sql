create table public.admins(only_one boolean primary key default true check(only_one), user_id uuid not null references auth.users on delete cascade);
create table public.anime(id uuid primary key default gen_random_uuid(), title text not null check(length(trim(title)) between 1 and 150),
 description text not null default '' check(length(description)<=3000), genres text[] not null default '{}',
 poster_url text not null default '' check(poster_url='' or poster_url like 'https://%'), published boolean not null default false, created_at timestamptz not null default now());
create table public.episodes(id uuid primary key default gen_random_uuid(), anime_id uuid not null references public.anime on delete cascade,
 number int not null check(number>0), video_url text not null check(video_url like 'https://%'), published boolean not null default false, unique(anime_id,number));
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as
 $$ select exists(select 1 from public.admins where user_id=auth.uid()) $$;
alter table public.admins enable row level security;
alter table public.anime enable row level security;
alter table public.episodes enable row level security;
revoke all on public.admins, public.anime, public.episodes from anon, authenticated;
grant select on public.anime, public.episodes to anon, authenticated;
grant insert, update, delete on public.anime, public.episodes to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
create policy read_anime on public.anime for select using(published or public.is_admin());
create policy admin_anime on public.anime for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy read_ep on public.episodes for select using(public.is_admin() or (published and exists(select 1 from public.anime a where a.id=anime_id and a.published)));
create policy admin_ep on public.episodes for all to authenticated using(public.is_admin()) with check(public.is_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('posters','posters',true,1048576,'{image/jpeg,image/png,image/webp}');
create policy admin_posters on storage.objects for all to authenticated using(bucket_id='posters' and public.is_admin()) with check(bucket_id='posters' and public.is_admin());
