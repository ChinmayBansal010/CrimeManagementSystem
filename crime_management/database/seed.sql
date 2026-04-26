-- ============================================================
-- COMPREHENSIVE SAMPLE SEED DATA FOR CRIME MANAGEMENT SYSTEM
-- ============================================================

-- Clear existing data (if any)
DELETE FROM case_notes;
DELETE FROM court_cases;
DELETE FROM arrests;
DELETE FROM evidence;
DELETE FROM case_officers;
DELETE FROM case_witnesses;
DELETE FROM case_victims;
DELETE FROM case_suspects;
DELETE FROM witnesses;
DELETE FROM victims;
DELETE FROM suspects;
DELETE FROM persons;
DELETE FROM cases;
DELETE FROM crime_types;
DELETE FROM crime_categories;
DELETE FROM officers;
DELETE FROM ranks;
DELETE FROM departments;
DELETE FROM locations;
DELETE FROM cities;
DELETE FROM states;
DELETE FROM countries;

-- ============================================================
-- GEOGRAPHIC DATA
-- ============================================================
INSERT INTO countries (country_id, country_name, country_code) VALUES 
  (1, 'India', 'IND'),
  (2, 'United States', 'USA');

INSERT INTO states (state_id, state_name, country_id) VALUES 
  (1, 'Maharashtra', 1),
  (2, 'Delhi', 1),
  (3, 'California', 2);

INSERT INTO cities (city_id, city_name, state_id) VALUES 
  (1, 'Mumbai', 1),
  (2, 'Pune', 1),
  (3, 'Delhi', 2),
  (4, 'Los Angeles', 3);

INSERT INTO locations (location_id, street_address, zip_code, latitude, longitude, city_id) VALUES 
  (1, 'Police Headquarters, CST Road', '400001', 18.9676, 72.8194, 1),
  (2, 'Bandra Police Station, Hill Road', '400050', 19.0596, 72.8295, 1),
  (3, 'Andheri East Police Station', '400069', 19.1136, 72.8697, 1),
  (4, 'Pune Police Headquarters', '411002', 18.5204, 73.8567, 2),
  (5, 'Delhi Police HQ', '110002', 28.6139, 77.2090, 3),
  (6, 'LAPD Central Division', '90012', 34.0522, -118.2437, 4),
  (7, 'Crime Scene A - Linking Road', '400050', 19.0576, 72.8276, 1),
  (8, 'Crime Scene B - Marine Drive', '400020', 18.9432, 72.8236, 1),
  (9, 'Juhu Beach Promenade', '400049', 19.0990, 72.8263, 1),
  (10, 'Hollywood Boulevard Night Market', '90028', 34.1019, -118.3269, 4);

-- ============================================================
-- ORGANIZATIONAL HIERARCHY
-- ============================================================
INSERT INTO departments (department_id, department_name, jurisdiction, contact_number, location_id) VALUES 
  (1, 'Mumbai Central Division', 'Greater Mumbai Central', '022-12345601', 1),
  (2, 'Mumbai Eastern Division', 'Greater Mumbai East', '022-12345602', 2),
  (3, 'Mumbai Western Division', 'Greater Mumbai West', '022-12345603', 3),
  (4, 'Pune Police Department', 'Pune City', '020-12345604', 4),
  (5, 'Delhi Police', 'Delhi NCR', '011-12345605', 5),
  (6, 'LAPD', 'Los Angeles County', '001-12345606', 6);

INSERT INTO ranks (rank_id, rank_name, rank_level) VALUES 
  (1, 'Constable', 1),
  (2, 'Head Constable', 2),
  (3, 'Assistant Sub-Inspector', 3),
  (4, 'Sub-Inspector', 4),
  (5, 'Inspector', 5),
  (6, 'Deputy Superintendent', 6),
  (7, 'Superintendent', 7),
  (8, 'Commissioner', 8);

-- ============================================================
-- CRIME REFERENCE DATA
-- ============================================================
INSERT INTO crime_categories (category_id, category_name, description, severity_level) VALUES 
  (1, 'Violent Crime', 'Crimes involving violence or threat of violence', 'Severe'),
  (2, 'Property Crime', 'Theft, robbery, burglary crimes', 'Moderate'),
  (3, 'Cyber Crime', 'Digital and online fraud', 'Serious'),
  (4, 'Narcotics', 'Drug related offenses', 'Severe'),
  (5, 'Financial Fraud', 'Money-related crimes', 'Serious'),
  (6, 'Public Order', 'Disturbance and public nuisance', 'Minor'),
  (7, 'Sexual Crime', 'Assault and harassment', 'Severe'),
  (8, 'White Collar', 'Corporate and embezzlement crimes', 'Serious');

INSERT INTO crime_types (crime_type_id, type_name, ipc_section, max_punishment, category_id) VALUES 
  (1, 'Murder', 'IPC 302', 'Life Imprisonment or Death', 1),
  (2, 'Robbery', 'IPC 392', '10 years RI', 2),
  (3, 'Burglary', 'IPC 454', '7 years RI', 2),
  (4, 'Cybercrime Fraud', 'IT Act 66C', '3 years imprisonment', 3),
  (5, 'Drug Trafficking', 'NDPS Act 20', 'Life Imprisonment', 4),
  (6, 'Bank Fraud', 'IPC 420', '7 years RI', 5),
  (7, 'Identity Theft', 'IT Act 66D', '3 years RI', 3),
  (8, 'Assault', 'IPC 307', '6 months to 10 years', 1),
  (9, 'Theft', 'IPC 379', '3 years RI', 2),
  (10, 'Forgery', 'IPC 465', '2 years RI', 5);

