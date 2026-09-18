-- CareApp core schema
-- Consolidates the original Next.js/Supabase prototype ("elderly", per-meal daily_record)
-- with the entity model refined during the (since-dropped) OutSystems design pass:
-- resident naming, care_assignment junction, structured medication table, family_member,
-- message, and user_role. See CLAUDE.md for the module overview.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type resident_status as enum ('active', 'on_leave', 'discharged');
create type caregiver_role as enum ('nurse', 'auxiliary', 'director');
create type shift_type as enum ('morning', 'afternoon', 'night');
create type meal_status as enum ('full', 'partial', 'refused', 'na');
create type occurrence_severity as enum ('low', 'medium', 'high', 'critical');
create type occurrence_type as enum ('fall', 'medication_missed', 'behavioral', 'health', 'other');
create type app_role as enum ('caregiver', 'director', 'family');

-- ---------------------------------------------------------------------------
-- Core tables
-- ---------------------------------------------------------------------------

create table resident (
  id bigint generated always as identity primary key,
  first_name text not null,
  last_name text not null,
  date_of_birth date not null,
  room_number text not null,
  photo_url text,
  admission_date date not null default current_date,
  status resident_status not null default 'active',
  allergies text[] not null default '{}',
  medication_notes text,
  created_at timestamptz not null default now()
);

create table caregiver (
  id bigint generated always as identity primary key,
  first_name text not null,
  last_name text not null,
  role caregiver_role not null,
  shift shift_type not null,
  user_id text not null unique, -- Supabase auth user id (auth.uid()::text in production)
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table family_member (
  id bigint generated always as identity primary key,
  resident_id bigint not null references resident (id) on delete restrict,
  user_id text not null unique,
  first_name text not null,
  last_name text not null,
  relationship text not null,
  phone text,
  email text,
  created_at timestamptz not null default now()
);
create index family_member_resident_id_idx on family_member (resident_id);

-- Junction table: which caregivers are assigned to which residents (N:M)
create table care_assignment (
  id bigint generated always as identity primary key,
  resident_id bigint not null references resident (id) on delete restrict,
  caregiver_id bigint not null references caregiver (id) on delete restrict,
  assigned_at timestamptz not null default now(),
  notes text,
  unique (resident_id, caregiver_id)
);
create index care_assignment_resident_id_idx on care_assignment (resident_id);
create index care_assignment_caregiver_id_idx on care_assignment (caregiver_id);

create table daily_record (
  id bigint generated always as identity primary key,
  resident_id bigint not null references resident (id) on delete restrict,
  caregiver_id bigint not null references caregiver (id) on delete restrict,
  date date not null,
  mood smallint not null check (mood between 1 and 5),
  breakfast meal_status not null default 'na',
  lunch meal_status not null default 'na',
  dinner meal_status not null default 'na',
  hydration_ml integer not null default 0,
  hygiene_done boolean not null default false,
  physical_activity boolean not null default false,
  medication_given boolean not null default false,
  sleep_hours numeric(3, 1),
  weight_kg numeric(5, 1),
  notes text,
  created_at timestamptz not null default now(),
  unique (resident_id, date)
);
create index daily_record_resident_id_idx on daily_record (resident_id);
create index daily_record_date_idx on daily_record (date);

-- Structured prescription list. daily_record.medication_given stays a quick
-- per-day flag; this table holds the actual prescriptions it refers to.
create table medication (
  id bigint generated always as identity primary key,
  resident_id bigint not null references resident (id) on delete restrict,
  name text not null,
  dosage text not null,
  frequency text not null,
  prescribed_by text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index medication_resident_id_idx on medication (resident_id);

create table occurrence (
  id bigint generated always as identity primary key,
  resident_id bigint not null references resident (id) on delete restrict,
  caregiver_id bigint not null references caregiver (id) on delete restrict,
  type occurrence_type not null,
  severity occurrence_severity not null,
  description text not null,
  occurred_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index occurrence_resident_id_idx on occurrence (resident_id);
create index occurrence_occurred_at_idx on occurrence (occurred_at);

create table message (
  id bigint generated always as identity primary key,
  resident_id bigint not null references resident (id) on delete restrict,
  from_user_id text not null,
  to_user_id text not null,
  content text not null,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index message_resident_id_idx on message (resident_id);
create index message_to_user_id_idx on message (to_user_id);

-- Role assignment. In production user_id should equal auth.uid()::text.
create table user_role (
  user_id text primary key,
  role app_role not null
);
