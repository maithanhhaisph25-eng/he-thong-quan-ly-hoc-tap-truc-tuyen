import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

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

export default function LessonLearnPage() {
  const { id, lessonId } = useParams();
  const navigate = useNavigate();

  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  useEffect(() => {
    if (!currentUser) {
      alert("Vui lòng đăng nhập để truy cập trang học bài!");
      navigate("/login");
    }
  }, [currentUser, navigate]);

  const lessons = [
    {
      id: "101",
      title: "Bài 1: Tổng quan về Công nghệ phần mềm",
      content:
        "Công nghệ phần mềm là lĩnh vực áp dụng các nguyên lý kỹ thuật vào việc thiết kế, phát triển, kiểm thử và bảo trì phần mềm một cách có hệ thống.",
    },
    {
      id: "102",
      title: "Bài 2: Quy trình Agile & Khung làm việc Scrum",
      content:
        "Scrum chia dự án thành các chu kỳ ngắn (Sprint từ 1-4 tuần) giúp nhóm liên tục bàn giao sản phẩm hoạt động được và thích ứng nhanh với thay đổi.",
    },
    {
      id: "103",
      title: "Bài 3: Quản lý mã nguồn nhóm với Git & GitHub",
      content:
        "Mỗi thành viên làm việc trên một nhánh (branch) riêng biệt và tạo Pull Request để kiểm tra chéo mã nguồn trước khi gộp vào nhánh chính main.",
    },
  ];

  const currentLesson = lessons.find((l) => l.id === lessonId) || lessons[0];
  const [completedIds, setCompletedIds] = useState([]);

  const markAsCompleted = () => {
    if (!completedIds.includes(currentLesson.id)) {
      setCompletedIds([...completedIds, currentLesson.id]);
    }
  };

  if (!currentUser) return null;

  return (
    <div style={{ display: "flex", minHeight: "85vh", fontFamily: "sans-serif" }}>
      <div style={{ width: "300px", borderRight: "1px solid #ddd", background: "#fafafa", padding: "16px" }}>
        <button
          onClick={() => navigate(`/courses/${id || 1}`)}
          style={{
            marginBottom: "16px",
            background: "none",
            border: "none",
            color: "#0052cc",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ← Quay lại chi tiết khóa học
        </button>

        <div style={{ marginBottom: "12px", fontSize: "12px", color: "#555" }}>
          Vai trò hiện tại: <strong>{(role || "unknown").toUpperCase()}</strong>
        </div>

        <h4 style={{ margin: "0 0 12px 0" }}>Danh sách bài giảng</h4>
        {lessons.map((lesson) => {
          const isActive = lesson.id === currentLesson.id;
          const isDone = completedIds.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              onClick={() => navigate(`/courses/${id || 1}/learn/${lesson.id}`)}
              style={{
                padding: "10px 12px",
                marginBottom: "8px",
                borderRadius: "6px",
                cursor: "pointer",
                background: isActive ? "#e6f0ff" : "#fff",
                border: isActive ? "1px solid #0052cc" : "1px solid #e0e0e0",
                fontWeight: isActive ? "bold" : "normal",
              }}
            >
              {isDone ? "✅ " : "📄 "} {lesson.title}
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1, padding: "30px 40px" }}>
        <h2>{currentLesson.title}</h2>
        <div
          style={{
            background: "#f9f9f9",
            padding: "24px",
            borderRadius: "8px",
            lineHeight: "1.8",
            minHeight: "220px",
            marginBottom: "20px",
            border: "1px solid #eee",
          }}
        >
          {currentLesson.content}
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            onClick={markAsCompleted}
            style={{
              padding: "10px 18px",
              background: "#00875a",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {completedIds.includes(currentLesson.id) ? "Đã hoàn thành bài học ✓" : "Đánh dấu hoàn thành"}
          </button>

          <button
            onClick={() => alert("Chức năng làm bài trắc nghiệm (Quiz) sẽ kết nối ở Sprint 2!")}
            style={{
              padding: "10px 18px",
              background: "#ff991f",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Làm bài kiểm tra (Quiz)
          </button>

          {isStaff && (
            <button
              onClick={() => alert("Chức năng chỉnh sửa bài giảng dành cho Giảng viên / Admin!")}
              style={{
                padding: "10px 18px",
                background: "#6554c0",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Chỉnh sửa bài giảng
            </button>
          )}
        </div>
      </div>
    </div>
  );
}