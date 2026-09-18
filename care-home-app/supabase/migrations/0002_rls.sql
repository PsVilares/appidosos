-- Row Level Security policies, keyed off user_role.
-- Assumes user_id columns are populated with auth.uid()::text at write time.

-- ---------------------------------------------------------------------------
-- Helper functions (security definer so they can read user_role/care_assignment
-- regardless of the calling role's own RLS visibility)
-- ---------------------------------------------------------------------------

create function current_app_role() returns app_role
language sql stable security definer set search_path = public as $$
  select role from user_role where user_id = auth.uid()::text
$$;

create function current_caregiver_id() returns bigint
language sql stable security definer set search_path = public as $$
  select id from caregiver where user_id = auth.uid()::text
$$;

create function is_assigned_to_resident(p_resident_id bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from care_assignment
    where resident_id = p_resident_id
      and caregiver_id = current_caregiver_id()
  )
$$;

create function is_family_of_resident(p_resident_id bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from family_member
    where resident_id = p_resident_id
      and user_id = auth.uid()::text
  )
$$;

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere
-- ---------------------------------------------------------------------------

alter table resident enable row level security;
alter table caregiver enable row level security;
alter table family_member enable row level security;
alter table care_assignment enable row level security;
alter table daily_record enable row level security;
alter table medication enable row level security;
alter table occurrence enable row level security;
alter table message enable row level security;
alter table user_role enable row level security;

-- ---------------------------------------------------------------------------
-- resident — all staff can view; family limited to their own resident(s);
-- only director can create/edit/discharge a resident profile.
-- ---------------------------------------------------------------------------

create policy resident_select on resident for select using (
  current_app_role() in ('director', 'caregiver')
  or (current_app_role() = 'family' and is_family_of_resident(id))
);

create policy resident_write on resident for all using (
  current_app_role() = 'director'
) with check (
  current_app_role() = 'director'
);

-- ---------------------------------------------------------------------------
-- caregiver — staff can see the roster; only director manages it.
-- ---------------------------------------------------------------------------

create policy caregiver_select on caregiver for select using (
  current_app_role() in ('director', 'caregiver')
);

create policy caregiver_write on caregiver for all using (
  current_app_role() = 'director'
) with check (
  current_app_role() = 'director'
);

-- ---------------------------------------------------------------------------
-- family_member — staff can see all; a family member can see their own row.
-- ---------------------------------------------------------------------------

create policy family_member_select on family_member for select using (
  current_app_role() in ('director', 'caregiver')
  or user_id = auth.uid()::text
);

create policy family_member_write on family_member for all using (
  current_app_role() = 'director'
) with check (
  current_app_role() = 'director'
);

-- ---------------------------------------------------------------------------
-- care_assignment — director sees/manages all; a caregiver sees their own
-- assignments (to know which residents they're responsible for).
-- ---------------------------------------------------------------------------

create policy care_assignment_select on care_assignment for select using (
  current_app_role() = 'director'
  or caregiver_id = current_caregiver_id()
);

create policy care_assignment_write on care_assignment for all using (
  current_app_role() = 'director'
) with check (
  current_app_role() = 'director'
);

-- ---------------------------------------------------------------------------
-- daily_record — director/caregiver full read; family read-only for their
-- resident. Only the assigned caregiver (or director) can log/edit a record.
-- ---------------------------------------------------------------------------

create policy daily_record_select on daily_record for select using (
  current_app_role() in ('director', 'caregiver')
  or (current_app_role() = 'family' and is_family_of_resident(resident_id))
);

create policy daily_record_write on daily_record for all using (
  current_app_role() = 'director'
  or (current_app_role() = 'caregiver' and is_assigned_to_resident(resident_id))
) with check (
  current_app_role() = 'director'
  or (current_app_role() = 'caregiver' and is_assigned_to_resident(resident_id))
);

-- ---------------------------------------------------------------------------
-- medication — director/caregiver only (not exposed to family).
-- ---------------------------------------------------------------------------

create policy medication_select on medication for select using (
  current_app_role() in ('director', 'caregiver')
);

create policy medication_write on medication for all using (
  current_app_role() = 'director'
  or (current_app_role() = 'caregiver' and is_assigned_to_resident(resident_id))
) with check (
  current_app_role() = 'director'
  or (current_app_role() = 'caregiver' and is_assigned_to_resident(resident_id))
);

-- ---------------------------------------------------------------------------
-- occurrence — director/caregiver full read; family read-only for their
-- resident. Any caregiver can report one; only director can amend/delete
-- (incident reports shouldn't be quietly edited after the fact).
-- ---------------------------------------------------------------------------

create policy occurrence_select on occurrence for select using (
  current_app_role() in ('director', 'caregiver')
  or (current_app_role() = 'family' and is_family_of_resident(resident_id))
);

create policy occurrence_insert on occurrence for insert with check (
  current_app_role() in ('director', 'caregiver')
);

create policy occurrence_update_delete on occurrence for update using (
  current_app_role() = 'director'
) with check (
  current_app_role() = 'director'
);

create policy occurrence_delete on occurrence for delete using (
  current_app_role() = 'director'
);

-- ---------------------------------------------------------------------------
-- message — visible to sender, recipient, or director (oversight); a user
-- can only send as themselves and only mark-as-read on messages sent to them.
-- ---------------------------------------------------------------------------

create policy message_select on message for select using (
  from_user_id = auth.uid()::text
  or to_user_id = auth.uid()::text
  or current_app_role() = 'director'
);

create policy message_insert on message for insert with check (
  from_user_id = auth.uid()::text
);

create policy message_update on message for update using (
  to_user_id = auth.uid()::text
) with check (
  to_user_id = auth.uid()::text
);

-- ---------------------------------------------------------------------------
-- user_role — everyone can read their own role; director reads all
-- (role changes are expected to go through the Supabase dashboard/admin API,
-- not application code, so there's no write policy here).
-- ---------------------------------------------------------------------------

create policy user_role_select on user_role for select using (
  user_id = auth.uid()::text
  or current_app_role() = 'director'
);
