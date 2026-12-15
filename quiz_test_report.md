# Báo cáo kiểm thử luồng Quiz (US08 / HTQLHTTP-16)

## 1. Môi trường & phạm vi kiểm thử
- **Nhánh:** `feat/quiz-auto-grading-htqlhttp-16`
- **Máy chạy hiện tại:** `DESKTOP-0UDK67P` (Windows Application Control chặn nạp DLL của `pyodbc` khi import trực tiếp `app.py` / `quiz_grading.py`).
- **CSDL SQL Server (`mini_lms_db`):** Đã tạo schema qua `database/schema_sqlserver.sql` (đã xử lý `ON DELETE NO ACTION` tránh lỗi đa đường cascade), nạp dữ liệu mẫu qua `database/seed_sqlserver.sql` (đủ 7 bảng, 5 câu hỏi quiz, 2 bản ghi nộp bài mẫu) và kiểm chứng truy vấn thành công.
- **Đã kiểm tra:** Logic thuần `cham_diem_quiz` qua trích xuất hàm bằng `ast` cho `TC01`–`TC05`.
- **Chờ chạy tích hợp DB thật:** `TC06`, `TC07` và luồng lưu `quiz_submissions` qua `POST /api/quiz/submit` trên môi trường không bị chặn `pyodbc` và có CSDL chạy thật.

## 2. Bảng ghi nhận kết quả test

| Mã TC | Mô tả tình huống | Môi trường | Kết quả thực tế | Trạng thái | Ghi chú / Hướng xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC01** | Làm đúng 100% (4/4 câu) | Logic `cham_diem_quiz` | `so_cau_dung: 4`, `tong_cau: 4`, `diem: 10.0` | **Đạt** | Chấm đúng tối đa thang 10 |
| **TC02** | Làm đúng 1 phần + chữ thường (`"c"`) | Logic `cham_diem_quiz` | `so_cau_dung: 2`, `tong_cau: 4`, `diem: 5.0` | **Đạt** | Chuẩn hóa hoa/thường hoạt động đúng |
| **TC03** | Làm sai toàn bộ | Logic `cham_diem_quiz` | `so_cau_dung: 0`, `tong_cau: 4`, `diem: 0.0` | **Đạt** | Tính điểm sai toàn bộ đúng |
| **TC04** | Nộp bài rỗng (`{}`) | Logic `cham_diem_quiz` | `so_cau_dung: 0`, `tong_cau: 4`, `diem: 0.0`, `selected: None` | **Đạt** | Không lỗi khi chưa chọn đáp án |
| **TC05** | Gửi dư ID câu hỏi (`"999"`) | Logic `cham_diem_quiz` | `so_cau_dung: 1`, `tong_cau: 4`, `diem: 2.5` | **Đạt** | Bỏ qua ID câu hỏi không thuộc quiz |
| **TC06** | Thiếu trường bắt buộc (`quiz_id` / `student_id`) | API / `test_quiz_grading.py` | Chưa chạy trên máy này | **Chờ tích hợp** | Bị chặn DLL `pyodbc` trên máy hiện tại |
| **TC07** | `quiz_id` không tồn tại | API / `test_quiz_grading.py` | Chưa chạy trên máy này | **Chờ tích hợp** | Cần chạy trên máy không chặn `pyodbc` |
