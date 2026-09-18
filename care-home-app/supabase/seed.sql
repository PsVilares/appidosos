-- Demo/seed data, carried over from CareApp_Bootstrap_Data.xlsx (the
-- OutSystems-era bootstrap dataset) and mapped onto the resident/
-- caregiver/daily_record schema in 0001_init.sql.

begin;

insert into resident (id, first_name, last_name, date_of_birth, room_number, photo_url, admission_date, status, created_at) overriding system value values
  (1, 'Maria', 'Ferreira', '1938-04-12', '101A', 'https://i.pravatar.cc/150?u=r1', '2022-01-15', 'active', '2022-01-15 09:00:00'),
  (2, 'António', 'Rodrigues', '1941-07-03', '102B', 'https://i.pravatar.cc/150?u=r2', '2022-03-22', 'active', '2022-03-22 10:30:00'),
  (3, 'Conceição', 'Alves', '1935-11-28', '103A', 'https://i.pravatar.cc/150?u=r3', '2021-09-05', 'active', '2021-09-05 08:45:00'),
  (4, 'Manuel', 'Costa', '1943-02-14', '104C', 'https://i.pravatar.cc/150?u=r4', '2023-05-10', 'active', '2023-05-10 11:00:00'),
  (5, 'Lurdes', 'Santos', '1939-08-30', '201A', 'https://i.pravatar.cc/150?u=r5', '2020-11-03', 'active', '2020-11-03 09:15:00'),
  (6, 'José', 'Pereira', '1945-05-19', '201B', 'https://i.pravatar.cc/150?u=r6', '2023-08-20', 'on_leave', '2023-08-20 14:00:00'),
  (7, 'Rosa', 'Martins', '1937-12-07', '202A', 'https://i.pravatar.cc/150?u=r7', '2019-06-14', 'active', '2019-06-14 09:30:00'),
  (8, 'Francisco', 'Sousa', '1940-03-25', '202B', 'https://i.pravatar.cc/150?u=r8', '2024-02-01', 'active', '2024-02-01 10:00:00'),
  (9, 'Elvira', 'Lopes', '1936-09-11', '203A', 'https://i.pravatar.cc/150?u=r9', '2022-07-18', 'discharged', '2022-07-18 08:00:00'),
  (10, 'Augusto', 'Carvalho', '1942-01-22', '203B', 'https://i.pravatar.cc/150?u=r10', '2023-12-05', 'active', '2023-12-05 11:30:00');
select setval(pg_get_serial_sequence('resident', 'id'), (select max(id) from resident));

insert into caregiver (id, first_name, last_name, role, shift, user_id, is_active, created_at) overriding system value values
  (1, 'Ana', 'Lima', 'nurse', 'morning', 'usr-001', true, '2019-01-10 09:00:00'),
  (2, 'Bruno', 'Fonseca', 'auxiliary', 'afternoon', 'usr-002', true, '2019-03-05 09:00:00'),
  (3, 'Catarina', 'Neves', 'nurse', 'night', 'usr-003', true, '2020-06-01 09:00:00'),
  (4, 'Diogo', 'Melo', 'auxiliary', 'morning', 'usr-004', true, '2021-02-14 09:00:00'),
  (5, 'Filipa', 'Teixeira', 'nurse', 'afternoon', 'usr-005', true, '2021-09-20 09:00:00'),
  (6, 'Gonçalo', 'Ramos', 'director', 'morning', 'usr-006', true, '2018-05-03 09:00:00'),
  (7, 'Helena', 'Vieira', 'auxiliary', 'night', 'usr-007', true, '2022-04-11 09:00:00'),
  (8, 'Inês', 'Baptista', 'nurse', 'morning', 'usr-008', false, '2023-01-09 09:00:00');
select setval(pg_get_serial_sequence('caregiver', 'id'), (select max(id) from caregiver));

