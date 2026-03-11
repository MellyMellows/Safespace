-- Create profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  created_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Create mood entries table
create table if not exists public.mood_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mood text not null,
  mood_value integer not null check (mood_value >= 1 and mood_value <= 5),
  journal text,
  entry_date text not null,
  created_at timestamp with time zone default now()
);

alter table public.mood_entries enable row level security;

create policy "entries_select_own" on public.mood_entries for select using (auth.uid() = user_id);
create policy "entries_insert_own" on public.mood_entries for insert with check (auth.uid() = user_id);
create policy "entries_update_own" on public.mood_entries for update using (auth.uid() = user_id);
create policy "entries_delete_own" on public.mood_entries for delete using (auth.uid() = user_id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
