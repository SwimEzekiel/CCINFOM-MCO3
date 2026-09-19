-- CREATE TABLE USERS (
-- 	UserID       INT(8),
-- 	Username     VARCHAR(32),
-- 	PasswordHash VARCHAR(32),
-- 	primary key  (UserID)
-- );

CREATE TABLE REPORTS (
	ReportID  INT(8),
	ProjectID INT(8),
	primary key (ReportID),
	foreign key (ProjectID) REFERENCES PROJECTS(ProjectID)
);

CREATE TABLE CONTRACTORS (
	ContractorID   INT(8),
	ContractorName VARCHAR(32),
	primary key (ContractorID)
);

CREATE TABLE PROJECTS (
	ProjectID        INT(8),
	ProjectName      VARCHAR(128),
	ProjectLongitude REAL,
	ProjectLatitude  REAL,
	ProjectBudget    INT,
	ContractorID     INT(8),

	primary key (ProjectID),
	foreign key (ContractorID) REFERENCES CONTRACTORS(ContractorID)
);
