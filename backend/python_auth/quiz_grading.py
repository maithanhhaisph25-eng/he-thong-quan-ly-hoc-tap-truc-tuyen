def cham_diem_quiz(danh_sach_cau_hoi, dap_an_sinh_vien):
    tong_cau = len(danh_sach_cau_hoi)
    if tong_cau == 0:
        return {"so_cau_dung": 0, "tong_cau": 0, "diem": 0.0}

    so_cau_dung = 0
    for cau_hoi in danh_sach_cau_hoi:
        ma_cau = cau_hoi["id"]
        dap_an_dung = cau_hoi["correct_option"]
        lua_chon_raw = dap_an_sinh_vien.get(ma_cau)
        lua_chon = lua_chon_raw.strip().upper() if lua_chon_raw else None

        if lua_chon == dap_an_dung:
            so_cau_dung += 1

    diem = round((so_cau_dung / tong_cau) * 10, 2)
    return {
        "so_cau_dung": so_cau_dung,
        "tong_cau": tong_cau,
        "diem": diem,
    }


def tao_cau_lenh_luu_diem(quiz_id, student_id, diem):
    sql = "INSERT INTO quiz_submissions (quiz_id, student_id, score) VALUES (%s, %s, %s)"
    params = (quiz_id, student_id, diem)
    return sql, params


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
    print("SQL:", sql)
    print("Tham so:", params)
