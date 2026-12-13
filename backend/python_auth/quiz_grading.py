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

VALID_OPTIONS = ("A", "B", "C", "D")


def tao_bai_quiz(conn, course_id: int, title: str):
    clean_title = str(title or "").strip()
    if not clean_title:
        raise ValueError("Tiêu đề bài quiz không được để trống.")

    cid = int(course_id)
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO quizzes (course_id, title) VALUES (?, ?)",
            (cid, clean_title),
        )
        conn.commit()
        return {"course_id": cid, "title": clean_title}
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()


def them_cau_hoi_quiz(
    conn,
    quiz_id: int,
    question_text: str,
    option_a: str,
    option_b: str,
    option_c: str,
    option_d: str,
    correct_option: str,
):
    qid = int(quiz_id)
    q_text = str(question_text or "").strip()
    opts = {
        "A": str(option_a or "").strip(),
        "B": str(option_b or "").strip(),
        "C": str(option_c or "").strip(),
        "D": str(option_d or "").strip(),
    }
    ans = str(correct_option or "").strip().upper()

    if not q_text:
        raise ValueError("Nội dung câu hỏi không được để trống.")
    if not all(opts.values()):
        raise ValueError("Cần nhập đủ cả 4 phương án A, B, C, D.")
    if ans not in VALID_OPTIONS:
        raise ValueError("Đáp án đúng phải là một trong các lựa chọn: A, B, C, D.")

    cursor = conn.cursor()
    try:
        cursor.execute(
            """
            INSERT INTO quiz_questions (
                quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (qid, q_text, opts["A"], opts["B"], opts["C"], opts["D"], ans),
        )
        conn.commit()
        return {
            "quiz_id": qid,
            "question_text": q_text,
            "correct_option": ans,
        }
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()


def tao_quiz_kem_cau_hoi(conn, payload: dict):
    if not isinstance(payload, dict):
        return {"error": "Dữ liệu tạo quiz phải là một object."}, 400

    title = str(payload.get("title") or "").strip()
    course_id = payload.get("course_id")
    questions = payload.get("questions") or []

    if not title or course_id is None:
        return {"error": "Vui lòng nhập đầy đủ course_id và title."}, 400
    if not isinstance(questions, list) or len(questions) == 0:
        return {"error": "Bài quiz cần có ít nhất 1 câu hỏi trắc nghiệm."}, 400

    cursor = conn.cursor()
    try:
        cid = int(course_id)
        cursor.execute(
            "INSERT INTO quizzes (course_id, title) VALUES (?, ?)",
            (cid, title),
        )
        cursor.execute("SELECT @@IDENTITY")
        row = cursor.fetchone()
        quiz_id = int(row[0]) if row and row[0] is not None else None

        created_questions = []
        for idx, q in enumerate(questions, start=1):
            if not isinstance(q, dict):
                raise ValueError(f"Câu hỏi thứ {idx} không hợp lệ.")
            q_text = str(q.get("question_text") or "").strip()
            opts = {
                "A": str(q.get("option_a") or "").strip(),
                "B": str(q.get("option_b") or "").strip(),
                "C": str(q.get("option_c") or "").strip(),
                "D": str(q.get("option_d") or "").strip(),
            }
            ans = str(q.get("correct_option") or "").strip().upper()

            if not q_text or not all(opts.values()) or ans not in VALID_OPTIONS:
                raise ValueError(
                    f"Câu hỏi thứ {idx} thiếu nội dung, đủ 4 đáp án A-D, hoặc đáp án đúng A/B/C/D."
                )

            cursor.execute(
                """
                INSERT INTO quiz_questions (
                    quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (quiz_id, q_text, opts["A"], opts["B"], opts["C"], opts["D"], ans),
            )
            created_questions.append({"order": idx, "question_text": q_text, "correct_option": ans})

        conn.commit()
        return {
            "message": "Tạo bài quiz và danh sách câu hỏi thành công.",
            "quiz_id": quiz_id,
            "course_id": cid,
            "title": title,
            "total_questions": len(created_questions),
            "questions": created_questions,
        }, 201
    except (ValueError, TypeError) as err:
        conn.rollback()
        return {"error": str(err)}, 400
    except pyodbc.Error as err:
        conn.rollback()
        return {"error": f"Lỗi cơ sở dữ liệu khi tạo quiz: {err}"}, 500
    finally:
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

