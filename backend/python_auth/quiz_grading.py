import pyodbc


def lay_danh_sach_cau_hoi(conn, quiz_id: int):
    cursor = conn.cursor()
    try:
        cursor.execute(
            "SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ?",
            (quiz_id,),
        )
        rows = cursor.fetchall()
        return [
            {"id": int(row[0]), "correct_option": str(row[1]).strip().upper()}
            for row in rows
        ]
    finally:
        cursor.close()


def cham_diem_quiz(danh_sach_cau_hoi, dap_an_sinh_vien):
    tong_cau = len(danh_sach_cau_hoi)
    if tong_cau == 0:
        return {"so_cau_dung": 0, "tong_cau": 0, "diem": 0.0, "chi_tiet": []}

    dap_an_an_toan = dap_an_sinh_vien if isinstance(dap_an_sinh_vien, dict) else {}
    # Hỗ trợ cả key dạng int (1) hoặc str ("1") từ JSON request
    dap_an_chuan_hoa = {}
    for k, v in dap_an_an_toan.items():
        try:
            dap_an_chuan_hoa[int(k)] = v
        except (ValueError, TypeError):
            continue

    so_cau_dung = 0
    chi_tiet = []

    for cau_hoi in danh_sach_cau_hoi:
        ma_cau = int(cau_hoi["id"])
        dap_an_dung = str(cau_hoi.get("correct_option", "")).strip().upper()
        lua_chon_raw = dap_an_chuan_hoa.get(ma_cau)
        lua_chon = str(lua_chon_raw).strip().upper() if lua_chon_raw is not None else None
        dung = bool(lua_chon and lua_chon == dap_an_dung)

        if dung:
            so_cau_dung += 1

        chi_tiet.append({
            "question_id": ma_cau,
            "selected": lua_chon,
            "correct_option": dap_an_dung,
            "is_correct": dung,
        })

    diem = round((so_cau_dung / tong_cau) * 10, 2)
    return {
        "so_cau_dung": so_cau_dung,
        "tong_cau": tong_cau,
        "diem": diem,
        "chi_tiet": chi_tiet,
    }


def tao_cau_lenh_luu_diem(quiz_id, student_id, diem):
    sql = "INSERT INTO quiz_submissions (quiz_id, student_id, score) VALUES (?, ?, ?)"
    params = (int(quiz_id), int(student_id), float(diem))
    return sql, params


def cham_va_luu_quiz(conn, payload: dict):
    quiz_id = payload.get("quiz_id")
    student_id = payload.get("student_id")
    answers = payload.get("answers")

    if quiz_id is None or student_id is None:
        return {"error": "Vui lòng nhập đầy đủ quiz_id và student_id."}, 400

    if not isinstance(answers, dict):
        return {"error": "Trường answers phải là đối tượng mapping question_id -> đáp án."}, 400

    cursor = None
    try:
        danh_sach_cau_hoi = lay_danh_sach_cau_hoi(conn, int(quiz_id))
        if not danh_sach_cau_hoi:
            return {"error": "Không tìm thấy câu hỏi nào cho quiz_id này."}, 404

        ket_qua = cham_diem_quiz(danh_sach_cau_hoi, answers)
        sql, params = tao_cau_lenh_luu_diem(quiz_id, student_id, ket_qua["diem"])

        cursor = conn.cursor()
        cursor.execute(sql, params)
        conn.commit()

        return {
            "message": "Chấm điểm và lưu kết quả thành công.",
            "quiz_id": int(quiz_id),
            "student_id": int(student_id),
            "score": ket_qua["diem"],
            "so_cau_dung": ket_qua["so_cau_dung"],
            "tong_cau": ket_qua["tong_cau"],
            "chi_tiet": ket_qua["chi_tiet"],
        }, 201
    except (ValueError, TypeError):
        return {"error": "quiz_id hoặc student_id không hợp lệ."}, 400
    except pyodbc.Error as err:
        conn.rollback()
        return {"error": f"Lỗi cơ sở dữ liệu khi lưu điểm: {err}"}, 500
    finally:
        if cursor:
            cursor.close()


if __name__ == "__main__":
    cau_hoi_mau = [
        {"id": 1, "correct_option": "A"},
        {"id": 2, "correct_option": "C"},
        {"id": 3, "correct_option": "B"},
        {"id": 4, "correct_option": "D"},
    ]
    bai_nop_mau = {"1": "a", "2": "C", "3": "D"}

    kq = cham_diem_quiz(cau_hoi_mau, bai_nop_mau)
    sql, params = tao_cau_lenh_luu_diem(quiz_id=1, student_id=2, diem=kq["diem"])
    print("Ket qua cham:", kq["so_cau_dung"], "/", kq["tong_cau"], "-> Diem:", kq["diem"])
    print("SQL:", sql)
    print("Params:", params)