insert into family_member (id, resident_id, user_id, first_name, last_name, relationship, phone, email, created_at) overriding system value values
  (1, 1, 'usr-101', 'Carlos', 'Ferreira', 'Son', '+351 912 345 678', 'carlos.ferreira@email.com', '2022-01-16 10:00:00'),
  (2, 1, 'usr-102', 'Teresa', 'Ferreira', 'Daughter', '+351 914 567 890', 'teresa.ferreira@email.com', '2022-01-16 10:05:00'),
  (3, 2, 'usr-103', 'Paulo', 'Rodrigues', 'Son', '+351 913 456 789', 'paulo.rodrigues@email.com', '2022-03-23 09:00:00'),
  (4, 3, 'usr-104', 'Marta', 'Alves', 'Daughter', '+351 916 789 012', 'marta.alves@email.com', '2021-09-06 11:00:00'),
  (5, 4, 'usr-105', 'João', 'Costa', 'Son', '+351 911 234 567', 'joao.costa@email.com', '2023-05-11 09:30:00'),
  (6, 5, 'usr-106', 'Sandra', 'Santos', 'Daughter', '+351 915 678 901', 'sandra.santos@email.com', '2020-11-04 10:00:00'),
  (7, 6, 'usr-107', 'Miguel', 'Pereira', 'Son', '+351 912 890 123', 'miguel.pereira@email.com', '2023-08-21 14:30:00'),
  (8, 7, 'usr-108', 'Beatriz', 'Martins', 'Daughter', '+351 917 012 345', 'beatriz.martins@email.com', '2019-06-15 09:00:00'),
  (9, 8, 'usr-109', 'Rui', 'Sousa', 'Son', '+351 913 901 234', 'rui.sousa@email.com', '2024-02-02 10:00:00'),
  (10, 10, 'usr-110', 'Margarida', 'Carvalho', 'Daughter', '+351 916 012 345', 'margarida.carvalho@email.com', '2023-12-06 09:00:00');
select setval(pg_get_serial_sequence('family_member', 'id'), (select max(id) from family_member));

insert into care_assignment (id, resident_id, caregiver_id, assigned_at, notes) overriding system value values
  (1, 1, 1, '2022-01-15 09:00:00', 'Primary morning nurse'),
  (2, 1, 2, '2022-01-15 09:00:00', 'Afternoon auxiliary cover'),
  (3, 2, 1, '2022-03-22 10:00:00', 'Primary nurse'),
  (4, 2, 4, '2022-03-22 10:00:00', 'Morning auxiliary'),
  (5, 3, 3, '2021-09-05 08:00:00', 'Night nurse — complex care'),
  (6, 4, 5, '2023-05-10 11:00:00', 'Afternoon nurse'),
  (7, 5, 1, '2020-11-03 09:00:00', 'Primary nurse'),
  (8, 5, 7, '2020-11-03 09:00:00', 'Night auxiliary'),
  (9, 6, 4, '2023-08-20 14:00:00', 'Morning auxiliary'),
  (10, 7, 3, '2019-06-14 09:00:00', 'Night nurse'),
  (11, 8, 5, '2024-02-01 10:00:00', 'Afternoon nurse'),
  (12, 9, 2, '2022-07-18 08:00:00', 'Afternoon auxiliary'),
  (13, 10, 1, '2023-12-05 11:00:00', 'Primary nurse');
select setval(pg_get_serial_sequence('care_assignment', 'id'), (select max(id) from care_assignment));

