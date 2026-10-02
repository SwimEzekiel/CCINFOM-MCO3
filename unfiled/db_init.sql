-- ======================================================
-- This file initializes the database and can be used for 
-- rolling back due to any unforseen circumstances.
-- 
-- It is based on previous samples in our lectures.
-- ======================================================

-- ******************************************************
--  CREATION OF DATABASE AND TABLES
-- ******************************************************

DROP DATABASE IF EXISTS flood_control_reporting;
CREATE DATABASE flood_control_reporting CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE flood_control_reporting;

SET FOREIGN_KEY_CHECKS = 1;
SET autocommit = 0;

-- ======================================================
--  1. Location 
-- ======================================================

CREATE TABLE Location (
    LocationID   INT           NOT NULL  AUTO_INCREMENT,
    Municipality VARCHAR(128)  NOT NULL,
    Province     VARCHAR(128)  NOT NULL,
    Region       ENUM('Region I',
                      'Region II',
                      'Region III',
                      'Region IV-A',
                      'Region IV-B',
                      'Region V',
                      'Region VI',
                      'Region VII',
                      'Region VIII',
                      'Region IX',
                      'Region X',
                      'Region XI',
                      'Region XII',
                      'Region XIII',
                      'NCR',
                      'CAR')   NOT NULL,
    Area         DECIMAL(10,2) NOT NULL,
    Population   INT           NOT NULL,
    CONSTRAINT   pk_locID      PRIMARY KEY (LocationID),
    CONSTRAINT   valid_area    CHECK (area > 0),
    CONSTRAINT   valid_pop     CHECK (population >= 0),
    CONSTRAINT   uniq_mun      UNIQUE(Municipality)
) ENGINE = InnoDB;

-- ======================================================
--  2. Contractor 
-- ======================================================

CREATE TABLE Contractor (
    ContractorID    INT             NOT NULL AUTO_INCREMENT,
    ContName        VARCHAR(128)    NOT NULL,
    Ownership       ENUM('Government', 
                         'Private', 
                         'PPP',
                         'Non-profit', 
                         'Co-op', 
                         'Joint Venture', 
                         'Indigenous')
                                    NOT NULL,
    Classification  ENUM('General', 
                         'Specialty')
                                    NOT NULL,
    CONSTRAINT      pk_conID    PRIMARY KEY (ContractorID),
    CONSTRAINT      uniq_name   UNIQUE(ContName)
) ENGINE = InnoDB;

-- ======================================================
--  3. Project
-- ======================================================

CREATE TABLE Project (
    ProjectID       INT                 NOT NULL AUTO_INCREMENT,
    ContractorID    INT                 NOT NULL,
    LocationID      INT                 NOT NULL,
    ProjName        VARCHAR(512)        NOT NULL,
    Budget          INT UNSIGNED        NOT NULL,
    YearStart       INT UNSIGNED        NOT NULL,
    Status          ENUM('Not started',
                         'Ongoing',
                         'Completed',
                         'Ghost',
                         'N/A')         NOT NULL,
    Source          ENUM('Website',
                         'Other')       NOT NULL DEFAULT 'Website',
    CONSTRAINT      pk_projID           PRIMARY KEY (ProjectID),
    CONSTRAINT      fk_contID           FOREIGN KEY (ContractorID) REFERENCES Contractor(ContractorID),
    CONSTRAINT      fk_locID            FOREIGN KEY (LocationID)   REFERENCES Location(LocationID)
    ##CONSTRAINT      uniq_name           UNIQUE(ProjName) -- not sure if shud be implemented
) ENGINE = InnoDB;

-- ======================================================
--  4. User
-- ======================================================

CREATE TABLE User (
    UserID              INT          NOT NULL AUTO_INCREMENT,
    Username            VARCHAR(128) NOT NULL,
    PasswordHash        VARCHAR(128) NOT NULL,
    Reports             INT          NOT NULL DEFAULT 0,
    ParticipationScore  INT          DEFAULT NULL,
    CONSTRAINT          pk_userID    PRIMARY KEY (UserID),
    CONSTRAINT          uniq_name    UNIQUE(Username)
) ENGINE = InnoDB;

-- ======================================================
--  5. Report
-- ======================================================