-- ============================================================
-- OFFICERS/USERS (MAIN USER ACCOUNTS FOR THE SYSTEM)
-- ============================================================
-- Default seeded password for every officer account: Police@123
-- bcrypt hash generated from Police@123
INSERT INTO officers (officer_id, badge_number, first_name, last_name, date_of_birth, gender, email, phone, hire_date, status, password_hash, rank_id, department_id) VALUES 
  -- Mumbai Central Division Officers
  (1, 'MUM001', 'Rajesh', 'Kumar', '1975-03-15', 'M', 'rajesh.kumar@police.gov', '9876543210', '2000-01-10', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 8, 1),
  (2, 'MUM002', 'Priya', 'Sharma', '1982-07-22', 'F', 'priya.sharma@police.gov', '9876543211', '2005-06-15', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 5, 1),
  (3, 'MUM003', 'Amit', 'Singh', '1985-11-30', 'M', 'amit.singh@police.gov', '9876543212', '2008-02-20', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 5, 1),
  (4, 'MUM004', 'Neha', 'Patel', '1988-05-12', 'F', 'neha.patel@police.gov', '9876543213', '2010-08-15', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 4, 1),
  (5, 'MUM005', 'Vikram', 'Desai', '1990-09-25', 'M', 'vikram.desai@police.gov', '9876543214', '2012-01-10', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 4, 1),
  (6, 'MUM006', 'Ananya', 'Verma', '1992-02-18', 'F', 'ananya.verma@police.gov', '9876543215', '2014-03-22', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 1),
  (7, 'MUM007', 'Suresh', 'Reddy', '1994-06-08', 'M', 'suresh.reddy@police.gov', '9876543216', '2015-07-14', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 1),
  (8, 'MUM008', 'Simran', 'Kapoor', '1996-12-10', 'F', 'simran.kapoor@police.gov', '9876543217', '2017-09-01', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 1),
  (9, 'MUM009', 'Rohan', 'Nair', '1993-04-20', 'M', 'rohan.nair@police.gov', '9876543218', '2016-05-15', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 2, 1),
  (10, 'MUM010', 'Deepa', 'Iyer', '1995-08-14', 'F', 'deepa.iyer@police.gov', '9876543219', '2018-10-20', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 1, 1),

  -- Mumbai Eastern Division Officers
  (11, 'MUM101', 'Sanjay', 'Gupta', '1978-01-12', 'M', 'sanjay.gupta@police.gov', '9876543220', '2002-02-15', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 6, 2),
  (12, 'MUM102', 'Kavita', 'Singh', '1987-09-03', 'F', 'kavita.singh@police.gov', '9876543221', '2009-11-20', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 4, 2),
  (13, 'MUM103', 'Arun', 'Rao', '1991-03-17', 'M', 'arun.rao@police.gov', '9876543222', '2013-04-10', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 2),
  (14, 'MUM104', 'Riya', 'Das', '1994-07-26', 'F', 'riya.das@police.gov', '9876543223', '2016-06-15', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 2, 2),
  (15, 'MUM105', 'Karan', 'Malhotra', '1997-05-22', 'M', 'karan.malhotra@police.gov', '9876543224', '2019-01-10', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 1, 2),
  (27, 'MUM106', 'Ishita', 'Rao', '1996-11-13', 'F', 'ishita.rao@police.gov', '9876543236', '2020-07-18', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 2, 2),

  -- Mumbai Western Division Officers
  (16, 'MUM201', 'Vinay', 'Bhat', '1980-10-05', 'M', 'vinay.bhat@police.gov', '9876543225', '2004-03-20', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 5, 3),
  (17, 'MUM202', 'Sneha', 'Menon', '1989-02-14', 'F', 'sneha.menon@police.gov', '9876543226', '2011-08-25', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 4, 3),
  (18, 'MUM203', 'Harsh', 'Joshi', '1992-11-28', 'M', 'harsh.joshi@police.gov', '9876543227', '2015-01-12', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 3),
  (19, 'MUM204', 'Tanya', 'Kumar', '1995-06-19', 'F', 'tanya.kumar@police.gov', '9876543228', '2017-04-18', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 2, 3),
  (28, 'MUM205', 'Aditya', 'Mehra', '1998-08-09', 'M', 'aditya.mehra@police.gov', '9876543237', '2021-02-11', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 1, 3),

  -- Pune Officers
  (20, 'PUN001', 'Mahesh', 'Pawar', '1976-12-09', 'M', 'mahesh.pawar@police.gov', '9876543229', '2001-05-15', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 7, 4),
  (21, 'PUN002', 'Divya', 'Sharma', '1988-04-11', 'F', 'divya.sharma@police.gov', '9876543230', '2010-09-20', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 4, 4),
  (22, 'PUN003', 'Nikhil', 'Kulkarni', '1993-08-07', 'M', 'nikhil.kulkarni@police.gov', '9876543231', '2015-02-14', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 4),
  (29, 'PUN004', 'Rohit', 'Jadhav', '1994-10-01', 'M', 'rohit.jadhav@police.gov', '9876543238', '2018-06-30', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 2, 4),

  -- Delhi Officers
  (23, 'DEL001', 'Ashok', 'Sharma', '1974-06-20', 'M', 'ashok.sharma@police.gov', '9876543232', '1999-07-10', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 6, 5),
  (24, 'DEL002', 'Monica', 'Singh', '1986-09-15', 'F', 'monica.singh@police.gov', '9876543233', '2008-12-01', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 4, 5),
  (30, 'DEL003', 'Farah', 'Ali', '1990-03-27', 'F', 'farah.ali@police.gov', '9876543239', '2016-09-09', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 5),

  -- LAPD Officers
  (25, 'LAP001', 'James', 'Wilson', '1977-04-25', 'M', 'james.wilson@lapd.gov', '9876543234', '2003-08-12', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 5, 6),
  (26, 'LAP002', 'Sarah', 'Johnson', '1991-01-30', 'F', 'sarah.johnson@lapd.gov', '9876543235', '2014-05-22', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 3, 6),
  (31, 'LAP003', 'Daniel', 'Lee', '1993-11-21', 'M', 'daniel.lee@lapd.gov', '9876543240', '2017-03-06', 'Active', '$2b$10$DYCPRHB7zcdeHb31vNs0o.XC/KjD5iDeCNEGtIT8UXBpkiXFIQKoq', 2, 6);

