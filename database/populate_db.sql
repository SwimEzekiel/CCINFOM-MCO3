-- =====================================================================
-- Population script for G13_floodproj (Flood Control Project Monitoring)
-- Target DDL : improved_db.sql   (MySQL 8.0.16+, CHECK constraints enforced)
-- All names, references, amounts and findings are FICTIONAL sample data.
-- Reference date for the data: 2026-11-13 (no recorded event is later).
--
-- Insert order respects the foreign keys:
--   reference/lookup tables -> municipalities, provinces -> contractors
--   -> projects -> contracts -> progress -> inspections -> corrections
--   -> routine_insp -> verify_insp
-- =====================================================================

SET NAMES utf8mb4;
USE `G13_floodproj`;

START TRANSACTION;

-- ---------------------------------------------------------------------
-- 1. Lookup tables (short codes -> labels used in the scenario)
-- ---------------------------------------------------------------------
INSERT INTO ref_projstat (projstat_code, name, description) VALUES
('AP', 'Approved',  'Project is authorized in the register and implementation has not started. A contract may be awarded but not yet begun. No completion or acceptance facts apply.'),
('ON', 'Ongoing',   'At least one contract is under implementation. Contractor progress reports do not by themselves mean the project is complete or accepted.'),
('SU', 'Suspended', 'Project work is currently held. The register does not retain the suspension dates or reasons. No completion or acceptance facts apply.'),
('CO', 'Completed', 'Authorized completion recorded with an actual completion or acceptance date and acceptance reference. Relevant contracts and required corrections have been resolved; a contractor report of 100 percent is not enough.'),
('CA', 'Cancelled', 'The approved project will not proceed. No completion or acceptance facts apply.');

INSERT INTO ref_constat (constat_code, name, description) VALUES
('A', 'Awarded',    'Contract is awarded; planned start has not yet been reached or work has not been mobilized.'),
('O', 'Ongoing',    'Contract work is under implementation. Reported progress does not close the contract.'),
('S', 'Suspended',  'Contract work is currently held. State transitions and reasons are not retained.'),
('C', 'Completed',  'Verified contract completion: actual completion date recorded and required corrective actions resolved. This is separate from project acceptance.'),
('T', 'Terminated', 'Contract ended before completion. The actual completion date is not used as a termination date and earlier work records stay linked. Not the same as Completed.');

INSERT INTO ref_severity (severity_code, name, description) VALUES
('MIN', 'Minor',    'Deficiency with limited effect on the affected work; expected to be corrected in the normal course of implementation.'),
('MOD', 'Moderate', 'Deficiency needing timely correction and office re-inspection before the affected work is relied on.'),
('MAJ', 'Major',    'Deficiency affecting an essential part of the work; needs prompt corrective work and office verification. Operational label only, not a legal or engineering standard.');

INSERT INTO ref_state (state_code, name, description) VALUES
('OP', 'Open',         'Issued by the office after a routine inspection; no corrective work is recorded yet.'),
('IP', 'InProgress',   'Contractor has begun corrective work; completion has not been reported.'),
('RD', 'ReportedDone', 'Contractor reports the work as done (report date and response recorded). This is a contractor claim, not office confirmation or closure.'),
('CL', 'Closed',       'Office closure: the closure date equals a Satisfactory verification dated after the contractor completion report.');

INSERT INTO ref_weather (weather_code, name, description) VALUES
('C', 'Clear',     'No rain and good visibility on the inspection date.'),
('O', 'Overcast',  'Cloud cover without rain on the inspection date.'),
('L', 'LightRain', 'Light rain on the inspection date; observation mostly unaffected.'),
('H', 'HeavyRain', 'Heavy rain on the inspection date that may limit observation or access.');

INSERT INTO ref_verdict (verdict_code, name, description) VALUES
('SA', 'Satisfactory', 'Office verification found the corrective work acceptable. Only a Satisfactory verdict after the contractor report can support closure.'),
('FW', 'FurtherWork',  'Office verification found the correction incomplete or deficient; more work is needed. The action is not closed.'),
('NV', 'NotVerified',  'The visit could not establish whether the correction was done (for example limited access or insufficient evidence). The action is not closed.');

-- ---------------------------------------------------------------------
-- 2. Geography (one province per municipality is maintained by the data;
--    the DDL has no provcode in municipalities, so keep codes consistent)
-- ---------------------------------------------------------------------
INSERT INTO provinces (provcode, provname) VALUES
('BUL', 'Bulacan'),
('PAM', 'Pampanga'),
('NEC', 'Nueva Ecija'),
('TAR', 'Tarlac');

INSERT INTO municipalities (muncode, mun_name) VALUES
('BUL-BLK', 'Bulakan'),
('BUL-CAL', 'Calumpit'),
('BUL-HAG', 'Hagonoy'),
('BUL-MAL', 'Malolos City'),
('BUL-PAO', 'Paombong'),
('BUL-PUL', 'Pulilan'),
('PAM-APA', 'Apalit'),
('PAM-CAN', 'Candaba'),
('PAM-MAC', 'Macabebe'),
('PAM-MAS', 'Masantol'),
('PAM-SFE', 'San Fernando City'),
('NEC-CAB', 'Cabanatuan City'),
('NEC-GAP', 'Gapan City'),
('TAR-CAP', 'Capas'),
('TAR-TRL', 'Tarlac City');

