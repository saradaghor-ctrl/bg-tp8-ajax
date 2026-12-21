"use strict";

// =============================================================================
// GESTION PERSONS - Single Page App (AJAX)
// -----------------------------------------------------------------------------
// All data exchanges with the server are done through AJAX (XMLHttpRequest).
// The page is never reloaded: the table is built/updated dynamically.
// =============================================================================

// Local copy of the data (kept in sync with the database through the Web Service)
let persons = [];

// Number of displayed lines
let lignes = 0;

// Sum of all the points
let total_points = 0;

// Shared AJAX request object
let httpRequest;


// =============================================================================
// actualiser() : reloads the data by asking the server
// =============================================================================
function actualiser() {
    // getPersons will fetch the data from the server
    getPersons();
}


// =============================================================================
// getPersons() : sends an AJAX GET request to the REST endpoint /api/persons
// =============================================================================
function getPersons() {
    // AJAX request: GET /api/persons(slide 68)
    httpRequest = new XMLHttpRequest();
    // Open the request (slide 68)
    httpRequest.open('GET', '/api/persons');
    // When the answer arrives, doAfficherPersons() is executed (slide 68)
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}


// =============================================================================
// doAfficherPersons() : draws the data received from the server
// =============================================================================
function doAfficherPersons() {
    // Reset the table before redrawing it (avoid duplicated lines)
    // Get the table element
    const table = document.getElementsByTagName("table")[0];
    // Get the rows (without the header) and remove them
    const rows = table.getElementsByClassName("row");
    for (const row of Array.from(rows)) {
        row.remove(); // Delete the line
    }
    // Reset the counters
    lignes = 0;
    total_points = 0;

    // Step 1: check that the request is fully completed (slide 68)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Step 2: handle the response (slide 68)
        if (httpRequest.status === 200) {

            // Step 3: extract the content of the response (JSON)
            const reponse = httpRequest.responseText;

            // Step 4: parse the JSON into a JS array(slide 55)
            persons = JSON.parse(reponse);

            // Step 5: browse the array and update the DOM
            for (const person of persons) {
                // As in TP4, doInsert inserts a line into the HTML table
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Data not received
            alert('Petit soucis');
        }
    }
}


// =============================================================================
// doInsertRowTable() : builds ONE table row (6 columns) and adds it to the table(slide 43)
// =============================================================================
function doInsertRowTable(id, nom, prenom, points) {
    // Get the table element
    const table = document.querySelector("table");

    // Create the row and its 6 cells
    const row = document.createElement("tr");
    row.setAttribute("class", "row"); // "row" class = removable lines

    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");
    const col6 = document.createElement("td");

    // Fill the text cells
    col1.innerText = id;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Column 5: selection checkbox
    const checkbox = document.createElement("input");
    checkbox.setAttribute("type", "checkbox");
    col5.appendChild(checkbox);

    // Column 6: "Edit" button
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit"; // Fill its text
    // Associate an onclick event -> editRow(btnEdit)
    // We pass the button itself so that we can go up to the parent (parentNode)
    // and read the other columns
    btnEdit.onclick = function () { editRow(btnEdit); };
    col6.appendChild(btnEdit);

    // Assign a CSS class to each cell
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    // Add the cells to the row, then the row to the table (slide 43)
    row.appendChild(col1);
    row.appendChild(col2);
    row.appendChild(col3);
    row.appendChild(col4);
    row.appendChild(col5);
    row.appendChild(col6);

    table.appendChild(row);
}


// =============================================================================
// doInsert() : updates the counters and asks for the drawing of a line
// =============================================================================
function doInsert(id, nom, prenom, points) {
    lignes++;

    // num = lignes;   // (old code, no longer used: the id comes from the DB)

    total_points = total_points + points;

    // The id (coming from the database) is now passed to the drawing function
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}


// =============================================================================
// update_summary() : refreshes the "lines" and "total points" counters
// =============================================================================
function update_summary() {
    const element_lignes = document.getElementById("p1");
    const element_points = document.getElementById("p3");

    element_lignes.innerText = lignes + " ligne(s)";
    element_points.innerText = "Total point(s)= " + total_points;
}


