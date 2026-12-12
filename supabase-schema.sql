-- Run this in your Supabase SQL Editor to store Munkify accounts' library, liked songs, playlists, settings, and recent tracks.

create table if not exists public.munkify_user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  playlists jsonb not null default '[]'::jsonb,
  liked_tracks jsonb not null default '[]'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  recent_tracks jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.munkify_user_data enable row level security;

create policy "Users can read their own Munkify data"
  on public.munkify_user_data
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own Munkify data"
  on public.munkify_user_data
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own Munkify data"
  on public.munkify_user_data
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
