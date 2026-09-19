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

	locations = cursor.execute(
			"SELECT ProjectLongitude, ProjectLatitude  FROM PROJECTS"
		).fetchall()
	locs_json = json.dumps(locations)

	return render(request, "user/index.html", { "locations_json" : locs_json })
