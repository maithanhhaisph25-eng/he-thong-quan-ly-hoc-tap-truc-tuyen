# Kịch Bản Kiểm Thử (Test Cases) - Sprint 1
**Dự án:** Hệ thống Quản lý Học tập Trực tuyến (Mini LMS)  
**Người thực hiện:** Trần Thị Cẩm Nhung (QA & Database Seeding)  
**Cơ sở dữ liệu tham chiếu:** `database/schema.sql` & `database/seed.sql`

---

## 1. Quản lý Tài khoản & Phân quyền (Authentication & Roles)

| Mã TC | Chức năng | Các bước thực hiện | Dữ liệu đầu vào | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Đăng ký tài khoản mới (`student`) | 1. Gửi request `POST /api/auth/register`<br>2. Nhập đầy đủ `full_name`, `email`, `password` (không truyền `role`) | `email`: `newstudent@minilms.edu.vn`<br>`password`: `123456` | Trả về HTTP `201`, tạo bản ghi mới trong bảng `users` với `role = 'student'` và mật khẩu đã mã hóa (`password_hash`). | Pending |
| **TC-02** | Đăng ký trùng email | 1. Gửi request `POST /api/auth/register` với email đã tồn tại trong `seed.sql` | `email`: `student1@minilms.edu.vn` | Trả về lỗi HTTP `400` hoặc `409` (vi phạm ràng buộc `UNIQUE` cột `email`), không tạo bản ghi trùng. | Pending |
| **TC-03** | Đăng nhập thành công | 1. Gửi request `POST /api/auth/login` với tài khoản hợp lệ đã đăng ký | `email` & `password` hợp lệ | Trả về HTTP `200`, kèm token xác thực và thông tin `id`, `full_name`, `role`. | Pending |
| **TC-04** | Đăng nhập sai mật khẩu | 1. Gửi request `POST /api/auth/login` với email đúng nhưng sai mật khẩu | `email`: `student1@minilms.edu.vn`<br>`password`: `wrongpass` | Trả về lỗi HTTP `401 Unauthorized`, thông báo sai thông tin đăng nhập. | Pending |
| **TC-05** | Kiểm tra phân quyền tạo khóa học | 1. Đăng nhập bằng tài khoản `student` (`id = 3`)<br>2. Gọi API `POST /api/courses` để tạo khóa học | Token của `student1@minilms.edu.vn` | Trả về lỗi HTTP `403 Forbidden`, chỉ `instructor` hoặc `admin` mới được phép tạo khóa học. | Pending |

---

## 2. Quản lý Khóa học, Bài học & Ghi danh (Courses, Lessons & Enrollments)

| Mã TC | Chức năng | Các bước thực hiện | Dữ liệu đầu vào | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-06** | Xem danh sách khóa học | 1. Gọi API `GET /api/courses` | Không yêu cầu tham số | Trả về HTTP `200` cùng danh sách 2 khóa học mẫu từ `seed.sql` kèm thông tin giảng viên (`instructor_id = 2`). | Pending |
| **TC-07** | Giảng viên tạo khóa học mới | 1. Đăng nhập bằng `instructor` (`id = 2`)<br>2. Gửi `POST /api/courses` với `title` và `description` | `title`: `Cấu Trúc Dữ Liệu & Giải Thuật`<br>`instructor_id`: `2` | Trả về HTTP `201`, lưu thành công khóa học mới vào bảng `courses`. | Pending |
| **TC-08** | Xem danh sách bài học theo thứ tự | 1. Gọi API lấy chi tiết bài học của khóa học `id = 1` | `course_id = 1` | Trả về đầy đủ các bài học trong bảng `lessons` sắp xếp tăng dần theo `order_index` (`1`, `2`). | Pending |
| **TC-09** | Sinh viên đăng ký khóa học hợp lệ | 1. Đăng nhập bằng `student` (`id = 4` - Lê Hoàng Nam)<br>2. Gửi yêu cầu ghi danh vào khóa học `id = 2` | `user_id = 4`, `course_id = 2` | Trả về HTTP `201`, thêm mới 1 bản ghi vào bảng `enrollments`. | Pending |
| **TC-10** | Ngăn chặn đăng ký trùng khóa học | 1. Đăng nhập bằng `student` (`id = 3` - Trần Thị Cẩm Nhung)<br>2. Gửi yêu cầu ghi danh lại vào khóa học `id = 1` (đã có trong `seed.sql`) | `user_id = 3`, `course_id = 1` | Hệ thống từ chối ghi danh trùng (bắt lỗi `UNIQUE KEY uq_user_course`), trả về HTTP `400` hoặc `409`. | Pending |

---

## 3. Làm Bài Trắc Nghiệm & Tự Động Chấm Điểm (Quizzes & Submissions)

