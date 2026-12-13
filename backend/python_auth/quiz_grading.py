import pyodbc


def _parse_positive_int(value):
    """Chuyển giá trị sang số nguyên dương (> 0); từ chối bool hoặc giá trị <= 0."""
    if isinstance(value, bool) or value is None:
        raise ValueError("Giá trị ID không hợp lệ.")
    if isinstance(value, int):
        parsed = value
    elif isinstance(value, str) and value.strip():
        parsed = int(value.strip())
    else:
        raise ValueError("Giá trị ID phải là số nguyên.")

    if parsed <= 0:
        raise ValueError("ID phải là số nguyên dương.")
    return parsed


def lay_danh_sach_cau_hoi(conn, quiz_id: int):
    """Truy vấn danh sách câu hỏi và đáp án đúng theo quiz_id."""
    ma_quiz = _parse_positive_int(quiz_id)
    cursor = conn.cursor()
    try:
        cursor.execute(
            "SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ?",
            (ma_quiz,),
        )
        rows = cursor.fetchall()
        return [
            {"id": int(row[0]), "correct_option": str(row[1]).strip().upper()}
            for row in rows
        ]
    finally:
        cursor.close()


def cham_diem_quiz(danh_sach_cau_hoi, dap_an_sinh_vien):
    """So khớp đáp án sinh viên với đáp án đúng và tính điểm thang 10 (làm tròn 2 chữ số)."""
    tong_cau = len(danh_sach_cau_hoi)
    if tong_cau == 0:
        return {"so_cau_dung": 0, "tong_cau": 0, "diem": 0.0, "chi_tiet": []}

    dap_an_an_toan = dap_an_sinh_vien if isinstance(dap_an_sinh_vien, dict) else {}
    # Hỗ trợ cả key dạng int (1) hoặc str ("1") từ JSON request
    dap_an_chuan_hoa = {}
    for k, v in dap_an_an_toan.items():
        if isinstance(k, bool):
            continue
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
    """Tạo câu lệnh SQL và tham số lưu điểm vào bảng quiz_submissions."""
    ma_quiz = _parse_positive_int(quiz_id)
    ma_sinh_vien = _parse_positive_int(student_id)
    sql = "INSERT INTO quiz_submissions (quiz_id, student_id, score) VALUES (?, ?, ?)"
    params = (ma_quiz, ma_sinh_vien, float(diem))
    return sql, params


def cham_va_luu_quiz(conn, payload: dict):
    """Kiểm tra đầu vào, chấm điểm quiz và lưu kết quả vào DB có commit/rollback."""
    if not isinstance(payload, dict):
        return {"error": "Dữ liệu gửi lên phải là đối tượng JSON hợp lệ."}, 400

    quiz_id = payload.get("quiz_id")
    student_id = payload.get("student_id")
    answers = payload.get("answers")

    if quiz_id is None or student_id is None:
        return {"error": "Vui lòng nhập đầy đủ quiz_id và student_id."}, 400

    if not isinstance(answers, dict):
        return {"error": "Trường answers phải là đối tượng mapping question_id -> đáp án."}, 400

    cursor = None
    try:
        ma_quiz = _parse_positive_int(quiz_id)
        ma_sinh_vien = _parse_positive_int(student_id)

        danh_sach_cau_hoi = lay_danh_sach_cau_hoi(conn, ma_quiz)
        if not danh_sach_cau_hoi:
            return {"error": "Không tìm thấy câu hỏi nào cho quiz_id này."}, 404

        ket_qua = cham_diem_quiz(danh_sach_cau_hoi, answers)
        sql, params = tao_cau_lenh_luu_diem(ma_quiz, ma_sinh_vien, ket_qua["diem"])

        cursor = conn.cursor()
        cursor.execute(sql, params)
        conn.commit()

        return {
            "message": "Chấm điểm và lưu kết quả thành công.",
            "quiz_id": ma_quiz,
            "student_id": ma_sinh_vien,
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