-- ============================================================
-- PERSONS (SUSPECTS, VICTIMS, WITNESSES)
-- ============================================================
INSERT INTO persons (person_id, first_name, last_name, date_of_birth, gender, nationality, id_type, id_number, phone, email, address, location_id) VALUES 
  -- Suspects
  (1, 'Rajesh', 'Mishra', '1980-03-15', 'M', 'Indian', 'Aadhaar', '123456789012', '9988776655', 'rajesh.m@email.com', 'Flat 5, Bandra Towers', 2),
  (2, 'Vikram', 'Chopra', '1978-08-22', 'M', 'Indian', 'Passport', 'K1234567', '9988776656', 'vikram.c@email.com', 'Sector 12, Andheri', 3),
  (3, 'Priya', 'Saxena', '1995-12-10', 'F', 'Indian', 'Aadhaar', '987654321098', '9988776657', 'priya.s@email.com', 'Bhandup Colony', 3),
  (4, 'Ahmed', 'Khan', '1985-05-20', 'M', 'Indian', 'PAN', 'AHPK1234K', '9988776658', 'ahmed.k@email.com', 'Mahim Causeway', 1),
  (5, 'Neha', 'Pathak', '1992-07-15', 'F', 'Indian', 'Aadhaar', '456789012345', '9988776659', 'neha.p@email.com', 'Colaba Causeway', 1),

  -- Victims
  (6, 'Mohit', 'Aggarwal', '1975-02-28', 'M', 'Indian', 'Aadhaar', '111222333444', '9988776660', 'mohit.a@email.com', 'Linking Road', 1),
  (7, 'Anjali', 'Singh', '1988-09-10', 'F', 'Indian', 'Aadhaar', '222333444555', '9988776661', 'anjali.s@email.com', 'Marine Drive', 1),
  (8, 'Ramesh', 'Kumar', '1970-11-05', 'M', 'Indian', 'Aadhaar', '333444555666', '9988776662', 'ramesh.k@email.com', 'Fort Area', 1),
  (9, 'Deepika', 'Verma', '1993-06-18', 'F', 'Indian', 'Aadhaar', '444555666777', '9988776663', 'deepika.v@email.com', 'Thane East', 2),
  (10, 'Sunil', 'Desai', '1982-04-22', 'M', 'Indian', 'Aadhaar', '555666777888', '9988776664', 'sunil.d@email.com', 'Pune City Center', 4),

  -- Witnesses
  (11, 'Ravi', 'Joshi', '1965-01-12', 'M', 'Indian', 'Aadhaar', '666777888999', '9988776665', 'ravi.j@email.com', 'Bandra Towers Ground', 2),
  (12, 'Meera', 'Rao', '1987-08-30', 'F', 'Indian', 'Aadhaar', '777888999000', '9988776666', 'meera.r@email.com', 'Linking Road Shop', 1),
  (13, 'Arjun', 'Nair', '1991-03-14', 'M', 'Indian', 'Aadhaar', '888999000111', '9988776667', 'arjun.n@email.com', 'Marine Drive Coffee Shop', 1),
  (14, 'Pooja', 'Gupta', '1994-10-25', 'F', 'Indian', 'Aadhaar', '999000111222', '9988776668', 'pooja.g@email.com', 'Andheri Station', 3),
  (15, 'Rakesh', 'Pandey', '1972-07-08', 'M', 'Indian', 'Aadhaar', '000111222333', '9988776669', 'rakesh.p@email.com', 'Fort Police Station', 1),
  (16, 'Farhan', 'Shaikh', '1986-04-03', 'M', 'Indian', 'Aadhaar', '101010101010', '9988776670', 'farhan.s@email.com', 'Juhu Koliwada', 9),
  (17, 'Nisha', 'Arora', '1990-01-19', 'F', 'Indian', 'Aadhaar', '202020202020', '9988776671', 'nisha.a@email.com', 'Juhu Tara Road', 9),
  (18, 'Gautam', 'Sethi', '1981-09-11', 'M', 'Indian', 'Aadhaar', '303030303030', '9988776672', 'gautam.s@email.com', 'Santacruz West', 9),
  (19, 'Carlos', 'Mendez', '1984-02-24', 'M', 'American', 'SSN', '444-22-1111', '2135550101', 'carlos.m@sample.com', 'East Hollywood', 10),
  (20, 'Emily', 'Carter', '1992-06-17', 'F', 'American', 'SSN', '555-33-2222', '2135550102', 'emily.c@sample.com', 'Los Feliz', 10),
  (21, 'Noah', 'Bennett', '1988-12-05', 'M', 'American', 'SSN', '666-44-3333', '2135550103', 'noah.b@sample.com', 'Hollywood Hills', 10),
  (22, 'Tanmay', 'Salvi', '1990-05-12', 'M', 'Indian', 'Aadhaar', '121212121212', '9988776673', 'tanmay.s@sample.com', 'Ghatkopar East', 3),
  (23, 'Leena', 'Dsouza', '1986-03-21', 'F', 'Indian', 'Aadhaar', '131313131313', '9988776674', 'leena.d@sample.com', 'Chembur Colony', 3),
  (24, 'Omkar', 'Patil', '1979-09-02', 'M', 'Indian', 'Aadhaar', '141414141414', '9988776675', 'omkar.p@sample.com', 'Vikhroli Parksite', 3),
  (25, 'Rehan', 'Siddiqui', '1988-07-29', 'M', 'Indian', 'PAN', 'BQXPS5521L', '9988776676', 'rehan.s@sample.com', 'Pune Cantonment', 4),
  (26, 'Piyush', 'Mehta', '1977-04-16', 'M', 'Indian', 'Aadhaar', '151515151515', '9988776677', 'piyush.m@sample.com', 'Shivajinagar Finance District', 4),
  (27, 'Sakshi', 'Jain', '1994-11-08', 'F', 'Indian', 'Aadhaar', '161616161616', '9988776678', 'sakshi.j@sample.com', 'Koregaon Park', 4),
  (28, 'Imran', 'Qureshi', '1983-01-24', 'M', 'Indian', 'Aadhaar', '171717171717', '9988776679', 'imran.q@sample.com', 'Old Delhi Railway Colony', 5),
  (29, 'Kavya', 'Bansal', '1991-02-13', 'F', 'Indian', 'Aadhaar', '181818181818', '9988776680', 'kavya.b@sample.com', 'Karol Bagh Metro Enclave', 5),
  (30, 'Dev', 'Mallick', '1985-06-28', 'M', 'Indian', 'Aadhaar', '191919191919', '9988776681', 'dev.m@sample.com', 'Rajiv Chowk Market Block', 5),
  (31, 'Harleen', 'Kaur', '1989-10-17', 'F', 'Indian', 'Aadhaar', '212121212121', '9988776682', 'harleen.k@sample.com', 'Colaba Market Lane', 1),
  (32, 'Mitesh', 'Vora', '1978-12-09', 'M', 'Indian', 'Aadhaar', '232323232323', '9988776683', 'mitesh.v@sample.com', 'Nariman Point Offices', 1),
  (33, 'Adil', 'Sheikh', '1984-08-30', 'M', 'Indian', 'Passport', 'P9844551', '9988776684', 'adil.s@sample.com', 'Dockyard Road', 1);