| Mã TC | Chức năng | Các bước thực hiện | Dữ liệu đầu vào | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-11** | Lấy danh sách câu hỏi trắc nghiệm | 1. Gọi API lấy đề thi của `quiz_id = 1` | `quiz_id = 1` | Trả về 3 câu hỏi (`id = 1, 2, 3`) cùng 4 phương án `option_a`..`option_d` (không lộ `correct_option` cho sinh viên). | Pending |
| **TC-12** | Nộp bài đúng 100% câu hỏi | 1. Đăng nhập `student` (`id = 3`)<br>2. Nộp đáp án khớp toàn bộ `correct_option` của `quiz_id = 1` | Câu 1: `B`, Câu 2: `B`, Câu 3: `C` | Hệ thống tự động chấm `score = 10.00`, lưu bản ghi vào bảng `quiz_submissions` và trả về điểm số. | Pending |
| **TC-13** | Nộp bài đúng một phần | 1. Đăng nhập `student` (`id = 3`)<br>2. Nộp 2 câu đúng, 1 câu sai cho `quiz_id = 1` | Câu 1: `B`, Câu 2: `A`, Câu 3: `C` | Hệ thống tính đúng tỷ lệ điểm (`score = 6.67`) và lưu vào `quiz_submissions`. | Pending |
| **TC-14** | Nộp bài sai toàn bộ hoặc bỏ trống | 1. Đăng nhập `student` (`id = 4`)<br>2. Nộp đáp án sai hết cho `quiz_id = 1` | Câu 1: `A`, Câu 2: `A`, Câu 3: `A` | Hệ thống chấm `score = 0.00`, không gây lỗi chia cho 0 hay lỗi kiểu dữ liệu `DECIMAL(5,2)`. | Pending |
---

### Tổng hợp tiến độ kiểm thử RBAC (HTQLHTTP-36)

- **Tổng số test case:** 8 (`TC-15` – `TC-22`)
- **Pass:** 0 | **Fail:** 0 | **Pending:** 8

| Vai trò | Phạm vi kiểm tra chính | Mã TC liên quan |
| :--- | :--- | :--- |
| **Chưa xác thực / Token sai** | Bị từ chối truy cập API bảo vệ (`401`) | `TC-15` |
| **Student** | Xem thông tin cá nhân, bị chặn API/route/thao tác quyền cao (`403` / `ProtectedRoute`), chỉ học & làm quiz | `TC-16`, `TC-18` – `TC-22` |
| **Instructor & Admin** | Xác thực vai trò, truy cập route/chức năng được cấp quyền, quản lý khóa học/bài học/quiz | `TC-16`, `TC-17`, `TC-19` – `TC-22` |

## 4. Kiểm Thử Phân Quyền Theo Vai Trò - US02 (RBAC: Student, Instructor, Admin)

| Mã TC | Chức năng | Các bước thực hiện | Dữ liệu đầu vào | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-15** | Truy cập API bảo vệ khi thiếu hoặc sai token | 1. Gọi `GET /api/auth/me` không kèm header `Authorization`<br>2. Gọi lại với token giả/hết hạn | Header `Authorization` rỗng hoặc `Bearer invalid_token` | Trả về lỗi HTTP `401`, từ chối truy cập và báo lỗi xác thực rõ ràng. | Pending |
| **TC-16** | Kiểm tra thông tin & vai trò qua `/api/auth/me` | 1. Đăng nhập lần lượt bằng tài khoản `student`, `instructor`, `admin`<br>2. Gửi `GET /api/auth/me` kèm Bearer token tương ứng | Token của từng vai trò (`student`, `instructor`, `admin`) | Trả về HTTP `200` kèm payload chứa đúng `role` của tài khoản đang đăng nhập. | Pending |
| **TC-17** | Phân quyền API cho `instructor` và `admin` | 1. Dùng token của `instructor` gọi route dành cho `instructor`/`admin`<br>2. Dùng token của `admin` gọi cùng route | Token `instructor` & token `admin` | Cả hai đều được phép truy cập (HTTP `200` hoặc mã hợp lệ của chức năng), không bị `403`. | Pending |
| **TC-18** | Chặn quyền API khi sai vai trò (`403`) | 1. Đăng nhập bằng `student`<br>2. Gọi API chỉ dành cho `instructor`/`admin` | Token của tài khoản `student` | Trả về HTTP `403 Forbidden`, thông báo không có quyền truy cập chức năng. | Pending |
| **TC-19** | Ẩn/hiện menu & nút chức năng theo vai trò trên UI | 1. Đăng nhập lần lượt `student`, `instructor`, `admin`<br>2. Quan sát menu điều hướng & các nút chức năng trên trang chủ/hệ thống | 3 tài khoản thuộc 3 vai trò (`student`, `instructor`, `admin`) | Giao diện hiển thị đúng menu/nút theo quyền của từng vai trò; `student` không thấy nút quản trị/tạo nội dung bị hạn chế. | Pending |
| **TC-20** | Bảo vệ route khi truy cập trực tiếp URL | 1. Đăng nhập bằng `student`<br>2. Gõ trực tiếp đường dẫn route dành cho `instructor`/`admin` trên thanh địa chỉ | URL route được bảo vệ (ví dụ trang tạo khóa học / tạo quiz) | Bị chặn bởi `ProtectedRoute`, chuyển hướng an toàn hoặc hiển thị thông báo không đủ quyền. | Pending |
| **TC-21** | Phân quyền trang Khóa học & Học bài | 1. Kiểm tra thao tác trên trang chi tiết khóa học và trang học bài với `student` và `instructor`/`admin` | Tài khoản `student` và `instructor`/`admin` | `student` chỉ học/xem nội dung được phép; các thao tác quản lý/chỉnh sửa chỉ mở cho vai trò có quyền. | Pending |
| **TC-22** | Phân quyền trang Tạo Quiz & Làm bài Quiz | 1. Kiểm tra truy cập trang tạo/sửa quiz và trang làm bài quiz với `student` và `instructor`/`admin` | Tài khoản `student` và `instructor`/`admin` | `student` chỉ vào làm bài/xem kết quả; quyền tạo/chỉnh sửa quiz chỉ dành cho vai trò được phân quyền. | Pending |