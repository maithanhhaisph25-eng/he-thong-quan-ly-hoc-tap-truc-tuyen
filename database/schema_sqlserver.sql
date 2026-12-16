IF DB_ID(N'mini_lms_db') IS NULL
BEGIN
    CREATE DATABASE mini_lms_db;
END;
GO

USE mini_lms_db;
GO

IF OBJECT_ID(N'dbo.quiz_submissions', N'U') IS NOT NULL DROP TABLE dbo.quiz_submissions;
IF OBJECT_ID(N'dbo.quiz_questions', N'U') IS NOT NULL DROP TABLE dbo.quiz_questions;
IF OBJECT_ID(N'dbo.quizzes', N'U') IS NOT NULL DROP TABLE dbo.quizzes;
IF OBJECT_ID(N'dbo.enrollments', N'U') IS NOT NULL DROP TABLE dbo.enrollments;
IF OBJECT_ID(N'dbo.lessons', N'U') IS NOT NULL DROP TABLE dbo.lessons;
IF OBJECT_ID(N'dbo.courses', N'U') IS NOT NULL DROP TABLE dbo.courses;
IF OBJECT_ID(N'dbo.users', N'U') IS NOT NULL DROP TABLE dbo.users;
GO

CREATE TABLE dbo.users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    full_name NVARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin')),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.courses (
    id INT IDENTITY(1,1) PRIMARY KEY,
    title NVARCHAR(200) NOT NULL,
    description NVARCHAR(MAX) NULL,
    instructor_id INT NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_courses_users FOREIGN KEY (instructor_id) REFERENCES dbo.users(id) ON DELETE CASCADE
);

CREATE TABLE dbo.lessons (
    id INT IDENTITY(1,1) PRIMARY KEY,
    course_id INT NOT NULL,
    title NVARCHAR(200) NOT NULL,
    content NVARCHAR(MAX) NULL,
    order_index INT NOT NULL DEFAULT 1,
    CONSTRAINT FK_lessons_courses FOREIGN KEY (course_id) REFERENCES dbo.courses(id) ON DELETE CASCADE
);

CREATE TABLE dbo.enrollments (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    enrolled_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT UQ_user_course UNIQUE (user_id, course_id),
    CONSTRAINT FK_enrollments_users FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE CASCADE,
    CONSTRAINT FK_enrollments_courses FOREIGN KEY (course_id) REFERENCES dbo.courses(id) ON DELETE NO ACTION
);

CREATE TABLE dbo.quizzes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    course_id INT NOT NULL,
    title NVARCHAR(200) NOT NULL,
    CONSTRAINT FK_quizzes_courses FOREIGN KEY (course_id) REFERENCES dbo.courses(id) ON DELETE CASCADE
);

CREATE TABLE dbo.quiz_questions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_text NVARCHAR(MAX) NOT NULL,
    option_a NVARCHAR(255) NOT NULL,
    option_b NVARCHAR(255) NOT NULL,
    option_c NVARCHAR(255) NOT NULL,
    option_d NVARCHAR(255) NOT NULL,
    correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
    CONSTRAINT FK_quiz_questions_quizzes FOREIGN KEY (quiz_id) REFERENCES dbo.quizzes(id) ON DELETE CASCADE
);

CREATE TABLE dbo.quiz_submissions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    quiz_id INT NOT NULL,
    student_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL DEFAULT 0,
    submitted_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_quiz_submissions_quizzes FOREIGN KEY (quiz_id) REFERENCES dbo.quizzes(id) ON DELETE NO ACTION,
    CONSTRAINT FK_quiz_submissions_users FOREIGN KEY (student_id) REFERENCES dbo.users(id) ON DELETE CASCADE
);
GO