-- ============================================================
-- SUSPECTS
-- ============================================================
INSERT INTO suspects (suspect_id, person_id, alias, physical_desc, criminal_history, threat_level, is_arrested, arrest_date) VALUES 
  (1, 1, 'Raju Mummy', '5.10, fair complexion, scar on left cheek', 'Previous robbery case in 2018', 'High', TRUE, '2024-01-15'),
  (2, 2, 'Chopra Black', '5.8, dark complexion, tattoo on arm', 'Organized crime associate', 'Extreme', FALSE, NULL),
  (3, 3, 'Priya Con', '5.3, fair complexion', 'Cyber fraud background', 'Medium', TRUE, '2024-02-10'),
  (4, 4, 'Khan Boss', '5.11, athletic build', 'Drug trafficking suspect', 'Extreme', FALSE, NULL),
  (5, 5, 'Neha Thief', '5.2, slim build', 'First time offender', 'Low', FALSE, NULL),
  (6, 16, 'Juhu Jackal', '6.0, medium build, dragon tattoo on neck', 'Repeat chain-snatching offender with extortion links', 'High', TRUE, '2024-02-20'),
  (7, 19, 'Market Ghost', '5.9, lean build, burn mark on right hand', 'Known pickpocket and robbery suspect in tourist districts', 'Medium', FALSE, NULL),
  (8, 22, 'Metro Wallet', '5.7, wiry build, quick gait', 'Known for commuter theft and cloned payment cards', 'Medium', FALSE, NULL),
  (9, 25, 'Ledger Fox', '5.8, clean-shaven, formal dresser', 'Counterfeit billing and invoice laundering network suspect', 'High', TRUE, '2024-03-12'),
  (10, 28, 'Platform Hawk', '6.0, sturdy build, forearm scar', 'History of intimidation and metro station assaults', 'High', TRUE, '2024-03-21'),
  (11, 33, 'Paper King', '5.9, medium build, usually seen in business attire', 'Suspected document forgery facilitator for port cargo clearances', 'Medium', FALSE, NULL);

-- ============================================================
-- VICTIMS
-- ============================================================
INSERT INTO victims (victim_id, person_id, injury_level, victim_type) VALUES 
  (1, 6, 'Severe', 'Individual'),
  (2, 7, 'Moderate', 'Individual'),
  (3, 8, 'Fatal', 'Individual'),
  (4, 9, 'Minor', 'Individual'),
  (5, 10, 'Moderate', 'Organization'),
  (6, 17, 'Minor', 'Individual'),
  (7, 20, 'Moderate', 'Individual'),
  (8, 23, 'Minor', 'Individual'),
  (9, 26, 'Moderate', 'Organization'),
  (10, 29, 'Severe', 'Individual'),
  (11, 31, 'Minor', 'Individual');