insert into daily_record (id, resident_id, caregiver_id, date, mood, breakfast, lunch, dinner, hydration_ml, hygiene_done, physical_activity, medication_given, notes, created_at) overriding system value values
  (1, 1, 1, '2024-06-01', 4, 'full', 'full', 'full', 1500, true, true, true, 'Good day, responsive and talkative.', '2024-06-01 14:00:00'),
  (2, 2, 1, '2024-06-01', 3, 'partial', 'partial', 'partial', 1000, true, false, true, 'Ate half lunch, appetite low.', '2024-06-01 14:10:00'),
  (3, 3, 3, '2024-06-01', 2, 'refused', 'refused', 'refused', 600, false, false, false, 'Refused meals. Agitated during hygiene.', '2024-06-01 07:30:00'),
  (4, 4, 5, '2024-06-01', 5, 'full', 'full', 'full', 1500, true, true, true, 'Calm, ate well. Short walk in garden.', '2024-06-01 17:00:00'),
  (5, 5, 1, '2024-06-01', 5, 'full', 'full', 'full', 1500, true, true, true, 'Good mood. Participated in activity session.', '2024-06-01 14:20:00'),
  (6, 7, 3, '2024-06-01', 3, 'partial', 'partial', 'partial', 1000, true, false, true, 'Tired, slept most of morning.', '2024-06-01 07:45:00'),
  (7, 8, 5, '2024-06-01', 4, 'full', 'full', 'full', 1500, true, true, true, 'First week settling in well.', '2024-06-01 17:30:00'),
  (8, 1, 1, '2024-06-02', 4, 'full', 'full', 'full', 1500, true, true, true, 'Watched TV, cheerful.', '2024-06-02 14:00:00'),
  (9, 2, 4, '2024-06-02', 4, 'full', 'full', 'full', 1500, true, true, true, 'Appetite improved today.', '2024-06-02 14:05:00'),
  (10, 3, 3, '2024-06-02', 3, 'partial', 'partial', 'partial', 1000, true, false, true, 'Calmer than yesterday, ate soup.', '2024-06-02 07:30:00'),
  (11, 4, 5, '2024-06-02', 5, 'full', 'full', 'full', 1500, true, true, true, 'Physiotherapy session, no issues.', '2024-06-02 17:00:00'),
  (12, 5, 1, '2024-06-02', 4, 'full', 'full', 'full', 1500, false, true, true, 'Slight skin irritation noted, reported.', '2024-06-02 14:15:00'),
  (13, 10, 1, '2024-06-01', 4, 'full', 'full', 'full', 1500, true, true, true, 'Settled well, good sleep reported.', '2024-06-01 14:30:00'),
  (14, 10, 5, '2024-06-02', 3, 'partial', 'partial', 'partial', 1000, true, false, true, 'Complained of mild headache.', '2024-06-02 17:00:00');
select setval(pg_get_serial_sequence('daily_record', 'id'), (select max(id) from daily_record));

insert into medication (id, resident_id, name, dosage, frequency, prescribed_by, is_active) overriding system value values
  (1, 1, 'Ramipril', '5mg', 'Once daily, morning', 'Dr. Matos', true),
  (2, 1, 'Omeprazole', '20mg', 'Once daily, before meals', 'Dr. Matos', true),
  (3, 2, 'Metformin', '500mg', 'Twice daily, with meals', 'Dr. Ribeiro', true),
  (4, 2, 'Atorvastatin', '10mg', 'Once daily, evening', 'Dr. Ribeiro', true),
  (5, 3, 'Donepezil', '10mg', 'Once daily, bedtime', 'Dr. Cunha', true),
  (6, 3, 'Lorazepam', '0.5mg', 'As needed, max once daily', 'Dr. Cunha', true),
  (7, 4, 'Amlodipine', '5mg', 'Once daily', 'Dr. Matos', true),
  (8, 4, 'Aspirin', '100mg', 'Once daily, morning', 'Dr. Matos', true),
  (9, 5, 'Levothyroxine', '50mcg', 'Once daily, fasting', 'Dr. Ribeiro', true),
  (10, 5, 'Calcium + Vit D', '600mg', 'Twice daily, with meals', 'Dr. Ribeiro', true),
  (11, 7, 'Furosemide', '40mg', 'Once daily, morning', 'Dr. Cunha', true),
  (12, 7, 'Warfarin', '3mg', 'Once daily — INR monitored', 'Dr. Cunha', true),
  (13, 8, 'Sertraline', '50mg', 'Once daily, morning', 'Dr. Matos', true),
  (14, 10, 'Bisoprolol', '2.5mg', 'Once daily', 'Dr. Ribeiro', true),
  (15, 10, 'Pantoprazole', '40mg', 'Once daily, before meals', 'Dr. Ribeiro', true);
select setval(pg_get_serial_sequence('medication', 'id'), (select max(id) from medication));

