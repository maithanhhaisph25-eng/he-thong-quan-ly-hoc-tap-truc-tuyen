import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import pyodbc
from db import get_db_connection
from auth_service import register_user, login_user
from quiz_grading import cham_va_luu_quiz

app = Flask(__name__)
CORS(app)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "python_auth"}), 200


@app.post("/api/auth/register")
def api_register():
    payload = request.get_json(silent=True) or {}
    conn = None
    try:
        conn = get_db_connection()
        result, status_code = register_user(conn, payload)
        return jsonify(result), status_code
    except pyodbc.Error as err:
        return jsonify({"error": f"Không kết nối được SQL Server: {err}"}), 500
    finally:
        if conn:
            conn.close()


@app.post("/api/auth/login")
def api_login():
    payload = request.get_json(silent=True) or {}
    conn = None
    try:
        conn = get_db_connection()
        result, status_code = login_user(conn, payload)
        return jsonify(result), status_code
    except pyodbc.Error as err:
        return jsonify({"error": f"Không kết nối được SQL Server: {err}"}), 500
    finally:
        if conn:
            conn.close()


@app.post("/api/quiz/submit")
def api_quiz_submit():
    payload = request.get_json(silent=True) or {}
    conn = None
    try:
        conn = get_db_connection()
        result, status_code = cham_va_luu_quiz(conn, payload)
        return jsonify(result), status_code
    except pyodbc.Error as err:
        return jsonify({"error": f"Không kết nối được SQL Server: {err}"}), 500
    finally:
        if conn:
            conn.close()


if __name__ == "__main__":
    port = int(os.getenv("AUTH_PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)
