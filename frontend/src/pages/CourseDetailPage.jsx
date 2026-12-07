import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function getCurrentUser() {
  try {
    const rawUser = localStorage.getItem("user");
    if (rawUser) return JSON.parse(rawUser);

    const token = localStorage.getItem("token");
    if (token && token.split(".").length === 3) {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return { email: payload.email, role: payload.role };
    }
  } catch {
    return null;
  }
  return null;
}

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);

  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  const mockCourse = {
    id: id || 1,
    title: "Nhập môn Công nghệ Phần mềm & Agile Scrum",
    instructor: "ThS. Nguyễn Văn A",
    description:
      "Khóa học trang bị kiến thức nền tảng về quy trình phát triển phần mềm, quản lý dự án với Jira và Git/GitHub.",
    lessons: [
      { id: 101, title: "Bài 1: Tổng quan về Công nghệ phần mềm", duration: "15 phút" },
      { id: 102, title: "Bài 2: Quy trình Agile & Khung làm việc Scrum", duration: "25 phút" },
      { id: 103, title: "Bài 3: Quản lý mã nguồn nhóm với Git & GitHub", duration: "30 phút" },
    ],
  };

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/courses/${id}`)
      .then((res) => setCourse(res.data))
      .catch(() => setCourse(mockCourse));
  }, [id]);

  const handleEnroll = () => {
    if (!currentUser) {
      alert("Vui lòng đăng nhập tài khoản Sinh viên để đăng ký khóa học!");
      navigate("/login");
      return;
    }
    setEnrolled(true);
    alert("Đăng ký khóa học thành công!");
  };

  const handleOpenLesson = (lessonId) => {
    if (!currentUser) {
      alert("Vui lòng đăng nhập để xem nội dung bài học!");
      navigate("/login");
      return;
    }
    navigate(`/courses/${course.id}/learn/${lessonId}`);
  };

  if (!course) return <div style={{ padding: "20px" }}>Đang tải thông tin khóa học...</div>;

  return (
    <div style={{ maxWidth: "900px", margin: "30px auto", padding: "0 20px", fontFamily: "sans-serif" }}>
      <div style={{ background: "#f4f6f9", padding: "24px", borderRadius: "10px", marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <h1 style={{ margin: "0 0 10px 0" }}>{course.title}</h1>
          {currentUser && (
            <span
              style={{
                padding: "4px 10px",
                borderRadius: "12px",
                background: isStaff ? "#eae6ff" : "#e3fcef",
                color: isStaff ? "#403294" : "#006644",
                fontSize: "12px",
                fontWeight: "bold",
                whiteSpace: "nowrap",
              }}
            >
              Vai trò: {role.toUpperCase()}
            </span>
          )}
        </div>

        <p style={{ color: "#555", margin: "0 0 12px 0" }}>
          Giảng viên: <strong>{course.instructor}</strong>
        </p>
        <p style={{ lineHeight: "1.6" }}>{course.description}</p>

        {isStaff ? (
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              onClick={() => handleOpenLesson(course.lessons[0].id)}
              style={{
                padding: "10px 20px",
                background: "#00875a",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Xem trước nội dung bài học →
            </button>
            <button
              onClick={() => alert("Chức năng chỉnh sửa khóa học & thêm bài học dành cho Giảng viên/Admin!")}
              style={{
                padding: "10px 20px",
                background: "#6554c0",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              + Quản lý / Thêm bài học
            </button>
          </div>
        ) : !enrolled ? (
          <button
            onClick={handleEnroll}
            style={{
              padding: "10px 20px",
              background: "#0052cc",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {currentUser ? "Đăng ký khóa học này" : "Đăng nhập để đăng ký học"}
          </button>
        ) : (
          <button
            onClick={() => handleOpenLesson(course.lessons[0].id)}
            style={{
              padding: "10px 20px",
              background: "#00875a",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Bắt đầu học ngay →
          </button>
        )}
      </div>

      <h3>Nội dung khóa học ({course.lessons?.length || 0} bài học)</h3>
      <div style={{ border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden" }}>
        {course.lessons?.map((lesson, index) => (
          <div
            key={lesson.id}
            onClick={() => handleOpenLesson(lesson.id)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "14px 18px",
              borderBottom: index < course.lessons.length - 1 ? "1px solid #eee" : "none",
              cursor: "pointer",
              background: "#fff",
            }}
          >
            <span>📘 {lesson.title}</span>
            <span style={{ color: "#777", fontSize: "14px" }}>{lesson.duration}</span>
          </div>
        ))}
      </div>
    </div>
  );
}