insert into occurrence (id, resident_id, caregiver_id, type, severity, description, occurred_at, created_at) overriding system value values
  (1, 3, 3, 'fall', 'medium', 'Resident found on floor near bathroom. No fractures confirmed by nurse assessment. Informed family.', '2024-05-14 03:22:00', '2024-05-14 03:30:00'),
  (2, 5, 1, 'behavioral', 'low', 'Resident became verbally agitated during group activity. Settled after 10 min with calm redirection.', '2024-05-20 10:45:00', '2024-05-20 11:00:00'),
  (3, 2, 4, 'medication_missed', 'high', 'Metformin double-dosed by mistake. Dr. Ribeiro notified immediately. Resident monitored for 4h, no adverse effects.', '2024-05-25 12:10:00', '2024-05-25 12:20:00'),
  (4, 7, 3, 'fall', 'low', 'Resident slipped while getting up from chair. Assisted back to seat. No injury observed.', '2024-05-28 08:05:00', '2024-05-28 08:10:00'),
  (5, 1, 1, 'behavioral', 'low', 'Mild confusion episode in the afternoon. Oriented by nurse. No further issues.', '2024-06-01 15:30:00', '2024-06-01 15:40:00'),
  (6, 3, 5, 'fall', 'critical', 'Resident fell in corridor. Suspected hip fracture. Emergency services called. Family notified.', '2024-06-03 22:50:00', '2024-06-03 23:00:00'),
  (7, 10, 1, 'other', 'low', 'Resident reported persistent headache. Vitals checked, normal. Paracetamol administered per protocol.', '2024-06-02 16:00:00', '2024-06-02 16:10:00');
select setval(pg_get_serial_sequence('occurrence', 'id'), (select max(id) from occurrence));

insert into message (id, resident_id, from_user_id, to_user_id, content, is_read, read_at, created_at) overriding system value values
  (1, 1, 'usr-101', 'usr-001', 'Hi Ana, how has my mother been this week? She seemed tired on my last visit.', true, '2024-06-01 10:05:00', '2024-06-01 09:48:00'),
  (2, 1, 'usr-001', 'usr-101', 'Hello Carlos! She''s been doing well overall. Appetite has been good and she''s been joining morning activities.', true, '2024-06-01 11:00:00', '2024-06-01 10:30:00'),
  (3, 1, 'usr-101', 'usr-001', 'That''s great to hear! Did she take her Ramipril today?', true, '2024-06-01 11:10:00', '2024-06-01 11:05:00'),
  (4, 1, 'usr-001', 'usr-101', 'Yes, all medications were administered this morning without issues.', false, NULL, '2024-06-01 11:15:00'),
  (5, 2, 'usr-103', 'usr-001', 'Good morning. My father had a difficult night apparently. Can you give me an update?', true, '2024-06-02 09:20:00', '2024-06-02 09:00:00'),
  (6, 2, 'usr-001', 'usr-103', 'Good morning Paulo. He slept a bit restlessly but his vitals are stable this morning. Appetite is improving.', true, '2024-06-02 10:00:00', '2024-06-02 09:45:00'),
  (7, 3, 'usr-104', 'usr-006', 'Hello, I saw in the family report there was a fall. Can we schedule a meeting with the care team?', true, '2024-06-04 09:00:00', '2024-06-03 23:30:00'),
  (8, 3, 'usr-006', 'usr-104', 'Hello Marta. Yes, absolutely. The incident was serious and we want to discuss care plan adjustments. Available Thursday at 10am?', false, NULL, '2024-06-04 08:30:00'),
  (9, 5, 'usr-106', 'usr-001', 'Can you confirm if my mother participated in the physiotherapy session yesterday?', true, '2024-06-03 10:10:00', '2024-06-03 09:55:00'),
  (10, 5, 'usr-001', 'usr-106', 'Yes, Sandra! She was engaged and did very well. The physiotherapist left positive notes.', false, NULL, '2024-06-03 10:05:00');
select setval(pg_get_serial_sequence('message', 'id'), (select max(id) from message));

insert into user_role (user_id, role) values
  ('usr-001', 'caregiver'),
  ('usr-002', 'caregiver'),
  ('usr-003', 'caregiver'),
  ('usr-004', 'caregiver'),
  ('usr-005', 'caregiver'),
  ('usr-006', 'director'),
  ('usr-007', 'caregiver'),
  ('usr-008', 'caregiver'),
  ('usr-101', 'family'),
  ('usr-102', 'family'),
  ('usr-103', 'family'),
  ('usr-104', 'family'),
  ('usr-105', 'family'),
  ('usr-106', 'family'),
  ('usr-107', 'family'),
  ('usr-108', 'family'),
  ('usr-109', 'family'),
  ('usr-110', 'family');

commit;
