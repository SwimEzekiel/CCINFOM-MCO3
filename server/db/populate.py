import sqlite3

sql_connection = sqlite3.connect("./db/app.db")
cursor = sql_connection.cursor()

def populate():
	pass

if __name__ == "__main__":
	populate()