-- ---------------------------------------------------------------------
-- 3. Contractors  (regref and phone are optional; CT-008 has no contract yet)
-- ---------------------------------------------------------------------
INSERT INTO contractors (cont_no, contname, regref, address, contact, phone, regdate, muncode) VALUES
('CT-001', 'Dalisay Builders & Construction Corp.',      'REG-2019-04417', 'Km 42 Mac Arthur Highway, Brgy. Longos',          'Engr. Ramon T. Villareal',  '0917 555 0142', '2019-03-12', 'BUL-MAL'),
('CT-002', 'Bayanihan Hydro Works Inc.',                 'REG-2018-02290', '18 Riverside Road, Brgy. Poblacion',              'Engr. Maricel D. Santos',   '044 555 0178',  '2018-07-20', 'BUL-CAL'),
('CT-003', 'Pampanga Riverworks Construction',           NULL,             'Purok 3, Brgy. Consuelo',                         'Mr. Efren G. Manalo',       NULL,            '2022-02-08', 'PAM-MAC'),
('CT-004', 'Gitnang Luzon Earthmovers Corp.',            'REG-2020-07751', '77 Jose Abad Santos Avenue, Brgy. San Agustin',   'Engr. Teresita L. Dizon',   '045 555 0133',  '2020-10-05', 'PAM-SFE'),
('CT-005', 'Sierra Madre Civil Engineering Services',    'REG-2017-01165', '5 Maharlika Highway, Brgy. Bitas',                'Engr. Rolando P. Bautista', '044 555 0119',  '2017-05-16', 'NEC-CAB'),
('CT-006', 'Tarlac Aggregates & Dredging Co.',           'REG-2021-09834', 'Lot 9 Industrial Road, Brgy. San Roque',          'Ms. Lourdes A. Pascual',    '045 555 0166',  '2021-11-29', 'TAR-TRL'),
('CT-007', 'Kalikasan Marine & Dredge Works',            NULL,             'Pier Road, Brgy. San Sebastian',                  'Engr. Benjamin C. Ocampo',  '0928 555 0107', '2023-06-14', 'BUL-HAG'),
('CT-008', 'Apalit Concrete & Drainage Builders',        'REG-2023-03312', '12 Katipunan Street, Brgy. Sulipan',              'Engr. Josefina R. Mendoza', NULL,            '2023-01-23', 'PAM-APA');

-- ---------------------------------------------------------------------
-- 4. Projects
--    compdate/accptref are filled ONLY for Completed projects.
--    Contract amounts per project stay below the project budget, but the
--    two figures are different facts (no payments are modelled).
-- ---------------------------------------------------------------------
INSERT INTO projects (proj_no, projname, worktype, location, scope, apprdate, budget, compdate, accptref, muncode, provcode, projstat) VALUES
('PRJ-2025-001', 'Calumpit Poblacion Drainage Improvement Phase 1', 'Drainage',  'Mac Arthur Highway service road, Brgy. Poblacion',
 'Construction of about 1,200 linear meters of reinforced concrete box drain with catch basins and road restoration',
 '2025-01-20',  48500000.00, '2026-06-30', 'ACC-2026-006', 'BUL-CAL', 'BUL', 'CO'),
('PRJ-2025-002', 'Hagonoy Riverbank Protection Sta. 0+000 to 0+850', 'Riverbank', 'Left bank of the Hagonoy River, Brgy. San Pedro',
 'Steel sheet pile cutoff and reinforced concrete cap beam for about 850 meters of riverbank',
 '2025-02-10', 126000000.00, NULL, NULL, 'BUL-HAG', 'BUL', 'ON'),
('PRJ-2025-003', 'Macabebe Left Bank Dike Rehabilitation', 'Dike',      'Left bank, Macabebe river reach, Brgy. San Gabriel',
 'Raising and slope protection of about 1.8 kilometers of earth dike with gravel crest road',
 '2025-03-05',  95750000.00, NULL, NULL, 'PAM-MAC', 'PAM', 'SU'),
('PRJ-2025-004', 'Pampanga River Channel Dredging Reach 2', 'Dredging',  'Pampanga River channel, Brgy. Paligui to Brgy. Mapaniqui',
 'Removal of siltation along about 3.2 kilometers of river channel with spoil disposal at a designated site',
 '2025-04-14',  72300000.00, NULL, NULL, 'PAM-CAN', 'PAM', 'CA'),
('PRJ-2025-005', 'Cabanatuan Sumacab Drainage Network', 'Drainage',     'Brgy. Sumacab main road and adjoining streets',
 'Interconnected reinforced concrete pipe drainage lines with 14 manholes and an outfall structure',
 '2025-06-02',  38200000.00, '2026-09-18', 'ACC-2026-011', 'NEC-CAB', 'NEC', 'CO'),
('PRJ-2026-001', 'Pulilan River Dike Strengthening Brgy. Tibag', 'Dike', 'Right bank of the Pulilan River near Brgy. Tibag',
 'Strengthening and raising of about 1.1 kilometers of dike with riprap slope protection',
 '2026-01-12',  64000000.00, NULL, NULL, 'BUL-PUL', 'BUL', 'ON'),
('PRJ-2026-002', 'Apalit Riverbank Protection Brgy. San Vicente', 'Riverbank', 'Right bank of the Pampanga River, Brgy. San Vicente',
 'Gabion and concrete block revetment for about 600 meters of eroding riverbank',
 '2026-02-23',  54800000.00, NULL, NULL, 'PAM-APA', 'PAM', 'AP'),
('PRJ-2026-003', 'Malolos Poblacion Drainage Rehabilitation', 'Drainage', 'Poblacion road network around the city center',
 'Replacement of undersized drainage lines, box culvert crossings and desilting of outfall channels',
 '2026-02-02',  88000000.00, NULL, NULL, 'BUL-MAL', 'BUL', 'ON'),
