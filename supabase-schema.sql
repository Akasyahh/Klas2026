create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  school text,
  program text,
  note text,
  photo_url text,
  approved boolean default true,
  likes integer default 0,
  created_at timestamp with time zone default now()
);

alter table profiles enable row level security;

create policy "Allow public read approved profiles"
on profiles for select
using (approved = true);

create policy "Allow public insert profiles"
on profiles for insert
with check (true);

create policy "Allow public update likes"
on profiles for update
using (true)
with check (true);
