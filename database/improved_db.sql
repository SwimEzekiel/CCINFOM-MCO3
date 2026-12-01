-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema G13_floodproj
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Schema G13_floodproj
-- -----------------------------------------------------
DROP DATABASE `G13_floodproj`;
CREATE SCHEMA IF NOT EXISTS `G13_floodproj` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci ;
USE `G13_floodproj` ;

-- -----------------------------------------------------
-- Table `G13_floodproj`.`municipalities`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`municipalities` (
  `muncode` VARCHAR(12) NOT NULL,
  `mun_name` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`muncode`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`contractors`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`contractors` (
  `cont_no` VARCHAR(16) NOT NULL,
  `contname` VARCHAR(150) NOT NULL,
  `regref` VARCHAR(60) NULL DEFAULT NULL,
  `address` VARCHAR(200) NOT NULL,
  `contact` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(30) NULL DEFAULT NULL,
  `regdate` DATE NOT NULL,
  `muncode` VARCHAR(12) NOT NULL,
  PRIMARY KEY (`cont_no`),
  INDEX `fk_contractors_municipalities1_idx` (`muncode` ASC) VISIBLE,
  CONSTRAINT `fk_contractors_municipalities1`
    FOREIGN KEY (`muncode`)
    REFERENCES `G13_floodproj`.`municipalities` (`muncode`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`provinces`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`provinces` (
  `provcode` VARCHAR(12) NOT NULL,
  `provname` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`provcode`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`ref_projstat`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`ref_projstat` (
  `projstat_code` VARCHAR(2) NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`projstat_code`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`projects`
-- -----------------------------------------------------
# DROP TABLE `G13_floodproj`.`projects`;
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`projects` (
  `proj_no` VARCHAR(20) NOT NULL,
  `projname` VARCHAR(180) NOT NULL,
  `worktype` ENUM('Drainage', 'Riverbank', 'Dike', 'Dredging') NOT NULL,
  `location` VARCHAR(200) NOT NULL,
  `scope` VARCHAR(500) NOT NULL,
  `apprdate` DATE NOT NULL,
  `budget` DECIMAL(16,2) NOT NULL CHECK (budget > 0),
  `compdate` DATE NULL DEFAULT NULL,
  `accptref` VARCHAR(60) NULL DEFAULT NULL,
  `muncode` VARCHAR(12) NOT NULL,
  `provcode` VARCHAR(12) NOT NULL,
  `projstat` VARCHAR(2) NOT NULL,
  PRIMARY KEY (`proj_no`),
  INDEX `fk_projects_municipalities1_idx` (`muncode` ASC) VISIBLE,
  INDEX `fk_projects_provinces1_idx` (`provcode` ASC) VISIBLE,
  INDEX `fk_projects_ref_projstat1_idx` (`projstat` ASC) VISIBLE,
  CONSTRAINT `fk_projects_municipalities1`
    FOREIGN KEY (`muncode`)
    REFERENCES `G13_floodproj`.`municipalities` (`muncode`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_projects_provinces1`
    FOREIGN KEY (`provcode`)
    REFERENCES `G13_floodproj`.`provinces` (`provcode`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_projects_ref_projstat1`
    FOREIGN KEY (`projstat`)
    REFERENCES `G13_floodproj`.`ref_projstat` (`projstat_code`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`ref_constat`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`ref_constat` (
  `constat_code` VARCHAR(1) NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`constat_code`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`contracts`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`contracts` (
  `con_no` VARCHAR(24) NOT NULL,
  `proj_no` VARCHAR(20) NOT NULL,
  `cont_no` VARCHAR(16) NOT NULL,
  `awarddt` DATE NOT NULL,
  `startdt` DATE NOT NULL,
  `endplan` DATE NOT NULL,
  `amount` DECIMAL(16,2) NOT NULL CHECK (amount > 0),
  `endact` DATE NULL DEFAULT NULL,
  `siteeng` VARCHAR(120) NOT NULL,
  `constat` VARCHAR(1) NOT NULL,
  PRIMARY KEY (`con_no`),
  INDEX `fk_project_contract` (`proj_no` ASC) VISIBLE,
  INDEX `fk_contractor_contract` (`cont_no` ASC) VISIBLE,
  INDEX `fk_contracts_ref_constat1_idx` (`constat` ASC) VISIBLE,
  CONSTRAINT `fk_contractor_contract`
    FOREIGN KEY (`cont_no`)
    REFERENCES `G13_floodproj`.`contractors` (`cont_no`)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT,
  CONSTRAINT `fk_project_contract`
    FOREIGN KEY (`proj_no`)
    REFERENCES `G13_floodproj`.`projects` (`proj_no`)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT,
  CONSTRAINT `fk_contracts_ref_constat1`
    FOREIGN KEY (`constat`)
    REFERENCES `G13_floodproj`.`ref_constat` (`constat_code`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `date_chronology`
	CHECK (startdt < endplan AND awarddt < startdt))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`ref_severity`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`ref_severity` (
  `severity_code` VARCHAR(3) NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`severity_code`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`ref_state`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`ref_state` (
  `state_code` VARCHAR(2) NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`state_code`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`corrections`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`corrections` (
  `act_no` VARCHAR(24) NOT NULL,
  `issue` VARCHAR(500) NOT NULL,
  `due_date` DATE NOT NULL,
  `done_dt` DATE NULL DEFAULT NULL,
  `close_dt` DATE NULL DEFAULT NULL,
  `response` VARCHAR(500) NULL DEFAULT NULL,
  `severity` VARCHAR(3) NOT NULL,
  `actstat` VARCHAR(2) NOT NULL,
  PRIMARY KEY (`act_no`),
  INDEX `fk_corrections_ref_severity1_idx` (`severity` ASC) VISIBLE,
  INDEX `fk_corrections_ref_state1_idx` (`actstat` ASC) VISIBLE,
  CONSTRAINT `fk_corrections_ref_severity1`
    FOREIGN KEY (`severity`)
    REFERENCES `G13_floodproj`.`ref_severity` (`severity_code`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_corrections_ref_state1`
    FOREIGN KEY (`actstat`)
    REFERENCES `G13_floodproj`.`ref_state` (`state_code`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`inspections`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`inspections` (
  `insp_no` VARCHAR(24) NOT NULL,
  `con_no` VARCHAR(24) NOT NULL,
  `inspdate` DATE NOT NULL,
  `insptype` ENUM('Routine', 'Verification') NOT NULL,
  `insp_by` VARCHAR(120) NOT NULL,
  `findings` VARCHAR(700) NOT NULL,
  `verpct` DECIMAL(5,2) NULL DEFAULT NULL CHECK (verpct >= 0 AND verpct <= 100),
  PRIMARY KEY (`insp_no`),
  INDEX `fk_contract_inspection` (`con_no` ASC) VISIBLE,
  CONSTRAINT `fk_contract_inspection`
    FOREIGN KEY (`con_no`)
    REFERENCES `G13_floodproj`.`contracts` (`con_no`)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`progress`
-- -----------------------------------------------------
# DROP TABLE `G13_floodproj`.`progress`;
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`progress` (
  `con_no` VARCHAR(24) NOT NULL,
  `rpt_no` VARCHAR(20) NOT NULL,
  `periodfr` DATE NOT NULL,
  `periodto` DATE NOT NULL,
  `submitdt` DATE NOT NULL,
  `planpct` DECIMAL(5,2) NOT NULL CHECK (planpct >= 0 AND planpct <= 100),
  `actpct` DECIMAL(5,2) NOT NULL CHECK (actpct >= 0 AND actpct <= 100),
  `remarks` VARCHAR(500) NULL DEFAULT NULL,
  PRIMARY KEY (`con_no`, `rpt_no`),
  CONSTRAINT `fk_contract_progress`
    FOREIGN KEY (`con_no`)
    REFERENCES `G13_floodproj`.`contracts` (`con_no`)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT,
  CONSTRAINT `period_validity`
	CHECK (periodfr < periodto AND periodto <= submitdt))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`ref_weather`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`ref_weather` (
  `weather_code` VARCHAR(1) NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`weather_code`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`routine_insp`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`routine_insp` (
  `insp_no` VARCHAR(24) NOT NULL,
  `weather` VARCHAR(1) NOT NULL,
  `access` ENUM("Open", "Restricted", "Unavailable") NOT NULL,
  `act_no` VARCHAR(24) NULL,
  PRIMARY KEY (`insp_no`),
  INDEX `fk_routine_insp_ref_weather1_idx` (`weather` ASC) VISIBLE,
  INDEX `fk_routine_insp_corrections1_idx` (`act_no` ASC) VISIBLE,
  CONSTRAINT `fk_routine_insp_inspections1`
    FOREIGN KEY (`insp_no`)
    REFERENCES `G13_floodproj`.`inspections` (`insp_no`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_routine_insp_ref_weather1`
    FOREIGN KEY (`weather`)
    REFERENCES `G13_floodproj`.`ref_weather` (`weather_code`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_routine_insp_corrections1`
    FOREIGN KEY (`act_no`)
    REFERENCES `G13_floodproj`.`corrections` (`act_no`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`ref_verdict`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`ref_verdict` (
  `verdict_code` VARCHAR(2) NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`verdict_code`))
ENGINE = InnoDB;


-- -----------------------------------------------------
-- Table `G13_floodproj`.`verify_insp`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `G13_floodproj`.`verify_insp` (
  `insp_no` VARCHAR(24) NOT NULL,
  `evidref` VARCHAR(60) NOT NULL,
  `verdict` VARCHAR(2) NOT NULL,
  `act_no` VARCHAR(24) NOT NULL,
  PRIMARY KEY (`insp_no`),
  INDEX `fk_verify_insp_corrections1_idx` (`act_no` ASC) VISIBLE,
  INDEX `fk_verify_insp_ref_verdict1_idx` (`verdict` ASC) VISIBLE,
  CONSTRAINT `fk_verify_insp_inspections1`
    FOREIGN KEY (`insp_no`)
    REFERENCES `G13_floodproj`.`inspections` (`insp_no`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_verify_insp_ref_verdict1`
    FOREIGN KEY (`verdict`)
    REFERENCES `G13_floodproj`.`ref_verdict` (`verdict_code`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_verify_insp_corrections1`
    FOREIGN KEY (`act_no`)
    REFERENCES `G13_floodproj`.`corrections` (`act_no`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
