import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);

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
    setEnrolled(true);
    alert("Đăng ký khóa học thành công!");
  };

  if (!course) return <div style={{ padding: "20px" }}>Đang tải thông tin khóa học...</div>;

  return (
    <div style={{ maxWidth: "900px", margin: "30px auto", padding: "0 20px", fontFamily: "sans-serif" }}>
      <div style={{ background: "#f4f6f9", padding: "24px", borderRadius: "10px", marginBottom: "24px" }}>
        <h1 style={{ margin: "0 0 10px 0" }}>{course.title}</h1>
        <p style={{ color: "#555", margin: "0 0 12px 0" }}>
          Giảng viên: <strong>{course.instructor}</strong>
        </p>
        <p style={{ lineHeight: "1.6" }}>{course.description}</p>

        {!enrolled ? (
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
            Đăng ký khóa học này
          </button>
        ) : (
          <button
            onClick={() => navigate(`/courses/${course.id}/learn/${course.lessons[0].id}`)}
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
            onClick={() => navigate(`/courses/${course.id}/learn/${lesson.id}`)}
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