import axios from "axios";

const API_BASE = "http://localhost:5000/api";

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

function getAuthHeaders() {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function CourseListPage({
  courses = [],
  enrolledIds = [],
  onToggleEnroll,
  onSelectCourse,
  onEditCourse,
  onDeleteCourse,
}) {
  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  const handleDeleteClick = async (course) => {
    const ok = window.confirm(
      `Bạn có chắc muốn xóa khóa học "${course.title}" không?`
    );
    if (!ok) return;

    try {
      await axios.delete(`${API_BASE}/courses/${course.id}`, {
        headers: getAuthHeaders(),
      });
    } catch {
      // Fallback xóa local nếu backend chưa bật endpoint
    }

    if (typeof onDeleteCourse === "function") {
      onDeleteCourse(course.id);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Danh sách khóa học</h2>

      <div style={{ display: "grid", gap: "16px", marginTop: "12px" }}>
        {courses.map((course) => {
          const isEnrolled = enrolledIds.includes(course.id);

          return (
            <div
              key={course.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "16px",
              }}
            >
              <h3>{course.title}</h3>
              <p>
                <strong>Giảng viên:</strong> {course.instructor} |{" "}
                <strong>Danh mục:</strong> {course.category || "Chung"}
              </p>
              <p>
                <strong>Thời lượng:</strong> {course.duration || "Đang cập nhật"} |{" "}
                <strong>Số bài học:</strong>{" "}
                {course.lessons ? course.lessons.length : course.lessonsCount || 0}
              </p>
              <p>{course.description}</p>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "12px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleEnroll && onToggleEnroll(course.id)}
                >
                  {isEnrolled ? "Đã đăng ký (Hủy)" : "Đăng ký khóa học"}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCourse && onSelectCourse(course)}
                >
                  Xem chi tiết &amp; Bài học
                </button>

                {isStaff && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEditCourse && onEditCourse(course)}
                      style={{
                        background: "#ffab00",
                        color: "#172b4d",
                        border: "none",
                        borderRadius: "4px",
                        padding: "4px 10px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      Sửa khóa học
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(course)}
                      style={{
                        background: "#de350b",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "4px 10px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      Xóa khóa học
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}