CREATE TABLE Report (
    ReportID        INT                 NOT NULL AUTO_INCREMENT,
    ProjectID       INT                 NOT NULL,
    UserID          INT                 NOT NULL,
    Status          ENUM('Not started',
                         'Ongoing',
                         'Completed',
                         'Ghost',
                         'N/A')         NOT NULL DEFAULT 'N/A',
    Description     VARCHAR(512)        NOT NULL DEFAULT 'N/A',
    Longitude       DOUBLE              NOT NULL,
    Latitude        DOUBLE              NOT NULL,
    CONSTRAINT      pk_repID            PRIMARY KEY(ReportID),
    CONSTRAINT      fk_projID           FOREIGN KEY(ProjectID) REFERENCES Project(ProjectID),
    CONSTRAINT      fk_userID           FOREIGN KEY(UserID)    REFERENCES User(UserID)
) ENGINE = InnoDB;


-- ******************************************************
--                   INSERT SAMPLE DATA
-- ******************************************************

-- ======================================================
--  1. Location
-- ======================================================
INSERT INTO Location (Municipality, Province, Region, Area, Population) VALUES
('Alfonso', 'Cavite', 'Region IV-A', 66.58, 59306),
('Bacoor City', 'Cavite', 'Region IV-A', 46.17, 664625),
('Carmona', 'Cavite', 'Region IV-A', 29.75, 106256),
('Cavite City', 'Cavite', 'Region IV-A', 10.89, 664625),
('Dasmarinas', 'Cavite', 'Region IV-A', 90.13, 664625),
('General Emilio Aguinaldo', 'Cavite', 'Region IV-A', 42.13, 664625),
('General Mariano Alvarez', 'Cavite', 'Region IV-A', 9.4, 664625),
('General Trias', 'Cavite', 'Region IV-A', 90.01, 664625),
('Imus', 'Cavite', 'Region IV-A', 171.66, 664625),
('Indang', 'Cavite', 'Region IV-A', 74.9, 664625),
('Kawit', 'Cavite', 'Region IV-A', 25.15, 664625),
('Magallanes', 'Cavite', 'Region IV-A', 73.07, 664625),
('Maragondon', 'Cavite', 'Region IV-A', 164.61, 664625),
('Mendez', 'Cavite', 'Region IV-A', 43.27, 664625),
('Naic', 'Cavite', 'Region IV-A', 75.81, 664625),
('Noveleta', 'Cavite', 'Region IV-A', 16.43, 664625),
('Rosario', 'Cavite', 'Region IV-A', 7.61, 664625),
('Silang', 'Cavite', 'Region IV-A', 209.43, 664625),
('Tagaytay', 'Cavite', 'Region IV-A', 65, 664625),
('Tanza', 'Cavite', 'Region IV-A', 78.33, 312116),
('Ternate', 'Cavite', 'Region IV-A', 59.93, 664625),
('Trece Martires', 'Cavite', 'Region IV-A', 39.1, 664625);

-- ======================================================
--  2. Contractor
-- ======================================================

INSERT INTO Contractor (ContName, Ownership, Classification) VALUES
('ALMAKAR BUILDERS & METAL WORKS', 'Private', 'General'),
('R.C. SIMON CONSTRUCTION', 'Private', 'General'),
('OMNICON BUILDERS', 'Private', 'General'),
('TRIPLE 8 CONSTRUCTION & SUPPLY INC', 'Private', 'General'),
('TWO DEGREES CONSTRUCTION & SUPPLY', 'Private', 'General'),
('REND ENTERPRISES AND GENERAL CONTRACTOR', 'Private', 'General'),
('T.E. TRINIDAD CONSTRUCTION', 'Private', 'General'),
('FE S. REYES GENERAL CONTRACTOR CORP.', 'Private', 'General'),
('R2A CONSTRUCTION & TRADING CORPORATION', 'Private', 'General');

-- ======================================================
--  3. Project
-- ======================================================

