-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create Enum Types
create type user_role as enum ('admin', 'member');
create type membership_status as enum ('active', 'expired', 'suspended');

-- Create Users Table (Public Profile)
create table public.users (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  name text,
  role user_role default 'member',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create Members Table
create table public.members (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade,
  membership_status membership_status default 'active',
  membership_start date not null default current_date,
  membership_end date,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create Classes Table
create table public.classes (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  start_time time not null,
  end_time time not null,
  day_of_week integer check (day_of_week between 0 and 6), -- 0 = Sunday
  max_capacity integer default 10,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create Reservations Table
create table public.reservations (
  id uuid default uuid_generate_v4() primary key,
  member_id uuid references public.members(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  reservation_date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(member_id, class_id, reservation_date)
);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.members enable row level security;
alter table public.classes enable row level security;
alter table public.reservations enable row level security;

-- Policies

-- Users
create policy "Users can view their own profile" on public.users
  for select using (auth.uid() = id);

create policy "Admins can view all profiles" on public.users
  for select using (
    exists (
      select 1 from public.users where id = auth.uid() and role = 'admin'
    )
  );

-- Members
create policy "Members can view their own membership" on public.members
  for select using (
    auth.uid() = user_id
  );

create policy "Admins can view all memberships" on public.members
  for all using (
    exists (
      select 1 from public.users where id = auth.uid() and role = 'admin'
    )
  );

-- Classes
create policy "Anyone can view classes" on public.classes
  for select using (true);

create policy "Admins can manage classes" on public.classes
  for all using (
    exists (
      select 1 from public.users where id = auth.uid() and role = 'admin'
    )
  );

-- Reservations
create policy "Members can view their own reservations" on public.reservations
  for select using (
    exists (
      select 1 from public.members where id = member_id and user_id = auth.uid()
    )
  );

create policy "Members can create reservations" on public.reservations
  for insert with check (
    exists (
      select 1 from public.members where id = member_id and user_id = auth.uid()
    )
  );

create policy "Admins can manage all reservations" on public.reservations
  for all using (
    exists (
      select 1 from public.users where id = auth.uid() and role = 'admin'
    )
  );

-- Triggers for User Creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'member')
  );

  -- If role is member, create entry in members table
  if coalesce((new.raw_user_meta_data->>'role')::user_role, 'member') = 'member' then
    insert into public.members (user_id, membership_start)
    values (new.id, current_date);
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