('PRJ-2026-004', 'Masantol River Mouth Dredging', 'Dredging',           'River mouth channel, Brgy. Sagrada',
 'Dredging of about 2.5 kilometers of river mouth channel with containment of dredged material',
 '2026-03-16',  81500000.00, NULL, NULL, 'PAM-MAS', 'PAM', 'ON'),
('PRJ-2026-005', 'Gapan Penaranda River Dike Extension', 'Dike',        'Left bank of the Penaranda River, Brgy. Bayanihan',
 'Extension of about 900 meters of earth dike with turfing',
 '2026-10-05',  42000000.00, NULL, NULL, 'NEC-GAP', 'NEC', 'AP');

-- ---------------------------------------------------------------------
-- 5. Contracts  (awarddt > project approval and > contractor registration;
--    awarddt < startdt < endplan; endact only for Completed contracts)
--    PRJ-2025-002 : two contracts progressing differently
--    PRJ-2026-003 : one Ongoing + one Awarded contract
--    PRJ-2026-005 : no contract yet
-- ---------------------------------------------------------------------
INSERT INTO contracts (con_no, proj_no, cont_no, awarddt, startdt, endplan, amount, endact, siteeng, constat) VALUES
('CON-2025-001',  'PRJ-2025-001', 'CT-002', '2025-03-03', '2025-03-17', '2026-05-29',  46900000.00, '2026-06-26', 'Engr. Alberto M. Cruz',       'C'),
('CON-2025-002A', 'PRJ-2025-002', 'CT-002', '2025-04-07', '2025-04-21', '2026-04-30',  61200000.00, '2026-05-12', 'Engr. Jaime S. Navarro',      'C'),
('CON-2025-002B', 'PRJ-2025-002', 'CT-001', '2025-06-16', '2025-07-07', '2026-12-18',  58400000.00, NULL,         'Engr. Katrina V. Lim',        'O'),
('CON-2025-003',  'PRJ-2025-003', 'CT-003', '2025-05-12', '2025-06-02', '2026-08-31',  91400000.00, NULL,         'Engr. Dennis B. Aquino',      'S'),
('CON-2025-004',  'PRJ-2025-004', 'CT-006', '2025-06-23', '2025-07-14', '2026-06-30',  69800000.00, NULL,         'Engr. Nestor F. Galang',      'T'),
('CON-2025-005',  'PRJ-2025-005', 'CT-005', '2025-07-28', '2025-08-11', '2026-08-28',  36500000.00, '2026-09-14', 'Engr. Perla J. Soriano',      'C'),
('CON-2026-001',  'PRJ-2026-001', 'CT-004', '2026-03-09', '2026-03-30', '2027-01-29',  61300000.00, NULL,         'Engr. Mario L. Tolentino',    'O'),
('CON-2026-002',  'PRJ-2026-002', 'CT-001', '2026-10-26', '2026-12-01', '2027-10-29',  52900000.00, NULL,         'Engr. Katrina V. Lim',        'A'),
('CON-2026-003A', 'PRJ-2026-003', 'CT-005', '2026-03-30', '2026-04-27', '2026-12-11',  47300000.00, NULL,         'Engr. Victor R. Dela Pena',   'O'),
('CON-2026-003B', 'PRJ-2026-003', 'CT-004', '2026-10-19', '2026-12-07', '2027-06-30',  38200000.00, NULL,         'Engr. Mario L. Tolentino',    'A'),
('CON-2026-004',  'PRJ-2026-004', 'CT-007', '2026-05-25', '2026-06-15', '2027-02-26',  77600000.00, NULL,         'Engr. Rex A. Villanueva',     'O');