-- ============================================================
-- WITNESSES
-- ============================================================
INSERT INTO witnesses (witness_id, person_id, is_anonymous, protection_needed, credibility_rating) VALUES 
  (1, 11, FALSE, FALSE, 8),
  (2, 12, FALSE, TRUE, 7),
  (3, 13, TRUE, TRUE, 6),
  (4, 14, FALSE, FALSE, 9),
  (5, 15, FALSE, FALSE, 5),
  (6, 18, FALSE, FALSE, 8),
  (7, 21, FALSE, TRUE, 7),
  (8, 24, FALSE, FALSE, 8),
  (9, 27, FALSE, FALSE, 7),
  (10, 30, FALSE, TRUE, 8),
  (11, 32, FALSE, FALSE, 9);

-- ============================================================
-- CASES
-- ============================================================
INSERT INTO cases (case_id, case_number, title, description, incident_date, reported_date, status, priority, crime_type_id, location_id, department_id, lead_officer_id) VALUES 
  (1, 'MUMU-2024-001', 'Linking Road Robbery', 'Armed robbery at retail stores on Linking Road', '2024-01-10', '2024-01-10', 'Under Investigation', 'Critical', 2, 7, 1, 2),
  (2, 'MUMU-2024-002', 'Marine Drive Assault', 'Murder case near Marine Drive', '2024-01-15', '2024-01-15', 'Closed', 'Critical', 1, 8, 1, 3),
  (3, 'MUMI-2024-001', 'Cyber Fraud Ring', 'Online banking fraud affecting multiple victims', '2024-01-12', '2024-01-12', 'Under Investigation', 'High', 4, 3, 2, 12),
  (4, 'MUMU-2024-003', 'Drug Bust Operation', 'Narcotics trafficking from Eastern Division', '2024-02-01', '2024-02-01', 'Under Investigation', 'High', 5, 2, 2, 11),
  (5, 'PUNP-2024-001', 'Bank Fraud Case', 'Embezzlement scheme at Pune bank', '2024-01-20', '2024-01-20', 'Open', 'Normal', 6, 4, 4, 20),
  (6, 'DELP-2024-001', 'Identity Theft Network', 'Large scale identity theft operation', '2024-02-05', '2024-02-05', 'Under Investigation', 'High', 7, 5, 5, 23),
  (7, 'MUMW-2024-001', 'Juhu Chain Snatching Crew', 'Repeat chain snatching and extortion targeting evening walkers in Mumbai West', '2024-02-18', '2024-02-18', 'Under Investigation', 'High', 9, 9, 3, 16),
  (8, 'LAPD-2024-001', 'Hollywood Market Theft Ring', 'Coordinated robbery and identity theft incidents around the night market', '2024-02-22', '2024-02-22', 'Open', 'Normal', 7, 10, 6, 25),
  (9, 'MUME-2024-002', 'Eastern Express Wallet Theft', 'Commuter wallets and cloned cards stolen during peak-hour congestion near interchange points', '2024-03-03', '2024-03-03', 'Open', 'Normal', 9, 3, 2, 12),
  (10, 'PUNP-2024-002', 'Counterfeit Invoice Syndicate', 'Forged vendor invoices used to siphon corporate procurement funds across shell accounts', '2024-03-08', '2024-03-08', 'Under Investigation', 'High', 10, 4, 4, 21),
  (11, 'DELP-2024-002', 'Metro Station Assault', 'Late-night assault at a metro concourse following an extortion attempt', '2024-03-19', '2024-03-19', 'Under Investigation', 'Critical', 8, 5, 5, 24),
  (12, 'MUMC-2024-004', 'Colaba Document Forgery', 'Forged customs paperwork linked to high-value cargo movement through the southern dock corridor', '2024-03-24', '2024-03-24', 'Open', 'High', 10, 1, 1, 4);

