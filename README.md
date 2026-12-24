# Hệ thống Quản lý Học tập Trực tuyến (Mini LMS)

Dự án xây dựng nền tảng học tập trực tuyến hỗ trợ Giảng viên quản lý khóa học, bài giảng, tạo bài kiểm tra trắc nghiệm (Quiz) và hỗ trợ Sinh viên học tập, làm bài kiểm tra trực tuyến với tính năng tự động chấm điểm.

---

## 👥 Thành viên nhóm (5 thành viên)

| STT | Họ và Tên | Mã sinh viên | Vai trò | Tài khoản GitHub |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Mai Thanh Hải | 25S1020029 | Nhóm trưởng / Scrum Master / Fullstack |maithanhhaisph25@gmail.com |
| 2 | Trần Huỳnh Minh Thảo | 25S1020100 |Thành viên | minhthao20061002@gmail.com |
| 3 | Nguyễn Ngọc Nhật Quỳnh | 25S1020090 |Thành viên|nguyenquynh060606@gmail.com |
| 4 | Bùi Thị Bích Hợp | 25S1020041 | Thành viên | buihop19092007@gmail.com |
| 5 | Trần Thị Cẩm Nhung | 25S1080029 | Thành viên | tcamnhung93@gmail.com|

---

## 🔗 Liên kết quản lý dự án
- **Jira Board:** [Link Jira Space của nhóm](https://maithanhhaisph25.atlassian.net/jira/software/projects/HTQLHTTT/boards/3)

---

## Công nghệ sử dụng
- **Giao diện:** React 18, Vite, React Router
- **API khóa học và bài học:** Node.js, Express (dữ liệu lưu ở `backend/data/courses.json`)
- **API tài khoản và chấm quiz:** Python, Flask
- **Cơ sở dữ liệu:** SQL Server
- **Quản lý:** Git, GitHub, Jira

## Cách cài đặt và chạy

Cần có Node.js, Python 3, SQL Server và ODBC Driver 17 for SQL Server.

**1. Database:** mở `database/schema_sqlserver.sql` trong SSMS và chạy, sau đó chạy `database/seed_sqlserver.sql` nếu cần dữ liệu mẫu. Lưu ý: script schema xóa và tạo lại bảng. Python kết nối bằng Windows Authentication.

**2. Mở 3 cửa sổ Git Bash tại thư mục dự án**, mỗi cửa sổ chạy một máy chủ:

```bash
# API khóa học (cổng 5000)
cd backend && npm install && node server.js
```

```bash
# API tài khoản và quiz (cổng 5001)
cd backend/python_auth
py -m pip install flask flask-cors pyodbc bcrypt pyjwt python-dotenv
AUTH_PORT=5001 py app.py
```

```bash
# Giao diện (cổng 5173)
cd frontend && npm install && npm run dev
```

**3.** Mở http://localhost:5173. Nếu chưa có SQL Server, có thể dùng nút **Vào chế độ demo** ở trang đăng nhập (không kiểm tra tài khoản).

Trên Windows, nếu đường dẫn thư mục có ký tự `&` làm lệnh `npm run dev` lỗi, dùng `node node_modules/vite/bin/vite.js`.

---

## Phạm vi chức năng chính (Product Backlog)

### Epic 01: Xác thực & Phân quyền
- **US01:** Đăng ký và Đăng nhập hệ thống (Sinh viên, Giảng viên, Admin)
- **US02:** Phân quyền truy cập chức năng theo vai trò người dùng

### Epic 02: Quản lý Khóa học & Bài học
- **US03:** Giảng viên tạo, sửa, xóa khóa học
- **US04:** Giảng viên thêm, sửa, xóa bài học (video/tài liệu) vào khóa học
- **US05:** Sinh viên xem danh sách khóa học, đăng ký tham gia và học bài

### Epic 03: Quiz & Tự động chấm điểm
- **US06:** Giảng viên tạo bài Quiz trắc nghiệm gắn với khóa học/bài học
- **US07:** Sinh viên làm bài Quiz trực tuyến có tính giờ
- **US08:** Hệ thống tự động chấm điểm và lưu kết quả sau khi nộp bài

---

## 📄 Tài liệu phân tích & thiết kế (Sprint 0)
- **Báo cáo kiểm tra tính thống nhất tài liệu:** [docs/consistency-audit.md](./docs/consistency-audit.md)
- **Đặc tả Luồng người dùng (User Flow) & Giao diện (UI):** [docs/user-flow-and-ui.md](./docs/user-flow-and-ui.md)

---

## 🔄 Quy ước làm việc (Git & Jira)
- **Nhánh Git:** Đẩy code và tài liệu lên nhánh `develop` (không sửa trực tiếp nhánh `main`).
- **Jira Board:** Khi bắt đầu làm task, chuyển trạng thái từ `To Do` sang `In Progress`; khi hoàn thành, chuyển sang `Done`.

---

## 📂 Cấu trúc thư mục
- `frontend/`: giao diện React.
- `backend/`: API Node.js; `backend/python_auth/`: API Flask.
- `database/`: script tạo bảng và dữ liệu mẫu.
- `docs/`: tài liệu phân tích, thiết kế.