-- ---------------------------------------------------------------------
-- 6. Contractor progress submissions
--    planpct / actpct are CUMULATIVE percentages (never add them up).
--    actpct is the contractor's claim, not an office finding.
--    Intervals per contract are chronological and non-overlapping.
-- ---------------------------------------------------------------------
INSERT INTO progress (con_no, rpt_no, periodfr, periodto, submitdt, planpct, actpct, remarks) VALUES
-- CON-2025-001 (completed)
('CON-2025-001',  'RPT-01', '2025-03-17', '2025-06-30', '2025-07-04',  20.00,  18.00, 'Mobilization and excavation of first 300 m completed; southwest monsoon rains slowed June work.'),
('CON-2025-001',  'RPT-02', '2025-07-01', '2025-09-30', '2025-10-03',  42.00,  37.00, 'Box drain segments poured up to Sta. 0+700; several work days lost to heavy rain.'),
('CON-2025-001',  'RPT-03', '2025-10-01', '2025-12-31', '2026-01-05',  65.00,  63.00, 'Catch basin installation under way.'),
('CON-2025-001',  'RPT-04', '2026-01-01', '2026-03-31', '2026-04-02',  87.00,  86.00, 'Backfilling and road restoration started.'),
('CON-2025-001',  'RPT-05', '2026-04-01', '2026-06-26', '2026-06-29', 100.00, 100.00, 'Contractor reports all items of work accomplished; request for final inspection submitted.'),
-- CON-2025-002A (completed; sheet pile portion)
('CON-2025-002A', 'RPT-01', '2025-04-21', '2025-06-30', '2025-07-03',  15.00,  12.00, 'Sheet pile delivery and trial driving.'),
('CON-2025-002A', 'RPT-02', '2025-07-01', '2025-09-30', '2025-10-02',  38.00,  34.00, 'Driving in progress; high river stage interrupted work in August.'),
('CON-2025-002A', 'RPT-03', '2025-10-01', '2025-12-31', '2026-01-06',  64.00,  60.00, 'Cap beam reinforcement started.'),
('CON-2025-002A', 'RPT-04', '2026-01-01', '2026-03-31', '2026-04-03',  90.00,  85.00, NULL),
('CON-2025-002A', 'RPT-05', '2026-04-01', '2026-05-12', '2026-05-14', 100.00, 100.00, 'All sheet pile and cap beam works reported accomplished.'),
-- CON-2025-002B (ongoing; contractor already reports 100 but contract is not completed)
('CON-2025-002B', 'RPT-01', '2025-07-07', '2025-09-30', '2025-10-03',  10.00,   6.00, 'Mobilization and staging area setup.'),
('CON-2025-002B', 'RPT-02', '2025-10-01', '2025-12-31', '2026-01-07',  25.00,  20.00, 'Footing excavation and reinforcement.'),
('CON-2025-002B', 'RPT-03', '2026-01-01', '2026-03-31', '2026-04-06',  45.00,  44.00, NULL),
('CON-2025-002B', 'RPT-04', '2026-04-01', '2026-06-30', '2026-07-06',  65.00,  70.00, 'Ahead of plan after additional crew deployed.'),
('CON-2025-002B', 'RPT-05', '2026-07-01', '2026-09-30', '2026-10-05',  85.00,  96.00, 'Cap beam concreting nearly complete.'),
('CON-2025-002B', 'RPT-06', '2026-10-01', '2026-10-31', '2026-11-04',  92.00, 100.00, 'Contractor reports all works accomplished; requests office verification.'),
-- CON-2025-003 (suspended; no report after April 2026)
('CON-2025-003',  'RPT-01', '2025-06-02', '2025-08-31', '2025-09-04',  18.00,  15.00, 'Clearing and first embankment lifts placed.'),
('CON-2025-003',  'RPT-02', '2025-09-01', '2025-11-30', '2025-12-03',  40.00,  31.00, 'Delay due to borrow-pit access dispute and rainy season.'),
('CON-2025-003',  'RPT-03', '2025-12-01', '2026-02-28', '2026-03-04',  62.00,  38.00, 'Works slowed by delayed materials delivery.'),
('CON-2025-003',  'RPT-04', '2026-03-01', '2026-04-30', '2026-05-05',  76.00,  38.00, 'No physical accomplishment this period; work stoppage at Sta. 1+100 due to right-of-way issue.'),
-- CON-2025-004 (terminated; earlier reports remain on record)
('CON-2025-004',  'RPT-01', '2025-07-14', '2025-09-30', '2025-10-03',  12.00,   9.00, 'Dredger deployed; survey markers installed.'),
('CON-2025-004',  'RPT-02', '2025-10-01', '2025-12-31', '2026-01-05',  30.00,  14.00, 'Equipment breakdown reported in November.'),
('CON-2025-004',  'RPT-03', '2026-01-01', '2026-03-31', '2026-04-02',  52.00,  19.00, 'Dredging resumed at reduced rate.'),
-- CON-2025-005 (completed)
('CON-2025-005',  'RPT-01', '2025-08-11', '2025-10-31', '2025-11-05',  25.00,  22.00, 'Trench excavation and pipe bedding under way.'),
('CON-2025-005',  'RPT-02', '2025-11-01', '2025-12-31', '2026-01-06',  45.00,  47.00, NULL),
('CON-2025-005',  'RPT-03', '2026-01-01', '2026-03-31', '2026-04-03',  70.00,  68.00, 'Manhole construction ongoing.'),
('CON-2025-005',  'RPT-04', '2026-04-01', '2026-06-30', '2026-07-03',  90.00,  85.00, 'Outfall structure delayed by delivery of precast units.'),
('CON-2025-005',  'RPT-05', '2026-07-01', '2026-08-31', '2026-09-03', 100.00,  96.00, 'Road reinstatement and punch-list items remaining.'),
('CON-2025-005',  'RPT-06', '2026-09-01', '2026-09-14', '2026-09-15', 100.00, 100.00, 'Contractor reports all items of work completed.'),
-- CON-2026-001 (ongoing; first report is a true 0)
('CON-2026-001',  'RPT-01', '2026-03-30', '2026-04-30', '2026-05-05',   5.00,   0.00, 'Mobilization, survey and staking only; no accomplishment yet.'),
('CON-2026-001',  'RPT-02', '2026-05-01', '2026-06-30', '2026-07-03',  22.00,  15.00, 'Toe trench excavation started.'),
('CON-2026-001',  'RPT-03', '2026-07-01', '2026-08-31', '2026-09-03',  42.00,  33.00, 'Rains interrupted embankment placing.'),
('CON-2026-001',  'RPT-04', '2026-09-01', '2026-10-31', '2026-11-05',  62.00,  52.00, NULL),
-- CON-2026-003A (ongoing)
('CON-2026-003A', 'RPT-01', '2026-04-27', '2026-06-30', '2026-07-03',  20.00,  24.00, 'Pipe laying started along main road.'),
('CON-2026-003A', 'RPT-02', '2026-07-01', '2026-08-31', '2026-09-04',  48.00,  51.00, NULL),
('CON-2026-003A', 'RPT-03', '2026-09-01', '2026-10-31', '2026-11-04',  78.00,  72.00, 'Box culvert crossing at Sta. 0+400 delayed by utility relocation.'),
-- CON-2026-004 (ongoing)
('CON-2026-004',  'RPT-01', '2026-06-15', '2026-07-31', '2026-08-05',  12.00,  10.00, 'Pontoon and discharge pipeline assembly.'),
('CON-2026-004',  'RPT-02', '2026-08-01', '2026-09-30', '2026-10-05',  35.00,  33.00, NULL),
('CON-2026-004',  'RPT-03', '2026-10-01', '2026-10-31', '2026-11-05',  47.00,  44.00, NULL);

