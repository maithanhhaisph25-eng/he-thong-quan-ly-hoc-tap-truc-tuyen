def cham_diem_quiz(danh_sach_cau_hoi, dap_an_sinh_vien):
    tong_cau = len(danh_sach_cau_hoi)
    if tong_cau == 0:
        return {"so_cau_dung": 0, "tong_cau": 0, "diem": 0.0}

    dap_an_an_toan = dap_an_sinh_vien if isinstance(dap_an_sinh_vien, dict) else {}
    so_cau_dung = 0

    for cau_hoi in danh_sach_cau_hoi:
        ma_cau = cau_hoi.get("id")
        dap_an_dung = str(cau_hoi.get("correct_option", "")).strip().upper()
        lua_chon_raw = dap_an_an_toan.get(ma_cau)
        lua_chon = str(lua_chon_raw).strip().upper() if lua_chon_raw is not None else None

        if lua_chon and lua_chon == dap_an_dung:
            so_cau_dung += 1

    diem = round((so_cau_dung / tong_cau) * 10, 2)
    return {
        "so_cau_dung": so_cau_dung,
        "tong_cau": tong_cau,
        "diem": diem,
    }


def tao_cau_lenh_luu_diem(quiz_id, student_id, diem):
    sql = "INSERT INTO quiz_submissions (quiz_id, student_id, score) VALUES (?, ?, ?)"
    params = (quiz_id, student_id, diem)
    return sql, params


def luu_ket_qua_quiz(conn, quiz_id, student_id, diem):
    sql, params = tao_cau_lenh_luu_diem(quiz_id, student_id, diem)
    cursor = conn.cursor()
    cursor.execute(sql, params)
    conn.commit()
    return {
        "quiz_id": quiz_id,
        "student_id": student_id,
        "score": diem,
    }


if __name__ == "__main__":
    cau_hoi_mau = [
        {"id": 1, "correct_option": "A"},
        {"id": 2, "correct_option": "C"},
        {"id": 3, "correct_option": "B"},
        {"id": 4, "correct_option": "D"},
    ]
    bai_nop_mau = {1: "a", 2: "C", 3: "D"}

    ket_qua = cham_diem_quiz(cau_hoi_mau, bai_nop_mau)
    sql, params = tao_cau_lenh_luu_diem(quiz_id=1, student_id=2, diem=ket_qua["diem"])

    print("Ket qua cham:", ket_qua)
    print("SQL Server:", sql)
    print("Tham so:", params)
