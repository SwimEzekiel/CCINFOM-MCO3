-- ======================================================
-- This file initializes the database and can be used for 
-- rolling back due to any unforseen circumstances.
-- 
-- It is based on previous samples in our lectures.
-- ======================================================

DROP DATABASE IF EXISTS flood_control_reporting;
CREATE DATABASE flood_control_reporting CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE flood_control_reporting;

SET FOREIGN_KEY_CHECKS = 1;
SET autocommit = 0;

-- ======================================================
--  1. Location 
-- ======================================================

CREATE TABLE Location (
    LocationID  INT           NOT NULL  AUTO_INCREMENT,
    LocName     VARCHAR(128)  NOT NULL,
    Area        DECIMAL(10,2) NOT NULL,
    FloodRisk   DECIMAL(5,4)  NOT NULL,
    Population  INT           NOT NULL,
    CONSTRAINT  pk_locID      PRIMARY KEY (LocationID),
    CONSTRAINT  valid_area    CHECK (area > 0),
    CONSTRAINT  valid_risk    CHECK (floodrisk BETWEEN 0 AND 1),
    CONSTRAINT  valid_pop     CHECK (population >= 0),
    CONSTRAINT  uniq_name     UNIQUE(LocName)
) ENGINE = InnoDB;

-- ======================================================
--  2. Contractor 
-- ======================================================

CREATE TABLE Contractor (
    ContractorID    INT             NOT NULL AUTO_INCREMENT,
    ContName         VARCHAR(128)    NOT NULL,
    Ownership       ENUM('Government', 'Private', 'PPP',
                         'Non-profit', 'Co-op', 'Joint Venture', 'Indigenous')
                                    NOT NULL,
    Classification  ENUM('General', 'Specialty')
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
    Longitude       DOUBLE              NOT NULL,
    Latitude        DOUBLE              NOT NULL,
    ProjName        VARCHAR(128)        NOT NULL,
    Budget          INT UNSIGNED        NOT NULL,
    YearRange       INT UNSIGNED        NOT NULL,
    Status          ENUM('Not started',
                         'Ongoing',
                         'Completed',
                         'Ghost',
                         'N/A')         NOT NULL,
    Source          ENUM('Website',
                         'Other')       NOT NULL,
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
    Reports             INT          NOT NULL,
    ParticipationScore  INT          NOT NULL,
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
                         'N/A')         NOT NULL,
    Description     VARCHAR(512)        NOT NULL,
    CONSTRAINT      pk_repID            PRIMARY KEY(ReportID),
    CONSTRAINT      fk_projID           FOREIGN KEY(ProjectID) REFERENCES Project(ProjectID),
    CONSTRAINT      fk_userID           FOREIGN KEY(UserID)    REFERENCES User(UserID)
) ENGINE = InnoDB;