-- ---------------------------------------------------------------------
-- 7. Inspections (common record). The matching subtype row is inserted in
--    routine_insp (Routine) or verify_insp (Verification) further below.
--    verpct is the OFFICE-observed percentage; NULL = not assessed,
--    0.00 = observed zero.
-- ---------------------------------------------------------------------
INSERT INTO inspections (insp_no, con_no, inspdate, insptype, insp_by, findings, verpct) VALUES
-- CON-2025-001
('INSP-001', 'CON-2025-001',  '2025-06-10', 'Routine',      'Engr. Liza M. Francisco', 'Reinforcing bar spacing at Sta. 0+240 to 0+300 differs from plans; ponding observed beside open trench.', 14.00),
('INSP-002', 'CON-2025-001',  '2025-07-22', 'Verification', 'Engr. Oscar T. Reyes',    'Rebar at Sta. 0+240 to 0+300 re-tied to plan spacing; photos and tie records match field condition.', NULL),
('INSP-003', 'CON-2025-001',  '2025-11-18', 'Routine',      'Engr. Liza M. Francisco', 'Catch basin covers misaligned at three locations; backfill compaction records incomplete.', 52.00),
('INSP-004', 'CON-2025-001',  '2025-12-19', 'Verification', 'Engr. Oscar T. Reyes',    'Two catch basin covers realigned; one still misaligned and compaction records still incomplete.', NULL),
('INSP-005', 'CON-2025-001',  '2026-01-16', 'Verification', 'Engr. Oscar T. Reyes',    'All catch basin covers aligned; compaction records submitted and reviewed.', NULL),
('INSP-006', 'CON-2025-001',  '2026-06-22', 'Routine',      'Engr. Liza M. Francisco', 'Final walk-through: drain alignment, catch basins and road restoration observed complete; no new deficiencies noted.', 100.00),
-- CON-2025-002A
('INSP-007', 'CON-2025-002A', '2025-08-14', 'Routine',      'Engr. Gregorio D. Mallari', 'Sheet pile verticality deviation observed at Sta. 0+200 to 0+280; high river stage limited access to the pile line.', 26.00),
('INSP-008', 'CON-2025-002A', '2025-10-09', 'Verification', 'Engr. Gregorio D. Mallari', 'Contractor reports re-driving done; piles could not be checked because of high water and missing survey record.', NULL),
('INSP-009', 'CON-2025-002A', '2025-10-28', 'Verification', 'Engr. Gregorio D. Mallari', 'Re-driven piles within tolerance per field check and as-driven survey record.', 36.00),
('INSP-010', 'CON-2025-002A', '2026-01-20', 'Routine',      'Engr. Cynthia B. Roxas',    'Minor honeycombing observed at two pile caps; formwork otherwise acceptable.', 62.00),
('INSP-011', 'CON-2025-002A', '2026-02-25', 'Verification', 'Engr. Cynthia B. Roxas',    'Honeycombed areas at two pile caps repaired and cured.', 74.00),
('INSP-012', 'CON-2025-002A', '2026-05-08', 'Routine',      'Engr. Cynthia B. Roxas',    'Revetment observed substantially complete; only minor punch-list items; no new correction required.', 98.00),
-- CON-2025-002B
('INSP-013', 'CON-2025-002B', '2025-09-17', 'Routine',      'Engr. Oscar T. Reyes',      'Mobilization and staging area observed; temporary drainage of work area functioning.', 5.00),
('INSP-014', 'CON-2025-002B', '2026-02-05', 'Routine',      'Engr. Oscar T. Reyes',      'Cover blocks missing at several footing reinforcement locations.', 28.00),
('INSP-015', 'CON-2025-002B', '2026-03-10', 'Verification', 'Engr. Oscar T. Reyes',      'Cover blocks installed at all footing locations inspected.', NULL),
('INSP-016', 'CON-2025-002B', '2026-07-14', 'Routine',      'Engr. Cynthia B. Roxas',    'Cracking at construction joint near Sta. 0+500; curing records not available on site.', 74.00),
('INSP-017', 'CON-2025-002B', '2026-09-02', 'Verification', 'Engr. Cynthia B. Roxas',    'Crack sealing incomplete and curing records still missing.', NULL),
('INSP-018', 'CON-2025-002B', '2026-10-14', 'Routine',      'Engr. Oscar T. Reyes',      'Spalling at two coping stones; drainage outlet screens not yet installed. Remaining cap beam finishing under way.', 94.00),
-- CON-2025-003
('INSP-019', 'CON-2025-003',  '2025-08-06', 'Routine',      'Engr. Gregorio D. Mallari', 'Embankment lift thickness inconsistent with approved method; compaction test results not available on site.', 14.00),
('INSP-020', 'CON-2025-003',  '2026-02-18', 'Routine',      'Engr. Gregorio D. Mallari', 'Stockpiled slope protection materials uncovered and partly washed out; access blocked at Sta. 1+100.', 36.00),
-- CON-2025-004
('INSP-021', 'CON-2025-004',  '2025-09-04', 'Routine',      'Engr. Liza M. Francisco',   'Dredger deployed and survey markers present; no deficiencies noted at this stage.', 8.00),
('INSP-022', 'CON-2025-004',  '2026-03-24', 'Routine',      'Engr. Liza M. Francisco',   'Dredging area not accessible to inspector; dredged spoil observed deposited outside the designated disposal site.', 17.00),
-- CON-2025-005
('INSP-023', 'CON-2025-005',  '2025-10-08', 'Routine',      'Engr. Cynthia B. Roxas',    'Pipe bedding and trench shoring follow plans; no deficiencies noted.', 20.00),
('INSP-024', 'CON-2025-005',  '2026-02-10', 'Routine',      'Engr. Cynthia B. Roxas',    'Benching incomplete at Manholes 7 and 9; joints at Sta. 0+420 not fully grouted.', 58.00),
('INSP-025', 'CON-2025-005',  '2026-03-11', 'Verification', 'Engr. Cynthia B. Roxas',    'Benching completed at Manholes 7 and 9; joints at Sta. 0+420 fully grouted.', 66.00),
('INSP-026', 'CON-2025-005',  '2026-08-12', 'Routine',      'Engr. Oscar T. Reyes',      'Road reinstatement over trench along the main road showing settlement.', 91.00),
('INSP-027', 'CON-2025-005',  '2026-09-09', 'Verification', 'Engr. Oscar T. Reyes',      'Settled sections removed and reinstated; surface level and compaction acceptable.', 97.00),
-- CON-2026-001
('INSP-028', 'CON-2026-001',  '2026-04-22', 'Routine',      'Engr. Gregorio D. Mallari', 'Equipment mobilized and stakes set; no earthworks begun at the time of visit.', 0.00),
('INSP-029', 'CON-2026-001',  '2026-08-20', 'Routine',      'Engr. Gregorio D. Mallari', 'Visit limited to crest road because of flooding; seepage noted at Sta. 0+380. Percentage not assessed.', NULL),
('INSP-030', 'CON-2026-001',  '2026-10-08', 'Verification', 'Engr. Gregorio D. Mallari', 'Seepage area under water at time of visit; condition of reported correction could not be confirmed.', NULL),
-- CON-2026-003A
('INSP-031', 'CON-2026-003A', '2026-06-17', 'Routine',      'Engr. Liza M. Francisco',   'Pipe laying progressing; trench dewatering working; traffic management signage inadequate.', 20.00),
('INSP-032', 'CON-2026-003A', '2026-07-15', 'Verification', 'Engr. Liza M. Francisco',   'Signage, barriers and flagger posts installed as required.', NULL),
('INSP-033', 'CON-2026-003A', '2026-10-21', 'Routine',      'Engr. Liza M. Francisco',   'Manholes at Sta. 0+310 and 0+355 set below design invert elevation.', 70.00),
-- CON-2026-004
('INSP-034', 'CON-2026-004',  '2026-07-09', 'Routine',      'Engr. Cynthia B. Roxas',    'Pontoon and discharge pipeline in place; containment area under construction; no deficiencies noted.', 7.00),
('INSP-035', 'CON-2026-004',  '2026-10-27', 'Routine',      'Engr. Cynthia B. Roxas',    'Discharge pipeline joints leaking at three locations near the containment area.', 43.00);

