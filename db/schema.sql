
-- THIS IS ONLY FOR PROTOTYPING

-- CREATE TABLE USERS (
-- 	UserID       INT(8),
-- 	Username     VARCHAR(32),
-- 	PasswordHash VARCHAR(32),
-- 	primary key  (UserID)
-- );

-- CREATE TABLE REPORTS (
-- 	ReportID  INT(8),
-- 	ProjectID INT(8),
-- 	primary key (ReportID),
-- 	foreign key (ProjectID) REFERENCES PROJECTS(ProjectID)
-- );

CREATE TABLE CONTRACTORS (
	ContractorID   INTEGER PRIMARY KEY,
	ContractorName VARCHAR(128)
);

CREATE TABLE PROJECTS (
	ProjectID        INTEGER PRIMARY KEY,
	ProjectName      VARCHAR(512),
	ProjectLongitude REAL,
	ProjectLatitude  REAL,
	ProjectBudget    INT,
	ContractorID     INT(8),

	FOREIGN KEY (ContractorID) REFERENCES CONTRACTORS(ContractorID)
);
