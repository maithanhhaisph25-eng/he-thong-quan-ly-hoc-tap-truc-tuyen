# Hệ thống Quản lý Học tập Trực tuyến (Mini LMS)

## Giới thiệu

- Nhóm: 9
- Đề tài: Hệ thống quản lý học tập trực tuyến
- Mô tả: Mini LMS là website học trực tuyến quy mô nhỏ dành cho giảng viên và sinh viên. Giảng viên quản lý khóa học, bài học và câu hỏi quiz. Sinh viên tìm khóa học, đăng ký học, học bài và làm quiz.
- Công nghệ: React, Vite, Node.js (Express), Python (Flask), SQL Server
- Công cụ: VS Code, Git Bash
- Link Jira: https://maithanhhaisph25.atlassian.net/jira/software/projects/HTQLHTTT/boards/3

## Cài đặt và chạy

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

**4. Tài khoản dùng thử:** đăng ký tài khoản mới tại `/register`.

## Thành viên

| Mã SV | Họ và tên | GitHub | Email commit | Vai trò |
|---|---|---|---|---|
| 25S1020029 | Mai Thanh Hải | maithanhhaisph25-eng | maithanhhaisph25@gmail.com | Nhóm trưởng |
| 25S1020100 | Trần Huỳnh Minh Thảo | TranHuynhMinhThao | minhthao20061002@gmail.com | Thành viên |
| 25S1020090 | Nguyễn Ngọc Nhật Quỳnh | NguyenNgocNhatQuynh | nguyenquynh060606@gmail.com | Thành viên |
| 25S1020041 | Bùi Thị Bích Hợp | buihop19092007-hash | buihop19092007@gmail.com | Thành viên |
| 25S1080029 | Trần Thị Cẩm Nhung | tcamnhung93-lgtm | tcamnhung93@gmail.com | Thành viên |

## Phân công và đóng góp

| Mã SV | Họ và tên | Nhiệm vụ chính | PR tiêu biểu | Đóng góp (%) |
|---|---|---|---|---|
| 25S1020029 | Mai Thanh Hải | Trưởng nhóm; khởi tạo dự án và database; API đăng ký, đăng nhập (Flask); kiểm tra vai trò bằng JWT; logic tạo quiz, câu hỏi và unit test; quản lý câu hỏi trong bài học; lưu khóa học vào JSON; sửa lỗi điều hướng, chỉnh sửa khóa học, tên bài học rỗng; giao diện đăng nhập, đăng ký và chế độ demo; README | #11, #22, #24, #31, #35, #45, #51, #52 | 100 |
| 25S1020100 | Trần Huỳnh Minh Thảo | Sơ đồ Use Case; thêm, sửa, xóa khóa học và bài học; API bài học; hiển thị bài học từ server; đồng bộ dữ liệu; sửa lỗi xóa khóa học; trợ lý hỏi đáp; làm đẹp trang chủ, danh sách và trang học bài | #3, #15, #18, #36, #38, #42, #43, #53 | 100 |
| 25S1020090 | Nguyễn Ngọc Nhật Quỳnh | Giao diện phân quyền theo vai trò; trạng thái ghi danh và tiến độ học; làm đẹp trang danh sách, chi tiết khóa học; trang chi tiết bài học; HeroBanner; thành phần Quiz và bổ sung câu hỏi | #14, #16, #33, #47, #49, #50 | 100 |
| 25S1020041 | Bùi Thị Bích Hợp | Thiết kế luồng Quiz; kiểm tra vai trò cho thao tác quiz; chức năng sinh viên làm và nộp bài quiz | #19, #21 | 90 |
| 25S1080029 | Trần Thị Cẩm Nhung | Cập nhật tài liệu và kiểm tra tính thống nhất; test case và kiểm thử phân quyền; API nộp bài, tự động chấm điểm quiz và lưu kết quả | #1, #17, #20, #23, #27 | 100 |

Ghi chú: Không có.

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

## 🔄 Quy ước làm việc (Git & Jira)
- **Nhánh Git:** Đẩy code và tài liệu lên nhánh `develop` (không sửa trực tiếp nhánh `main`).
- **Jira Board:** Khi bắt đầu làm task, chuyển trạng thái từ `To Do` sang `In Progress`; khi hoàn thành, chuyển sang `Done`.

## 📂 Cấu trúc thư mục
- `frontend/`: giao diện React.
- `backend/`: API Node.js; `backend/python_auth/`: API Flask.
- `database/`: script tạo bảng và dữ liệu mẫu.
- `docs/`: tài liệu phân tích, thiết kế.