-- ---------------------------------------------------------------------
-- 8. Corrective actions
--    Each action is RAISED by one routine inspection: routine_insp.act_no
--    points to it (the "origin INSP-xxx" comment on each row repeats that
--    link). Verification visits later REFERENCE an existing action through
--    verify_insp.act_no.
--    Rules followed here:
--      * Open / InProgress  : no done_dt, no close_dt
--      * ReportedDone       : done_dt + response, no close_dt
--      * Closed             : done_dt + response + close_dt, where close_dt
--                             = date of a Satisfactory verification that is
--                             later than done_dt
--    Deadlines that have passed do NOT change the stored state.
-- ---------------------------------------------------------------------
INSERT INTO corrections (act_no, issue, due_date, done_dt, close_dt, response, severity, actstat) VALUES
-- origin INSP-001 (CON-2025-001)
('ACT-001', 'Reinforcing bar spacing at Sta. 0+240 to 0+300 of the box drain walls differs from approved plans.',
 '2025-07-10', '2025-07-15', '2025-07-22', 'Rebar re-tied to plan spacing; photos and tie records submitted.', 'MOD', 'CL'),
-- origin INSP-003 (CON-2025-001)
('ACT-002', 'Catch basin covers misaligned at three locations and backfill compaction records incomplete.',
 '2025-12-18', '2026-01-09', '2026-01-16', 'Remaining catch basin realigned; compaction records submitted.', 'MIN', 'CL'),
-- origin INSP-007 (CON-2025-002A)
('ACT-003', 'Sheet piles at Sta. 0+200 to 0+280 are outside vertical tolerance; re-driving or realignment required.',
 '2025-09-15', '2025-10-02', '2025-10-28', 'Affected piles re-driven; as-driven survey record submitted.', 'MAJ', 'CL'),
-- origin INSP-010 (CON-2025-002A)
('ACT-004', 'Honeycombing at two pile caps requires repair and curing.',
 '2026-02-20', '2026-02-12', '2026-02-25', 'Honeycombed areas chipped, repaired with non-shrink grout and cured for seven days.', 'MIN', 'CL'),
-- origin INSP-014 (CON-2025-002B)
('ACT-005', 'Cover blocks missing at several footing reinforcement locations.',
 '2026-03-05', '2026-02-27', '2026-03-10', 'Cover blocks installed at all footings before concreting.', 'MOD', 'CL'),
-- origin INSP-016 (CON-2025-002B): reported done again after a FurtherWork visit; awaiting re-verification
('ACT-006', 'Cracking at construction joint near Sta. 0+500 and no curing records available.',
 '2026-08-14', '2026-09-28', NULL, 'Cracks routed and sealed; curing logs submitted to the office.', 'MOD', 'RD'),
