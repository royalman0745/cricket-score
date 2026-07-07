from flask import Flask, render_template, request, redirect, jsonify
import database

app = Flask(__name__)

# Create database tables
database.create_tables()


# ---------------------------------
# Home Page
# ---------------------------------
@app.route("/")
def home():
    return render_template("index.html")


# ---------------------------------
# Start New Match
# ---------------------------------
@app.route("/start_match", methods=["POST"])
def start_match():

    team1 = request.form["team1"]
    team2 = request.form["team2"]
    overs = int(request.form["overs"])

    match_id = database.create_match(team1, team2, overs)

    return render_template(
        "scoreboard.html",
        team1=team1,
        team2=team2,
        overs=overs,
        match_id=match_id
    )


# ---------------------------------
# Save Match
# ---------------------------------
@app.route("/save_match", methods=["POST"])
def save_match():

    data = request.get_json()

    database.save_match(
        data["match_id"],
        data["runs"],
        data["wickets"],
        data["balls"]
    )

    return jsonify({
        "status": "success",
        "message": "Match Saved Successfully"
    })


# ---------------------------------
# Save Every Ball
# ---------------------------------
@app.route("/save_ball", methods=["POST"])
def save_ball():

    data = request.get_json()

    database.save_ball(
        data["match_id"],
        data["over_no"],
        data["ball_no"],
        data["event"],
        data["runs"],
        data["wicket"]
    )

    return jsonify({"status": "success"})


# ---------------------------------
# Match History
# ---------------------------------
@app.route("/history")
def history():

    matches = database.get_all_matches()

    return render_template(
        "history.html",
        matches=matches
    )


# ---------------------------------
# Continue Match
# ---------------------------------
@app.route("/continue/<int:match_id>")
def continue_match(match_id):

    match = database.get_match(match_id)

    return render_template(
        "scoreboard.html",
        team1=match["team1"],
        team2=match["team2"],
        overs=match["overs"],
        match_id=match["id"],
        saved_runs=match["total_runs"],
        saved_wickets=match["wickets"],
        saved_balls=match["balls"]
    )


# ---------------------------------
# Delete Match
# ---------------------------------
@app.route("/delete/<int:match_id>")
def delete_match(match_id):

    database.delete_match(match_id)

    return redirect("/history")


# ---------------------------------
# Load Ball History
# ---------------------------------
@app.route("/load_history/<int:match_id>")
def load_history(match_id):

    history = database.get_ball_history(match_id)

    return jsonify([dict(row) for row in history])


# ---------------------------------
# Run Flask
# ---------------------------------
if __name__ == "__main__":
    app.run(debug=True)