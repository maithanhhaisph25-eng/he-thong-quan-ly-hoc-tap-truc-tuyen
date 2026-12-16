import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BackButton from "../components/BackButton";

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

function getCourseProgress(course) {
  const totalLessons = Array.isArray(course.lessons)
    ? course.lessons.length
    : Number(course.lessonsCount || course.lessons_count || 0);

  if (totalLessons <= 0) {
    return { completed: 0, total: 0, percent: 0 };
  }

  let completed = 0;
  try {
    const rawByCourse = localStorage.getItem(`completed_lessons_${course.id}`);
    if (rawByCourse) {
      const parsed = JSON.parse(rawByCourse);
      if (Array.isArray(parsed)) {
        completed = parsed.length;
      }
    } else {
      const rawGeneral = localStorage.getItem("completedLessonIds");
      if (rawGeneral && Array.isArray(course.lessons)) {
        const generalIds = JSON.parse(rawGeneral);
        if (Array.isArray(generalIds)) {
          const lessonIdSet = new Set(course.lessons.map((l) => String(l.id)));
          completed = generalIds.filter((id) => lessonIdSet.has(String(id))).length;
        }
      }
    }
  } catch {
    completed = 0;
  }

  const safeCompleted = Math.min(Math.max(completed, 0), totalLessons);
  const percent = Math.round((safeCompleted / totalLessons) * 100);
  return { completed: safeCompleted, total: totalLessons, percent };
}

export default function CourseListPage({
  courses = [],
  enrolledIds = [],
  onToggleEnroll,
  onSelectCourse,
  onEditCourse,
  onDeleteCourse,
}) {
  const navigate = useNavigate();
  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeEnrolledIds = Array.isArray(enrolledIds) ? enrolledIds : [];

  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  const handleViewCourse = (course) => {
    if (typeof onSelectCourse === "function") {
      onSelectCourse(course);
    }
    navigate(`/courses/${course.id}`, { state: { course } });
  };

  const handleEditClick = (course) => {
    if (typeof onEditCourse === "function") {
      onEditCourse(course);
      return;
    }
    navigate(`/courses/${course.id}`, { state: { course, openEdit: true } });
  };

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
      <BackButton to="/" label="← Quay lại trang chủ" />

      <h2>Danh sách khóa học</h2>

      {safeCourses.length === 0 ? (
        <p>Hiện chưa có khóa học nào để hiển thị.</p>
      ) : (
        <div style={{ display: "grid", gap: "16px", marginTop: "12px" }}>
          {safeCourses.map((course) => {
            const isEnrolled = safeEnrolledIds.includes(course.id);
            const progress = getCourseProgress(course);

            return (
              <div
                key={course.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "16px",
                  background: "#fff",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <h3 style={{ margin: 0 }}>{course.title}</h3>
                  {isEnrolled && (
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "12px",
                        background: "#e3fcef",
                        color: "#006644",
                        fontSize: "12px",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Đã đăng ký
                    </span>
                  )}
                </div>

                <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#555" }}>
                  Tiến độ: {progress.completed}/{progress.total} bài ({progress.percent}%)
                </p>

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
                    onClick={() => handleViewCourse(course)}
                  >
                    Xem chi tiết &amp; Bài học
                  </button>

                  {isStaff && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleEditClick(course)}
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
      )}
    </div>
  );
}