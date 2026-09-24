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
    Name        VARCHAR(128)  NOT NULL,
    Area        DECIMAL(10,2) NOT NULL,
    FloodRisk   DECIMAL(5,4)  NOT NULL,
    Population  INT           NOT NULL,
    CONSTRAINT  pk_locID      PRIMARY KEY (LocationID),
    CONSTRAINT  valid_area    CHECK (area > 0),
    CONSTRAINT  valid_risk    CHECK (floodrisk BETWEEN 0 AND 1),
    CONSTRAINT  valid_pop     CHECK (population >= 0)
) ENGINE = InnoDB;

-- ======================================================
--  2. Contractor 
-- ======================================================

CREATE TABLE Contractor (
    ContractorID    INT             NOT NULL AUTO_INCREMENT,
    Name            VARCHAR(128)    NOT NULL,
    Ownership       ENUM('Government', 'Private', 'PPP',
                         'Non-profit', 'Co-op', 'Joint Venture', 'Indigenous')
                                    NOT NULL,
    Classification  ENUM('General', 'Specialty')
                                    NOT NULL,
    CONSTRAINT      pk_conID    PRIMARY KEY (ContractorID)
)