import sqlite3

connection = sqlite3.connect("./db/app.db")
cursor = connection.cursor()

def populate():


	# source: https://bettergov.ph/flood-control-projects/table

	# fill contractors
	print("Populating contractors...")
	cursor.execute("""
		INSERT INTO CONTRACTORS (ContractorName)
		VALUES
			("JAYLOT TRADING & CONSTRUCTION"),
			("1HB CONSTRUCTION CORP."),
			("EIGHT J'S CONSTRUCTION SERVICES / JIIK CONSTRUCTION SERVICES"),
			("JELSIE CONSTRUCTION & SUPPLY"),
			("EIGHT J'S CONSTRUCTION SERVICES")
		""")
	print(cursor.fetchall())

	# fill projects
	print("Populating projects...")
	project_list = ({
			"contractor": "JAYLOT TRADING & CONSTRUCTION",
			"name": "Rehabilitation/Upgrading and Drainage Improvement along Kalayaan avenue including sidewalk and driveway, District 2, Makati City",
			"budget": 99000000,
			"longitude": 14.571802151345139,
			"latitude": 121.02829073926422
		},
		{
			"contractor": "1HB CONSTRUCTION CORP.",
			"name": "Bank Improvement (steel sheet pile) along Estero de Magdalena, Barangay 266, Manila City",
			"budget": 39156110,
			"longitude": 14.60652967498285,
			"latitude": 120.97741417448712
		},
		{
			"contractor": "EIGHT J'S CONSTRUCTION SERVICES / JIIK CONSTRUCTION SERVICES",
			"name": "Bank Improvement (Steel Sheet Pile) along Estero de Magdalena, Sta. 0+000.00 to Sta. 0+76.00 Both Side, Tondo, Manila City",
			"budget": 48999172,
			"longitude": 14.601845098141066,
			"latitude": 120.97456371902943
		},
		{
			"contractor": "JELSIE CONSTRUCTION & SUPPLY",
			"name": "Bank Improvement (Steel Sheet Pile) along Estero de San Lazaro, Barangay 297, Manila City",
			"budget": 25751991,
			"longitude": 14.615600668740251,
			"latitude": 120.9792363985716
		},
		{
			"contractor": "EIGHT J'S CONSTRUCTION SERVICES",
			"name": "Bank Improvement (Steel Sheet Pile) along Estero de San Miguel, Barangay 389 Phase I, Manila City",
			"budget": 46917446,
			"longitude": 14.598377962504912,
			"latitude": 120.99092739152047
	}
	)

	cursor.executemany("""
		INSERT INTO PROJECTS
			(ProjectName, ProjectLongitude, ProjectLatitude, ProjectBudget, ContractorID)
		SELECT
			:name,
			:longitude,
			:latitude,
			:budget,
			ContractorID
		FROM CONTRACTORS WHERE ContractorName = :contractor
		""", project_list)
	print(cursor.fetchall())

	# fill reports

if __name__ == "__main__":
	populate()
	connection.commit()
	cursor.close()
	connection.close()