-- ============================================================
-- CASE OFFICERS (Many-to-Many Relationships)
-- ============================================================
INSERT INTO case_officers (case_id, officer_id, role, assigned_on) VALUES 
  -- Case 1 - Linking Road Robbery
  (1, 1, 'Supervising Commissioner', '2024-01-10'),
  (1, 2, 'Lead Investigator', '2024-01-10'),
  (1, 3, 'Case Review Officer', '2024-01-10'),
  (1, 4, 'Investigator', '2024-01-10'),
  (1, 6, 'Field Officer', '2024-01-10'),
  (1, 8, 'Records Officer', '2024-01-11'),
  (1, 9, 'Community Liaison', '2024-01-11'),
  -- Case 2 - Marine Drive Assault
  (2, 1, 'Command Oversight', '2024-01-15'),
  (2, 3, 'Lead Investigator', '2024-01-15'),
  (2, 5, 'Investigator', '2024-01-15'),
  (2, 7, 'Field Officer', '2024-01-16'),
  (2, 10, 'Constable Support', '2024-01-16'),
  -- Case 3 - Cyber Fraud
  (3, 12, 'Lead Investigator', '2024-01-12'),
  (3, 13, 'Investigator', '2024-01-13'),
  (3, 15, 'Evidence Courier', '2024-01-13'),
  -- Case 4 - Drug Bust
  (4, 11, 'Lead Investigator', '2024-02-01'),
  (4, 14, 'Field Officer', '2024-02-01'),
  (4, 15, 'Constable Support', '2024-02-01'),
  -- Case 5 - Bank Fraud
  (5, 20, 'Lead Investigator', '2024-01-20'),
  (5, 21, 'Investigator', '2024-01-21'),
  (5, 22, 'Field Analyst', '2024-01-21'),
  -- Case 6 - Identity Theft
  (6, 23, 'Lead Investigator', '2024-02-05'),
  (6, 24, 'Investigator', '2024-02-05'),
  -- Case 7 - Juhu Chain Snatching Crew
  (7, 16, 'Lead Investigator', '2024-02-18'),
  (7, 17, 'Investigator', '2024-02-18'),
  (7, 18, 'Field Officer', '2024-02-18'),
  (7, 19, 'Community Beat Officer', '2024-02-18'),
  -- Case 8 - Hollywood Market Theft Ring
  (8, 25, 'Lead Investigator', '2024-02-22'),
  (8, 26, 'Investigator', '2024-02-22'),
  (8, 31, 'Field Officer', '2024-02-22'),
  -- Case 9 - Eastern Express Wallet Theft
  (9, 12, 'Lead Investigator', '2024-03-03'),
  (9, 13, 'Transit Surveillance Officer', '2024-03-03'),
  (9, 27, 'Community Beat Officer', '2024-03-03'),
  -- Case 10 - Counterfeit Invoice Syndicate
  (10, 21, 'Lead Investigator', '2024-03-08'),
  (10, 22, 'Financial Analysis Officer', '2024-03-08'),
  (10, 29, 'Records Liaison', '2024-03-09'),
  -- Case 11 - Metro Station Assault
  (11, 23, 'Command Oversight', '2024-03-19'),
  (11, 24, 'Lead Investigator', '2024-03-19'),
  (11, 30, 'Field Officer', '2024-03-19'),
  -- Case 12 - Colaba Document Forgery
  (12, 2, 'Command Oversight', '2024-03-24'),
  (12, 4, 'Lead Investigator', '2024-03-24'),
  (12, 6, 'Records Officer', '2024-03-24'),
  (12, 10, 'Field Support', '2024-03-24');

-- ============================================================
-- CASE SUSPECTS (Many-to-Many Relationships)
-- ============================================================
INSERT INTO case_suspects (case_id, suspect_id, role, added_on) VALUES 
  (1, 1, 'Primary Suspect', '2024-01-10'),
  (1, 2, 'Associate', '2024-01-12'),
  (2, 2, 'Primary Suspect', '2024-01-15'),
  (3, 3, 'Primary Suspect', '2024-01-12'),
  (4, 4, 'Primary Suspect', '2024-02-01'),
  (4, 5, 'Associate', '2024-02-02'),
  (5, 5, 'Primary Suspect', '2024-01-20'),
  (7, 6, 'Primary Suspect', '2024-02-18'),
  (8, 7, 'Primary Suspect', '2024-02-22'),
  (9, 8, 'Primary Suspect', '2024-03-03'),
  (10, 9, 'Primary Suspect', '2024-03-08'),
  (11, 10, 'Primary Suspect', '2024-03-19'),
  (12, 11, 'Primary Suspect', '2024-03-24');

-- ============================================================
-- CASE VICTIMS (Many-to-Many Relationships)
-- ============================================================
INSERT INTO case_victims (case_id, victim_id) VALUES 
  (1, 1),
  (1, 2),
  (2, 3),
  (3, 4),
  (3, 5),
  (5, 5),
  (7, 6),
  (8, 7),
  (9, 8),
  (10, 9),
  (11, 10),
  (12, 11);

-- ============================================================
-- CASE WITNESSES (Many-to-Many Relationships)
-- ============================================================
INSERT INTO case_witnesses (case_id, witness_id, statement, statement_date) VALUES 
  (1, 1, 'Witnessed the robbers fleeing the scene in a black SUV', '2024-01-10'),
  (1, 2, 'Saw three armed men entering the store', '2024-01-10'),
  (2, 3, 'Heard gunshots and saw two men arguing', '2024-01-15'),
  (2, 4, 'Called police immediately after witnessing the incident', '2024-01-15'),
  (3, 5, 'Received suspicious calls requesting personal information', '2024-01-13'),
  (4, 1, 'Suspicious activity observed near the warehouse', '2024-02-01'),
  (7, 6, 'Saw the suspect flee on a motorcycle toward Juhu Circle', '2024-02-18'),
  (8, 7, 'Observed two people exchanging stolen wallets near the market exit', '2024-02-22'),
  (9, 8, 'Saw the suspect brush against commuters and discard cloned cards near the footbridge', '2024-03-03'),
  (10, 9, 'Noticed altered invoice seals and duplicate vendor emails in the procurement inbox', '2024-03-09'),
  (11, 10, 'Witnessed a heated confrontation on the metro platform before the assault escalated', '2024-03-19'),
  (12, 11, 'Identified suspicious paperwork movement between dock runners and customs agents', '2024-03-24');