// =============================================================================
// doNewData() : reads the add form and inserts the person in the DB (AJAX POST) (slide 43)
// =============================================================================
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom === "" || prenom === "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // AJAX request: POST /api/persons
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");
        // Tell the server the body is a form (application/x-www-form-urlencoded)
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // When the request is done, handle the response
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                const resp = JSON.parse(httpRequest.response);
                // The server returns the id of the created line
                const id = resp[0]["id"];
                // Insert the new line into the HTML table with this id
                doInsert(id, nom, prenom, points);
                persons.push({ id: id, nom: nom, prenom: prenom, points: points });
            }
        };

        // Build the body of the request
        var data = "valNom=" + nom
            + "&valPrenom=" + prenom
            + "&valPoints=" + points;

        httpRequest.send(data);

        // Empty the fields
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}


// =============================================================================
// deleteRow() : deletes the selected lines (HTML table + database)(slide 43)
// =============================================================================
function deleteRow() {
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        const table = document.getElementsByTagName("table")[0];
        const rows = table.getElementsByClassName("row");

        let i = 0;
        while (i < rows.length) {
            // Check whether the line checkbox is checked.
            // NB: the checkbox is in the 5th cell (childNodes[4]) and NOT in the
            // last cell anymore, because the "Edit" column was added after "Select"
            // (the TP slide uses lastChild, which is only valid while Select is last).
            if (rows[i].childNodes[4].firstChild.checked) {
                // Substract the points of the deleted line
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // Retrieve the value of the first column (id)
                const id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id); // AJAX logic is inside deletePerson(id)

                rows[i].remove();
                persons.splice(i, 1);
                lignes--;
            } else {
                i++;
            }
        }
        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}


// =============================================================================
// deletePerson() : AJAX request DELETE to remove a person from the database
// =============================================================================
function deletePerson(id) {
    // AJAX request: DELETE /api/persons/<id> (slide 68)
    httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/' + id);
    httpRequest.send();
}


// =============================================================================
// consoleTableau() : prints the local array in the browser console
// =============================================================================
function consoleTableau() {
    console.log(persons);
}


// =============================================================================
// editRow() : shows the edit form filled with the values of the clicked line
// =============================================================================
function editRow(btnEdit) {
    // Show the edit form / hide the add form
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;

    // Retrieve the <tr> line by going up through the parents of btnEdit
    const tr = btnEdit.parentNode.parentNode;

    // Retrieve the column cells
    const td_id = tr.childNodes[0];
    const td_nom = tr.childNodes[1];
    const td_prenom = tr.childNodes[2];
    const td_points = tr.childNodes[3];

    // Retrieve the fields of the edit form
    const elt_id = document.getElementById("form_edit_id");
    const elt_nom = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Fill the edit form with the values of the line to edit
    elt_id.value = td_id.innerText;
    elt_nom.value = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}


// =============================================================================
// annulerEdit() : hides the edit form and shows the add form again
// =============================================================================
function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}


// =============================================================================
// doEditData() : sends the update of a person to the DB (AJAX PUT)(slide 43)
// =============================================================================
function doEditData() {
    // Retrieve the edit form fields
    const elt_id = document.getElementById("form_edit_id");
    const elt_nom = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Retrieve their values
    const id = elt_id.value;
    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom === "" || prenom === "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // AJAX request: PUT /api/persons/<id> (slide 68)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("PUT", "/api/persons/" + id);
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Once the request is executed, call actualiser to reload the data
        httpRequest.onreadystatechange = actualiser;

        // Build the body of the request
        var data = "valNom=" + nom
            + "&valPrenom=" + prenom
            + "&valPoints=" + points;

        httpRequest.send(data);

        // Empty the fields
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Hide the edit form and show the add form again
        document.getElementById("form_edit_container").hidden = true;
        document.getElementById("form_container").hidden = false;
    }
}


// =============================================================================
// init() : called when the page loads
// =============================================================================
function init() {
    // Automatically display the data on page load (no need to click Actualiser)(slide 39)
    getPersons();
}

// Call of init()
init();
