import sqlite3

sql_connection = sqlite3.connect("./db/app.db")
cursor = sql_connection.cursor()

from django.http import HttpResponse

def main():
	pass

if __name__ == "__main__":
	main()