-- ============================================================
-- EVIDENCE
-- ============================================================
INSERT INTO evidence (evidence_id, case_id, evidence_type, description, collected_date, collected_by, storage_location, chain_of_custody, status) VALUES 
  (1, 1, 'Physical', 'Black car with registration MH-02-AB-1234', '2024-01-10', 2, 'Vehicle Impound - Mumbai Central', 'Chain intact', 'Secured'),
  (2, 1, 'Physical', 'Three firearms recovered from suspects', '2024-01-15', 4, 'Evidence Room - Level 2', 'Chain intact', 'Secured'),
  (3, 2, 'Physical', 'Bullet casings from crime scene', '2024-01-15', 3, 'Forensics Lab', 'Chain intact', 'Analyzed'),
  (4, 2, 'Documentary', 'CCTV footage from nearby stores', '2024-01-15', 5, 'Digital Evidence Server', 'Chain intact', 'Analyzed'),
  (5, 3, 'Digital', 'Computer hard drives and servers seized', '2024-01-12', 12, 'Cyber Lab - Mumbai', 'Chain intact', 'Analyzed'),
  (6, 3, 'Documentary', 'Bank statements and transaction records', '2024-01-13', 13, 'Records Room - Building A', 'Chain intact', 'Submitted'),
  (7, 4, 'Physical', 'Drug packets and scales', '2024-02-01', 11, 'Narcotics Lab', 'Chain intact', 'Analyzed'),
  (8, 5, 'Documentary', 'Company ledgers and audit reports', '2024-01-20', 20, 'Records Room - Building B', 'Chain intact', 'Submitted'),
  (9, 7, 'Digital', 'Promenade CCTV capture of the getaway motorcycle', '2024-02-18', 17, 'Mumbai West Digital Lab', 'Chain intact', 'Analyzed'),
  (10, 8, 'Documentary', 'Recovered tourist complaint sheets and stall payment logs', '2024-02-22', 26, 'LAPD Property Room', 'Chain intact', 'Secured'),
  (11, 9, 'Digital', 'Metro gate camera clips and skimmed card dumps recovered from a locker', '2024-03-03', 12, 'Mumbai East Cyber Cell', 'Chain intact', 'Analyzed'),
  (12, 10, 'Documentary', 'Forged vendor invoices, fake seals, and shell-account transfer slips', '2024-03-08', 21, 'Pune Financial Crimes Archive', 'Chain intact', 'Submitted'),
  (13, 11, 'Physical', 'Blood-stained jacket and concourse CCTV stills from platform exit', '2024-03-19', 24, 'Delhi Forensics Annex', 'Chain intact', 'Analyzed'),
  (14, 12, 'Documentary', 'Customs manifest copies with mismatched signatures and clearance stamps', '2024-03-24', 4, 'South Mumbai Records Vault', 'Chain intact', 'Secured');

-- ============================================================
-- ARRESTS
-- ============================================================
INSERT INTO arrests (arrest_id, suspect_id, case_id, arresting_officer, arrest_date, arrest_location, charges, bail_status) VALUES 
  (1, 1, 1, 2, '2024-01-15', 1, 'Armed Robbery, Criminal Intimidation', 'Denied'),
  (2, 3, 3, 12, '2024-02-10', 3, 'Cyber Fraud, Identity Theft, Money Laundering', 'Pending'),
  (3, 1, 2, 3, '2024-01-16', 1, 'Murder, Criminal Intimidation', 'Denied'),
  (4, 6, 7, 16, '2024-02-20', 9, 'Chain Snatching, Extortion, Assault', 'Denied'),
  (5, 9, 10, 21, '2024-03-12', 4, 'Forgery, Criminal Conspiracy, Cheating', 'Pending'),
  (6, 10, 11, 24, '2024-03-21', 5, 'Assault, Extortion, Criminal Intimidation', 'Denied');

-- ============================================================
-- COURT CASES
-- ============================================================
INSERT INTO court_cases (court_case_id, case_id, court_name, judge_name, prosecutor, defense_counsel, filing_date, hearing_date, verdict, verdict_date, sentence) VALUES 
  (1, 1, 'Mumbai High Court', 'Justice Rao', 'Advocate Sharma', 'Advocate Patel', '2024-01-16', '2024-03-10', 'Guilty', '2024-03-15', '15 years rigorous imprisonment'),
  (2, 2, 'Mumbai High Court', 'Justice Desai', 'Advocate Singh', 'Advocate Mehta', '2024-01-20', '2024-04-15', 'Guilty', '2024-04-20', 'Life imprisonment'),
  (3, 5, 'Pune District Court', 'Justice Joshi', 'Advocate Kulkarni', 'Advocate Bhat', '2024-02-01', '2024-05-10', 'Pending', NULL, NULL),
  (4, 7, 'Mumbai Sessions Court', 'Justice Bendre', 'Advocate Sawant', 'Advocate Khan', '2024-02-22', '2024-06-05', 'Pending', NULL, NULL),
  (5, 10, 'Pune Economic Offences Court', 'Justice Phadke', 'Advocate Deshmukh', 'Advocate Roy', '2024-03-14', '2024-06-18', 'Pending', NULL, NULL),
  (6, 11, 'Delhi Sessions Court', 'Justice Tandon', 'Advocate Arora', 'Advocate Rizvi', '2024-03-22', '2024-06-25', 'Pending', NULL, NULL);

