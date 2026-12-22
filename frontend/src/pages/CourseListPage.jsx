import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BackButton from "../components/BackButton";
import "./CourseListPage.css";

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

  const colors = ["#1d4ed8", "#0f766e", "#7c3aed", "#c2410c"];

  return (
    <div className="cl">
      <BackButton to="/" label="← Quay lại trang chủ" />

      <div className="cl-head">
        <h2>Danh sách khóa học</h2>
        <p>{safeCourses.length} khóa học</p>
      </div>

      {safeCourses.length === 0 ? (
        <p>Hiện chưa có khóa học nào để hiển thị.</p>
      ) : (
        <div className="cl-grid">
          {safeCourses.map((course, index) => {
            const isEnrolled = safeEnrolledIds.includes(course.id);
            const progress = getCourseProgress(course);

            return (
              <div key={course.id} className="cl-card" style={{ "--c": colors[index % colors.length] }}>
                <div className="cl-title">
                  <h3>{course.title}</h3>
                  {isEnrolled && <span className="cl-tag">Đã đăng ký</span>}
                </div>

                <div className="cl-meta">
                  <span>Tiến độ: {progress.completed}/{progress.total} bài</span>
                  <strong>{progress.percent}%</strong>
                </div>
                <div className="cl-bar">
                  <div style={{ width: `${progress.percent}%` }} />
                </div>

                <div className="cl-actions">
                  <button type="button" className="main" onClick={() => handleViewCourse(course)}>
                    Xem bài học
                  </button>
                  <button type="button" onClick={() => onToggleEnroll && onToggleEnroll(course.id)}>
                    {isEnrolled ? "Hủy đăng ký" : "Đăng ký"}
                  </button>
                  {isStaff && (
                    <>
                      <button type="button" className="edit" onClick={() => handleEditClick(course)}>
                        Sửa
                      </button>
                      <button type="button" className="del" onClick={() => handleDeleteClick(course)}>
                        Xóa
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