INSERT INTO Project (ContractorID, LocationID, ProjName, Budget, YearStart) VALUES
(1,	2,	'Construction/ Rehabilitation/ Improvement of Reinforced Concrete Box Culvert along Cavite-Batangas Rd - K0018 + (-050), Bacoor City, Cavite',	29399135.28,	2022),
(1,	2,	'Construction/ Rehabilitation/ Improvement of Reinforced Concrete Box Culvert along Cavite-Batangas Rd - K0018 + (-137), Bacoor City, Cavite',	29398828.55,	2022),
(8,	20,	'Concreting of Drainage System at Barangay Amaya 6, Tanza, Cavite',	4950000,	2022),
(2,	20,	'Concreting of Drainage System at Barangay Poblacion 2, Tanza, Cavite',	4950000,	2022),
(8,	20,	'Concreting of Drainage System at Barangay Poblacion 3, Tanza, Cavite',	4950000,	2022),
(3,	2,	'Construction (Completion) of Drainage and Other Improvements at Greenvalley, Brgy. San Nicolas 3, Bacoor, Cavite',	3457587.29,	2023),
(4,	7,	'Construction of Box Culvert, Barangay Mariano Dacon, General Mariano Alvarez, Cavite',	4949953.47,	2022),
(5,	16,	'Construction of Canal Lining in Barangay Bagbag II (Farmers Village), Rosario, Cavite',	4899144.03,	2023),
(6,	16,	'Construction of Canal Lining in Barangay Poblacion (J. Castro and N. Ner Streets), Rosario, Cavite',	4898131.51,	2023),
(5,	16,	'Construction of Canal Lining in Barangay Silangan II (Norveuric Subdivision) Rosario, Cavite',	4899147.67,	2023),
(4,	3,	'Construction of Drainage (Bulangan), Barangay Maduya, Carmona, Cavite',	4949610.57,	2022),
(4,	3,	'Construction of Drainage (Lotehan), Barangay Mabuhay, Carmona, Cavite',	9899912.64,	2022),
(4,	3,	'Construction of Drainage (Phase III), Barangay Milagrosa, Carmona, Cavite',	7919708.15,	2022),
(1,	16,	'Construction of Drainage along Noveleta Naic-Tagaytay Road, Rosario, Cavite, K0027 + 383-K0028 + 453.375 (Both Sides) (Phase 1)',	24500000,	2022),
(1,	16,	'Construction of Drainage along Noveleta Naic-Tagaytay Road, Rosario, Cavite, K0028 + 453.375 - K0029 + 523.75 (Both Sides) (Phase 2)',	24500000,	2022),
(2,	20,	'Construction of Drainage at Barangay Poblacion 3, Tanza, Cavite',	4950000,	2022),
(9,	9,	'Construction of Drainage at Barangay Tanzang Luma V, Imus, Cavite',	4900000,	2022),
(1,	7,	'Construction of Drainage Barangay Francisco Reyes, General Mariano Alvarez, Cavite',	4949879.02,	2023),
(1,	7,	'Construction of Drainage Barangay Ramon Cruz, General Mariano Alvarez, Cavite',	4949968.51,	2023),
(7,	11,	'Construction of Drainage System in Barangay Poblacion, Kawit, Cavite',	6855432.89,	2023);

-- ======================================================
--  4. User
-- ======================================================
INSERT INTO User (Username, PasswordHash) VALUES
('Urshifu', 'thedarkfighter'),
('Empoleon', 'emperorpenguin'),
('Pangoro', 'bigpanda'),
('Golurk', 'shiningarmor'),
('Falinks', 'phalanxtalaga');

-- ======================================================
--  5. Report
-- ======================================================
INSERT INTO Report (ProjectID, UserID, Status, Longitude, Latitude) VALUES
(14, 2, 'Ongoing', 120.9842, 14.5995),
(3, 5, 'Completed', 123.8854, 10.3157),
(19, 1, 'Not started', 125.6012, 7.0731),
(7, 4, 'Ghost', 120.5960, 16.4023),
(11, 3, 'Ongoing', 121.0437, 14.6760),
(2, 1, 'N/A', 121.2581, 13.4115),
(18, 5, 'Not started', 124.6498, 8.4542),
(5, 2, 'Completed', 118.7384, 9.7392),
(12, 3, 'Ghost', 123.1814, 13.6218),
(8, 4, 'Ongoing', 125.1245, 6.1164);

-- ******************************************************
--                   SEE SAMPLE DATA
-- ******************************************************
SELECT * FROM Contractor;
SELECT * FROM Location;
SELECT * FROM Project;
SELECT * FROM User;
SELECT * FROM Report;
