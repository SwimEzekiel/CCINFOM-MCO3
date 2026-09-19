from django.shortcuts import render, HttpResponse
from django.template import loader

import sqlite3
import json

# Create your views here.
def index(request):
	# send html
	# template = loader.get_template("user/index.html")


	connection = sqlite3.connect("./db/app.db")
	cursor = connection.cursor()

	# contractor, name, budget, contractor

	locations = cursor.execute("""
		SELECT
			PROJECTS.ProjectLongitude,
			PROJECTS.ProjectLatitude,
			PROJECTS.ProjectName,
			PROJECTS.ProjectBudget,
			CONTRACTORS.ContractorName
		FROM PROJECTS
		INNER JOIN CONTRACTORS ON PROJECTS.ContractorID = CONTRACTORS.ContractorID
	""").fetchall()


	return render(request, "user/index.html", { "locations_json" : json.dumps(locations), "locations": locations })
