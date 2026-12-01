USE mini_lms_db;

-- 1. Tạo tài khoản mẫu (admin, instructor, student)
-- Lưu ý: password_hash dưới đây là chuỗi mẫu để test DB; khi gọi API login thật qua bcrypt,
-- bạn có thể đăng ký tài khoản mới qua /api/auth/register hoặc cập nhật hash bcrypt tương ứng.
INSERT INTO users (id, full_name, email, password_hash, role) VALUES
(1, 'Quản Trị Hệ Thống', 'admin@minilms.edu.vn', '$2b$10$AdminSampleHashForSeedTestingOnly0001', 'admin'),
(2, 'ThS. Nguyễn Minh Khoa', 'instructor1@minilms.edu.vn', '$2b$10$InstructorSampleHashForSeedTesting0002', 'instructor'),
(3, 'Trần Thị Cẩm Nhung', 'student1@minilms.edu.vn', '$2b$10$StudentSampleHashForSeedTesting0003', 'student'),
(4, 'Lê Hoàng Nam', 'student2@minilms.edu.vn', '$2b$10$StudentSampleHashForSeedTesting0004', 'student');

-- 2. Tạo khóa học mẫu (gắn với instructor_id = 2)
INSERT INTO courses (id, title, description, instructor_id) VALUES
(1, 'Nhập Môn Cơ Sở Dữ Liệu & SQL', 'Làm quen với mô hình quan hệ, thiết kế bảng, khóa ngoại và truy vấn SQL cơ bản.', 2),
(2, 'Phát Triển Ứng Dụng Web Cơ Bản', 'Nắm vững cấu trúc ứng dụng web, REST API, xác thực người dùng và luồng làm việc nhóm.', 2);

-- 3. Tạo bài học mẫu theo thứ tự order_index
INSERT INTO lessons (id, course_id, title, content, order_index) VALUES
(1, 1, 'Bài 1: Tổng quan về Cơ sở dữ liệu quan hệ', 'Cơ sở dữ liệu quan hệ tổ chức dữ liệu thành các bảng có quan hệ với nhau thông qua khóa chính (PRIMARY KEY) và khóa ngoại (FOREIGN KEY).', 1),
(2, 1, 'Bài 2: Câu lệnh SELECT, INSERT và ràng buộc dữ liệu', 'Thực hành truy vấn dữ liệu, thêm bản ghi mới và kiểm soát tính toàn vẹn dữ liệu trong bảng.', 2),
(3, 2, 'Bài 1: Kiến trúc Client - Server và HTTP', 'Tìm hiểu cách trình duyệt/client gửi request tới server, xử lý trạng thái HTTP và định dạng dữ liệu JSON.', 1),
(4, 2, 'Bài 2: Xác thực người dùng và phân quyền vai trò', 'Phân biệt vai trò student, instructor và admin cùng các luồng kiểm soát quyền truy cập.', 2);

-- 4. Tạo dữ liệu đăng ký khóa học mẫu (chú ý UNIQUE KEY uq_user_course)
INSERT INTO enrollments (id, user_id, course_id) VALUES
(1, 3, 1),
(2, 3, 2),
(3, 4, 1);

-- 5. Tạo bài kiểm tra (quiz) cho khóa học
INSERT INTO quizzes (id, course_id, title) VALUES
(1, 1, 'Kiểm tra nhanh Chương 1 - Cơ sở dữ liệu'),
(2, 2, 'Kiểm tra nhanh Chương 1 - Nền tảng Web');

-- 6. Tạo câu hỏi trắc nghiệm (correct_option thuộc ENUM('A','B','C','D'))
INSERT INTO quiz_questions (id, quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES
(1, 1, 'Thành phần nào dùng để liên kết dữ liệu giữa hai bảng trong CSDL quan hệ?', 'Primary Key', 'Foreign Key', 'Index', 'View', 'B'),
(2, 1, 'Ràng buộc UNIQUE trong bảng enrollments giúp ngăn chặn điều gì?', 'Xóa khóa học', 'Đăng ký trùng một khóa học của cùng một người dùng', 'Đổi tên khóa học', 'Xem danh sách bài học', 'B'),
(3, 1, 'Câu lệnh SQL nào dùng để thêm dữ liệu mới vào bảng?', 'UPDATE', 'DELETE', 'INSERT INTO', 'SELECT', 'C'),
(4, 2, 'Vai trò nào trong hệ thống có quyền tạo khóa học giảng dạy?', 'student', 'guest', 'instructor', 'viewer', 'C'),
(5, 2, 'Khi nộp bài trắc nghiệm (US08), hệ thống cần thực hiện chức năng nào?', 'Tự động tính điểm và lưu kết quả', 'Xóa toàn bộ câu hỏi', 'Đổi mật khẩu người dùng', 'Ẩn danh sách khóa học', 'A');

-- 7. Tạo dữ liệu nộp bài kiểm tra mẫu
INSERT INTO quiz_submissions (id, quiz_id, student_id, score) VALUES
(1, 1, 3, 6.67),
(2, 1, 4, 10.00);