-- origin INSP-018 (CON-2025-002B): deadline has passed, state remains Open
('ACT-007', 'Spalling at two coping stones and missing drainage outlet screens.',
 '2026-11-05', NULL, NULL, NULL, 'MOD', 'OP'),
-- origin INSP-019 (CON-2025-003)
('ACT-008', 'Embankment lift thickness inconsistent with the approved method and compaction test results unavailable.',
 '2025-09-05', NULL, NULL, NULL, 'MAJ', 'IP'),
-- origin INSP-020 (CON-2025-003)
('ACT-009', 'Stockpiled slope protection materials uncovered and partly washed out.',
 '2026-03-20', NULL, NULL, NULL, 'MIN', 'OP'),
-- origin INSP-022 (CON-2025-004): contract later terminated; action never resolved
('ACT-010', 'Dredged spoil deposited outside the designated disposal site.',
 '2026-04-24', NULL, NULL, NULL, 'MAJ', 'OP'),
-- origin INSP-024 (CON-2025-005)
('ACT-011', 'Benching incomplete at Manholes 7 and 9 and joints at Sta. 0+420 not fully grouted.',
 '2026-03-10', '2026-03-04', '2026-03-11', 'Benching completed and joints grouted; photos submitted.', 'MIN', 'CL'),
-- origin INSP-026 (CON-2025-005)
('ACT-012', 'Settlement of road reinstatement over trench along the main road.',
 '2026-09-02', '2026-08-31', '2026-09-09', 'Settled sections removed, recompacted and resurfaced.', 'MOD', 'CL'),
-- origin INSP-029 (CON-2026-001): reported done, office could not verify
('ACT-013', 'Seepage at Sta. 0+380 on the dike section.',
 '2026-09-20', '2026-10-02', NULL, 'Seepage point sealed with clay blanket and drainage trench.', 'MOD', 'RD'),
-- origin INSP-031 (CON-2026-003A)
('ACT-014', 'Traffic management signage and barriers inadequate along the trench.',
 '2026-07-17', '2026-07-08', '2026-07-15', 'Signage, barriers and flaggers deployed; photos submitted.', 'MIN', 'CL'),
-- origin INSP-033 (CON-2026-003A)
('ACT-015', 'Manholes at Sta. 0+310 and 0+355 set below design invert elevation.',
 '2026-11-20', NULL, NULL, NULL, 'MAJ', 'IP'),
-- origin INSP-035 (CON-2026-004)
('ACT-016', 'Discharge pipeline joints leaking at three locations near the containment area.',
 '2026-11-27', NULL, NULL, NULL, 'MIN', 'OP');

-- ---------------------------------------------------------------------
-- 9. Routine inspection subtype (weather + access + the action it raised)
--    act_no is the correction RAISED by that routine visit. It is NULL for
--    routine visits that raised nothing (INSP-006, 012, 013, 021, 023, 028,
--    034), so routine_insp.act_no must be NULLable in the DDL.
-- ---------------------------------------------------------------------
INSERT INTO routine_insp (insp_no, weather, access, act_no) VALUES
('INSP-001', 'O', 'Open',        'ACT-001'),
('INSP-003', 'C', 'Open',        'ACT-002'),
('INSP-006', 'C', 'Open',        NULL),
('INSP-007', 'H', 'Restricted',  'ACT-003'),
('INSP-010', 'C', 'Open',        'ACT-004'),
('INSP-012', 'O', 'Open',        NULL),
('INSP-013', 'C', 'Open',        NULL),
('INSP-014', 'C', 'Open',        'ACT-005'),
('INSP-016', 'L', 'Open',        'ACT-006'),
('INSP-018', 'O', 'Restricted',  'ACT-007'),
('INSP-019', 'C', 'Open',        'ACT-008'),
('INSP-020', 'C', 'Restricted',  'ACT-009'),
('INSP-021', 'C', 'Open',        NULL),
('INSP-022', 'O', 'Unavailable', 'ACT-010'),
('INSP-023', 'C', 'Open',        NULL),
('INSP-024', 'O', 'Open',        'ACT-011'),
('INSP-026', 'L', 'Open',        'ACT-012'),
('INSP-028', 'C', 'Open',        NULL),
('INSP-029', 'H', 'Restricted',  'ACT-013'),
('INSP-031', 'O', 'Open',        'ACT-014'),
('INSP-033', 'C', 'Open',        'ACT-015'),
('INSP-034', 'L', 'Restricted',  NULL),
('INSP-035', 'O', 'Open',        'ACT-016');

-- ---------------------------------------------------------------------
-- 10. Verification inspection subtype (action + evidence + verdict)
--     Each verification REFERENCES a previously raised action. It is on the
--     same contract as the action's originating routine inspection and is
--     dated on or after that origin.
--     ACT-002 : FurtherWork, then Satisfactory
--     ACT-003 : NotVerified, then Satisfactory
--     ACT-006 : FurtherWork only (re-reported done, not yet re-verified)
--     ACT-013 : NotVerified only
-- ---------------------------------------------------------------------
INSERT INTO verify_insp (insp_no, act_no, evidref, verdict) VALUES
('INSP-002', 'ACT-001', 'EV-2025-0722-A', 'SA'),
('INSP-004', 'ACT-002', 'EV-2025-1219-B', 'FW'),
('INSP-005', 'ACT-002', 'EV-2026-0116-A', 'SA'),
('INSP-008', 'ACT-003', 'EV-2025-1009-A', 'NV'),
('INSP-009', 'ACT-003', 'EV-2025-1028-C', 'SA'),
('INSP-011', 'ACT-004', 'EV-2026-0225-A', 'SA'),
('INSP-015', 'ACT-005', 'EV-2026-0310-A', 'SA'),
('INSP-017', 'ACT-006', 'EV-2026-0902-A', 'FW'),
('INSP-025', 'ACT-011', 'EV-2026-0311-B', 'SA'),
('INSP-027', 'ACT-012', 'EV-2026-0909-A', 'SA'),
('INSP-030', 'ACT-013', 'EV-2026-1008-A', 'NV'),
('INSP-032', 'ACT-014', 'EV-2026-0715-A', 'SA');

