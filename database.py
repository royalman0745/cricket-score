import sqlite3

DATABASE = "cricket.db"


# -----------------------------
# Database Connection
# -----------------------------
def connect():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# -----------------------------
# Create Tables
# -----------------------------
def create_tables():

    conn = connect()
    cur = conn.cursor()

    # Match Details Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS matches (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        team1 TEXT NOT NULL,

        team2 TEXT NOT NULL,

        overs INTEGER NOT NULL,

        total_runs INTEGER DEFAULT 0,

        wickets INTEGER DEFAULT 0,

        balls INTEGER DEFAULT 0,

        status TEXT DEFAULT 'LIVE',

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

    )
    """)

    # Ball by Ball Table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS ball_history (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        match_id INTEGER,

        over_no INTEGER,

        ball_no INTEGER,

        event TEXT,

        runs INTEGER,

        wicket INTEGER,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY(match_id) REFERENCES matches(id)

    )
    """)

    conn.commit()
    conn.close()


# -----------------------------
# Create New Match
# -----------------------------
def create_match(team1, team2, overs):

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    INSERT INTO matches(
        team1,
        team2,
        overs
    )

    VALUES(?,?,?)

    """, (team1, team2, overs))

    conn.commit()

    match_id = cur.lastrowid

    conn.close()

    return match_id


# -----------------------------
# Save Match
# -----------------------------
def save_match(match_id, runs, wickets, balls):

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    UPDATE matches

    SET

        total_runs=?,
        wickets=?,
        balls=?,
        status='COMPLETED'

    WHERE id=?

    """, (runs, wickets, balls, match_id))

    conn.commit()
    conn.close()


# -----------------------------
# Save Every Ball
# -----------------------------
def save_ball(match_id,
              over_no,
              ball_no,
              event,
              runs,
              wicket):

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    INSERT INTO ball_history(

        match_id,

        over_no,

        ball_no,

        event,

        runs,

        wicket

    )

    VALUES(?,?,?,?,?,?)

    """, (
        match_id,
        over_no,
        ball_no,
        event,
        runs,
        wicket
    ))

    conn.commit()
    conn.close()


# -----------------------------
# Match History
# -----------------------------
def get_all_matches():

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    SELECT *

    FROM matches

    ORDER BY id DESC

    """)

    matches = cur.fetchall()

    conn.close()

    return matches


# -----------------------------
# Get Single Match
# -----------------------------
def get_match(match_id):

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    SELECT *

    FROM matches

    WHERE id=?

    """, (match_id,))

    match = cur.fetchone()

    conn.close()

    return match


# -----------------------------
# Get Ball History
# -----------------------------
def get_ball_history(match_id):

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    SELECT *

    FROM ball_history

    WHERE match_id=?

    ORDER BY id

    """, (match_id,))

    history = cur.fetchall()

    conn.close()

    return history


# -----------------------------
# Delete Match
# -----------------------------
def delete_match(match_id):

    conn = connect()
    cur = conn.cursor()

    cur.execute("""

    DELETE FROM ball_history

    WHERE match_id=?

    """, (match_id,))

    cur.execute("""

    DELETE FROM matches

    WHERE id=?

    """, (match_id,))

    conn.commit()
    conn.close()