import os
import datetime
import bcrypt
import jwt
import pyodbc

JWT_SECRET = os.getenv("JWT_SECRET", "mini_lms_dev_secret_key")
JWT_ALGORITHM = "HS256"
ALLOWED_ROLES = {"student", "instructor", "admin"}


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            password_hash.encode("utf-8"),
        )
    except ValueError:
        return False


def create_token(user_id: int, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=1),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def register_user(conn, data: dict):
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = (data.get("role") or "student").strip().lower()

    if not full_name or not email or not password:
        return {"error": "Vui lòng nhập đầy đủ full_name, email và password."}, 400

    if len(password) < 6:
        return {"error": "Mật khẩu phải có ít nhất 6 ký tự."}, 400

    if role not in ALLOWED_ROLES:
        role = "student"

    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
        if cursor.fetchone():
            return {"error": "Email đã được đăng ký."}, 409

        pw_hash = hash_password(password)
        cursor.execute(
            """
            INSERT INTO users (full_name, email, password_hash, role)
            OUTPUT INSERTED.id
            VALUES (?, ?, ?, ?)
            """,
            (full_name, email, pw_hash, role),
        )
        user_id = int(cursor.fetchone()[0])
        conn.commit()
        token = create_token(user_id, email, role)

        return {
            "message": "Đăng ký thành công.",
            "token": token,
            "user": {
                "id": user_id,
                "full_name": full_name,
                "email": email,
                "role": role,
            },
        }, 201
    except pyodbc.Error as err:
        conn.rollback()
        return {"error": f"Lỗi cơ sở dữ liệu: {err}"}, 500
    finally:
        cursor.close()


def login_user(conn, data: dict):
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return {"error": "Vui lòng nhập email và password."}, 400

    cursor = conn.cursor()
    try:
        cursor.execute(
            "SELECT id, full_name, email, password_hash, role FROM users WHERE email = ?",
            (email,),
        )
        row = cursor.fetchone()
        if not row or not verify_password(password, row[3]):
            return {"error": "Email hoặc mật khẩu không đúng."}, 401

        user_id, full_name, user_email, _, role = row
        token = create_token(int(user_id), user_email, role)
        return {
            "message": "Đăng nhập thành công.",
            "token": token,
            "user": {
                "id": int(user_id),
                "full_name": full_name,
                "email": user_email,
                "role": role,
            },
        }, 200
    except pyodbc.Error as err:
        return {"error": f"Lỗi cơ sở dữ liệu: {err}"}, 500
    finally:
        cursor.close()

def decode_token(token: str):
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM]), None
    except jwt.ExpiredSignatureError:
        return None, "Token đã hết hạn."
    except jwt.InvalidTokenError:
        return None, "Token không hợp lệ."


def extract_bearer_token(auth_header: str):
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    return auth_header.split(" ", 1)[1].strip()