COMMIT;


-- =====================================================================
-- POST-LOAD CHECKS
-- The DDL does not enforce the rules below, so run these after loading.
-- Every query should return ZERO rows.
-- =====================================================================

-- (a) Contracts awarded before project approval or contractor registration
SELECT c.con_no
FROM contracts c
JOIN projects p    ON p.proj_no = c.proj_no
JOIN contractors k ON k.cont_no = c.cont_no
WHERE c.awarddt <= p.apprdate OR c.awarddt <= k.regdate;

-- (b) Overlapping progress intervals within one contract
SELECT a.con_no, a.rpt_no, b.rpt_no AS overlaps_with
FROM progress a
JOIN progress b
  ON a.con_no = b.con_no AND a.rpt_no < b.rpt_no
 AND a.periodfr <= b.periodto AND b.periodfr <= a.periodto;

-- (c) Completed-acceptance facts present on a non-Completed project, or missing on a Completed one
SELECT proj_no, projstat
FROM projects
WHERE (projstat = 'CO' AND (compdate IS NULL OR accptref IS NULL))
   OR (projstat <> 'CO' AND (compdate IS NOT NULL OR accptref IS NOT NULL));

-- (d) Contract completion date present on a non-Completed contract, or missing on a Completed one
SELECT con_no, constat
FROM contracts
WHERE (constat = 'C' AND endact IS NULL)
   OR (constat <> 'C' AND endact IS NOT NULL);

-- (e) Inspection subtype rows that do not match the inspection kind (or are missing)
SELECT i.insp_no, i.insptype
FROM inspections i
LEFT JOIN routine_insp r ON r.insp_no = i.insp_no
LEFT JOIN verify_insp  v ON v.insp_no = i.insp_no
WHERE (i.insptype = 'Routine'      AND (r.insp_no IS NULL OR v.insp_no IS NOT NULL))
   OR (i.insptype = 'Verification' AND (v.insp_no IS NULL OR r.insp_no IS NOT NULL));

-- (f) Action state vs dates (done_dt/response for ReportedDone and Closed; close_dt only for Closed)
SELECT act_no, actstat
FROM corrections
WHERE (actstat IN ('RD','CL') AND (done_dt IS NULL OR response IS NULL))
   OR (actstat = 'CL' AND close_dt IS NULL)
   OR (actstat <> 'CL' AND close_dt IS NOT NULL)
   OR (actstat IN ('OP','IP') AND done_dt IS NOT NULL);

-- (g) Closed actions without a Satisfactory verification dated on close_dt and after done_dt
SELECT c.act_no
FROM corrections c
WHERE c.actstat = 'CL'
  AND NOT EXISTS (
        SELECT 1
        FROM verify_insp v
        JOIN inspections i ON i.insp_no = v.insp_no
        WHERE v.act_no = c.act_no
          AND v.verdict = 'SA'
          AND i.inspdate = c.close_dt
          AND i.inspdate > c.done_dt);

-- (h) Contract amounts for a project exceeding its register budget (a sanity check only;
--     the two figures are different facts)
SELECT p.proj_no, p.budget, SUM(c.amount) AS total_awarded
FROM projects p
JOIN contracts c ON c.proj_no = p.proj_no
GROUP BY p.proj_no, p.budget
HAVING SUM(c.amount) > p.budget;


-- =====================================================================
-- OPTIONAL (commented out): record the originating routine inspection.
-- The scenario says each action must come from a routine visit, but the
-- DDL has no column for it. If you add one, this loads the origins used
-- in the comments above.
-- =====================================================================
-- ALTER TABLE `G13_floodproj`.`corrections`
--   ADD COLUMN `insp_no` VARCHAR(24) NULL,
--   ADD CONSTRAINT `fk_corrections_inspections1`
--     FOREIGN KEY (`insp_no`) REFERENCES `G13_floodproj`.`inspections` (`insp_no`);
--
-- UPDATE corrections c
-- JOIN (SELECT 'ACT-001' AS a, 'INSP-001' AS i UNION ALL SELECT 'ACT-002','INSP-003'
--       UNION ALL SELECT 'ACT-003','INSP-007' UNION ALL SELECT 'ACT-004','INSP-010'
--       UNION ALL SELECT 'ACT-005','INSP-014' UNION ALL SELECT 'ACT-006','INSP-016'
--       UNION ALL SELECT 'ACT-007','INSP-018' UNION ALL SELECT 'ACT-008','INSP-019'
--       UNION ALL SELECT 'ACT-009','INSP-020' UNION ALL SELECT 'ACT-010','INSP-022'
--       UNION ALL SELECT 'ACT-011','INSP-024' UNION ALL SELECT 'ACT-012','INSP-026'
--       UNION ALL SELECT 'ACT-013','INSP-029' UNION ALL SELECT 'ACT-014','INSP-031'
--       UNION ALL SELECT 'ACT-015','INSP-033' UNION ALL SELECT 'ACT-016','INSP-035') m
--   ON m.a = c.act_no
-- SET c.insp_no = m.i;
