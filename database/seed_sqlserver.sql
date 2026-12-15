USE mini_lms_db;
GO

SET IDENTITY_INSERT dbo.users ON;
INSERT INTO dbo.users (id, full_name, email, password_hash, role) VALUES
(1, N'Quản Trị Hệ Thống', 'admin@minilms.edu.vn', '$2b$10$AdminSampleHashForSeedTestingOnly0001', 'admin'),
(2, N'ThS. Nguyễn Minh Khoa', 'instructor1@minilms.edu.vn', '$2b$10$InstructorSampleHashForSeedTestingOnly0002', 'instructor'),
(3, N'Trần Thị Cẩm Nhung', 'student1@minilms.edu.vn', '$2b$10$StudentSampleHashForSeedTestingOnly0003', 'student'),
(4, N'Lê Hoàng Nam', 'student2@minilms.edu.vn', '$2b$10$StudentSampleHashForSeedTestingOnly0004', 'student');
SET IDENTITY_INSERT dbo.users OFF;

SET IDENTITY_INSERT dbo.courses ON;
INSERT INTO dbo.courses (id, title, description, instructor_id) VALUES
(1, N'Nhập Môn Cơ Sở Dữ Liệu & SQL', N'Làm quen với mô hình quan hệ, thiết kế bảng, khóa ngoại và truy vấn SQL cơ bản.', 2),
(2, N'Phát Triển Ứng Dụng Web Cơ Bản', N'Nắm vững cấu trúc ứng dụng web, REST API, xác thực người dùng và luồng làm việc nhóm.', 2);
SET IDENTITY_INSERT dbo.courses OFF;

SET IDENTITY_INSERT dbo.lessons ON;
INSERT INTO dbo.lessons (id, course_id, title, content, order_index) VALUES
(1, 1, N'Bài 1: Tổng quan về Cơ sở dữ liệu quan hệ', N'Cơ sở dữ liệu quan hệ tổ chức dữ liệu thành các bảng có quan hệ với nhau qua khóa chính và khóa ngoại.', 1),
(2, 1, N'Bài 2: Câu lệnh SELECT, INSERT và ràng buộc dữ liệu', N'Thực hành truy vấn dữ liệu, thêm bản ghi mới và kiểm soát tính toàn vẹn dữ liệu.', 2),
(3, 2, N'Bài 1: Kiến trúc Client - Server và HTTP', N'Tìm hiểu cách client gửi request tới server, trạng thái HTTP và định dạng JSON.', 1),
(4, 2, N'Bài 2: Xác thực người dùng và phân quyền vai trò', N'Phân biệt vai trò student, instructor và admin cùng luồng kiểm soát quyền.', 2);
SET IDENTITY_INSERT dbo.lessons OFF;

SET IDENTITY_INSERT dbo.enrollments ON;
INSERT INTO dbo.enrollments (id, user_id, course_id) VALUES
(1, 3, 1),
(2, 3, 2),
(3, 4, 1);
SET IDENTITY_INSERT dbo.enrollments OFF;

SET IDENTITY_INSERT dbo.quizzes ON;
INSERT INTO dbo.quizzes (id, course_id, title) VALUES
(1, 1, N'Kiểm tra nhanh Chương 1 - Cơ sở dữ liệu'),
(2, 2, N'Kiểm tra nhanh Chương 1 - Nền tảng Web');
SET IDENTITY_INSERT dbo.quizzes OFF;

SET IDENTITY_INSERT dbo.quiz_questions ON;
INSERT INTO dbo.quiz_questions (id, quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES
(1, 1, N'Thành phần nào dùng để liên kết dữ liệu giữa hai bảng trong CSDL quan hệ?', N'Primary Key', N'Foreign Key', N'Index', N'View', 'B'),
(2, 1, N'Ràng buộc UNIQUE trong bảng enrollments giúp ngăn chặn điều gì?', N'Xóa khóa học', N'Đăng ký trùng một khóa học của cùng một người dùng', N'Đổi tên khóa học', N'Xem danh sách bài học', 'B'),
(3, 1, N'Câu lệnh SQL nào dùng để thêm dữ liệu mới vào bảng?', N'UPDATE', N'DELETE', N'INSERT INTO', N'SELECT', 'C'),
(4, 2, N'Vai trò nào trong hệ thống có quyền tạo khóa học giảng dạy?', N'student', N'guest', N'instructor', 'viewer', 'C'),
(5, 2, N'Khi nộp bài trắc nghiệm (US08), hệ thống cần thực hiện chức năng nào?', N'Tự động tính điểm và lưu kết quả', N'Xóa toàn bộ câu hỏi', N'Đổi mật khẩu người dùng', N'Ẩn danh sách khóa học', 'A');
SET IDENTITY_INSERT dbo.quiz_questions OFF;

SET IDENTITY_INSERT dbo.quiz_submissions ON;
INSERT INTO dbo.quiz_submissions (id, quiz_id, student_id, score) VALUES
(1, 1, 3, 6.67),
(2, 1, 4, 10.00);
SET IDENTITY_INSERT dbo.quiz_submissions OFF;
GO