-- ============================================================
-- CASE NOTES (Investigation Log)
-- ============================================================
INSERT INTO case_notes (case_id, officer_id, note_text, created_at, is_internal) VALUES 
  (1, 2, 'Initial FIR filed. Three suspects identified from CCTV footage.', '2024-01-10 10:30:00', TRUE),
  (1, 2, 'Suspect 1 arrested with stolen goods. Waiting for interrogation results.', '2024-01-15 14:20:00', TRUE),
  (1, 4, 'Vehicle registration traced to known criminal association. Escalating.', '2024-01-12 11:45:00', TRUE),
  (2, 3, 'Post-mortem report received. Cause of death confirmed as gunshot.', '2024-01-16 09:15:00', TRUE),
  (2, 5, 'Suspect 2 identified as primary shooter. Warrant issued for arrest.', '2024-01-17 16:30:00', TRUE),
  (3, 12, 'Digital forensics completed. Multiple fraudulent transactions traced.', '2024-01-14 13:00:00', TRUE),
  (3, 13, 'Bank cooperation secured. Additional records collected for analysis.', '2024-01-15 10:45:00', TRUE),
  (4, 11, 'Informant provided location intel. Raid planned for Feb 15.', '2024-02-05 15:30:00', TRUE),
  (5, 20, 'Embezzlement spanning 3 years identified. Total loss: Rs. 50 Lakhs.', '2024-01-22 08:00:00', TRUE),
  (6, 23, 'National coordination initiated with Cyber Crime cells.', '2024-02-06 11:20:00', TRUE),
  (7, 16, 'Motorcycle route mapped from promenade CCTV. Repeat offender likely involved.', '2024-02-18 19:10:00', TRUE),
  (8, 25, 'Tourist theft pattern indicates organized duo operating near closing time.', '2024-02-22 22:30:00', TRUE),
  (9, 12, 'Transit authorities supplied gate logs and crowd camera angles for suspect tracing.', '2024-03-03 21:00:00', TRUE),
  (10, 21, 'Invoice metadata confirms multiple forged templates reused across shell vendors.', '2024-03-10 12:25:00', TRUE),
  (11, 24, 'Victim statement aligns with extortion demand heard by metro platform witnesses.', '2024-03-19 23:10:00', TRUE),
  (12, 4, 'Forged manifests linked to two prior customs clearance anomalies now under audit.', '2024-03-24 18:05:00', TRUE);

-- ============================================================
-- Final Summary: Total Records Created
-- ============================================================
SELECT setval(pg_get_serial_sequence('countries', 'country_id'), COALESCE((SELECT MAX(country_id) FROM countries), 0), true);
SELECT setval(pg_get_serial_sequence('states', 'state_id'), COALESCE((SELECT MAX(state_id) FROM states), 0), true);
SELECT setval(pg_get_serial_sequence('cities', 'city_id'), COALESCE((SELECT MAX(city_id) FROM cities), 0), true);
SELECT setval(pg_get_serial_sequence('locations', 'location_id'), COALESCE((SELECT MAX(location_id) FROM locations), 0), true);
SELECT setval(pg_get_serial_sequence('departments', 'department_id'), COALESCE((SELECT MAX(department_id) FROM departments), 0), true);
SELECT setval(pg_get_serial_sequence('ranks', 'rank_id'), COALESCE((SELECT MAX(rank_id) FROM ranks), 0), true);
SELECT setval(pg_get_serial_sequence('officers', 'officer_id'), COALESCE((SELECT MAX(officer_id) FROM officers), 0), true);
SELECT setval(pg_get_serial_sequence('crime_categories', 'category_id'), COALESCE((SELECT MAX(category_id) FROM crime_categories), 0), true);
SELECT setval(pg_get_serial_sequence('crime_types', 'crime_type_id'), COALESCE((SELECT MAX(crime_type_id) FROM crime_types), 0), true);
SELECT setval(pg_get_serial_sequence('persons', 'person_id'), COALESCE((SELECT MAX(person_id) FROM persons), 0), true);
SELECT setval(pg_get_serial_sequence('suspects', 'suspect_id'), COALESCE((SELECT MAX(suspect_id) FROM suspects), 0), true);
SELECT setval(pg_get_serial_sequence('victims', 'victim_id'), COALESCE((SELECT MAX(victim_id) FROM victims), 0), true);
SELECT setval(pg_get_serial_sequence('witnesses', 'witness_id'), COALESCE((SELECT MAX(witness_id) FROM witnesses), 0), true);
SELECT setval(pg_get_serial_sequence('cases', 'case_id'), COALESCE((SELECT MAX(case_id) FROM cases), 0), true);
SELECT setval(pg_get_serial_sequence('evidence', 'evidence_id'), COALESCE((SELECT MAX(evidence_id) FROM evidence), 0), true);
SELECT setval(pg_get_serial_sequence('arrests', 'arrest_id'), COALESCE((SELECT MAX(arrest_id) FROM arrests), 0), true);
SELECT setval(pg_get_serial_sequence('court_cases', 'court_case_id'), COALESCE((SELECT MAX(court_case_id) FROM court_cases), 0), true);
SELECT setval(pg_get_serial_sequence('case_notes', 'note_id'), COALESCE((SELECT MAX(note_id) FROM case_notes), 0), true);

-- ============================================================
-- Final Summary: Total Records Created
-- ============================================================
-- Countries: 2
-- States: 3
-- Cities: 4
-- Locations: 10
-- Departments: 6
-- Ranks: 8
-- Officers/Users: 31
-- Crime Categories: 8
-- Crime Types: 10
-- Persons: 33
-- Suspects: 11
-- Victims: 11
-- Witnesses: 11
-- Cases: 12
-- Case Officers Assignments: 42
-- Evidence Items: 14
-- Arrests: 6
-- Court Cases: 6
-- Case Notes: 16
-- ============================================================
