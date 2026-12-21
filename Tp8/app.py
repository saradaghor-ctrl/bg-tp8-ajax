# =============================================================================
# PRAVAN TP8 - Single Page App (AJAX) + REST Web Service
# -----------------------------------------------------------------------------
# This Flask server exposes:
#   - the SPA page on route "/"
#   - a REST Web Service (CRUD) on the table PERSON, under /api/persons
# =============================================================================

# --- Imports -----------------------------------------------------------------
#imports (slide 97)
from flask import Flask, render_template, request, make_response, jsonify
from flaskext.mysql import MySQL


# --- Flask application (slide 97) -------------------------------------------------------
app = Flask(__name__)

# --- MySQL connection configuration (slide 101)-----------------------------------------#
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = ''
app.config['MYSQL_DATABASE_DB'] = 'db_persons'

# --- Initialize the MySQL connector(slide 99) ------------------------------------------
mysql = MySQL()
mysql.init_app(app)


# =============================================================================
# Route "/" : returns the SPA template (index.html) (slide 103)
# =============================================================================
@app.route('/')
def index():
    # The page is served empty: the data will be loaded through AJAX
    return render_template('index.html')
    #render template (slide 103)


# =============================================================================
# Endpoint: CONSULTATION (READ)  ->  GET /api/persons
# Returns the whole PERSON table as a JSON array.
# =============================================================================
@app.route('/api/persons', methods=["GET"])
#(slide 120)
def selectPersons():
    # Connection to the database
    conn = mysql.connect()
    cursor = conn.cursor()

    # SQL SELECT query
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Fetch all rows (data) and the column names (headers)
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    # Build a list of dictionaries: each row becomes {id:..., nom:..., ...}
    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Send the data as JSON with the HTTP status 200(slide 122) (OK)
    return make_response(jsonify(json_data), 200)


# =============================================================================
# Endpoint: INSERTION (CREATE)  ->  POST /api/persons(slide 121)
# Reads the form fields and inserts a new person into the table.
# =============================================================================
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Retrieve the data sent by the form(slide 132)
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connection to the database(slide 104)
    conn = mysql.connect()
    cursor = conn.cursor()

    # Compute the next id (max id + 1)
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    new_ID = str(max_ID + 1)

    # SQL INSERT query
    req = "INSERT INTO person VALUES (" + new_ID + ",'" + nom + "','" + prenom + "'," + points + ")"
    cursor.execute(req)

    # Confirm the transaction (slide 106)
    conn.commit()
    cursor.close()

    # Return the id of the created person (useful on the client side)
    json_data = [{"id": int(new_ID)}]

    # HTTP status 201 (CREATED)
    return make_response(jsonify(json_data), 201)


# =============================================================================
# Endpoint: UPDATE  ->  PUT /api/persons/<id>
# Updates the person whose id is given in the URL.
# =============================================================================
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Retrieve the new values from the form(slide 132)
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connection to the database
    conn = mysql.connect()
    cursor = conn.cursor()

    # SQL UPDATE query
    cursor.execute("UPDATE person set "
                   "nom='" + nom + "'"
                   ", prenom='" + prenom + "'"
                   ", points='" + points + "'"
                   " where id=" + id)

    # Confirm the transaction
    conn.commit()
    cursor.close()

    # HTTP status 200(slide 122) (OK)
    return make_response("Record updated", 200)


# =============================================================================
# Endpoint: DELETION  ->  DELETE /api/persons/<id>(slide 121)
# Deletes the person whose id is given in the URL.
# =============================================================================
@app.route('/api/persons/<string:id>', methods=["DELETE"])
#(slide 120)
def deletePerson(id):
    # Connection to the database
    conn = mysql.connect()
    cursor = conn.cursor()

    # SQL DELETE query
    cursor.execute("DELETE FROM person where id=" + id)

    # Confirm the transaction
    conn.commit()
    cursor.close()

    # HTTP status 204(slide 122) (NO CONTENT)
    return make_response("Record deleted", 204)


# --- Run the Flask server on port 5000 (slide 97) --------------------------------------
if __name__ == '__main__':
    app.run(debug=True, port=5000)
