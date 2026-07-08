-- CropPilot AI — Supabase Schema
-- Run this in Supabase SQL editor

create table if not exists farms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  name text not null,
  location text,
  area_acres numeric,
  soil_type text,
  created_at timestamptz default now()
);

create table if not exists crops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  farm_id uuid references farms(id) on delete cascade,
  crop_name text not null,
  plant_date date,
  harvest_date date,
  expected_yield numeric,
  created_at timestamptz default now()
);

create table if not exists water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  crop text,
  farm_size_acres numeric,
  location text,
  plan jsonb,
  created_at timestamptz default now()
);

create table if not exists fertilizer_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  crop_id uuid references crops(id) on delete cascade,
  week_number int,
  fertilizer text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists ai_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  question text,
  answer text,
  type text,
  created_at timestamptz default now()
);

create table if not exists vision_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  crop_name text,
  image_path text,
  result text,
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  type text,
  message text,
  sent boolean default false,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table farms enable row level security;
alter table crops enable row level security;
alter table water_logs enable row level security;
alter table fertilizer_logs enable row level security;
alter table ai_reports enable row level security;
alter table vision_reports enable row level security;
alter table notifications enable row level security;

-- RLS Policies: users can only access their own rows
create policy "Users manage own farms" on farms for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own crops" on crops for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own water_logs" on water_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own fertilizer_logs" on fertilizer_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own ai_reports" on ai_reports for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own vision_reports" on vision_reports for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own notifications" on notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage bucket for crop images (create via Supabase Dashboard > Storage)
-- Bucket name: crop-images (public read, authenticated write)
