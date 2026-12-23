import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import BackButton from "../components/BackButton";
import "./CourseDetailPage.css";
import { LESSON_DETAILS } from "../data/lessonDetails";

const API_BASE = "http://localhost:5000/api";
const STORAGE_COURSES_KEY = "mini_lms_courses_v1";

const DEFAULT_LESSONS = [
  {
    id: 101,
    title: "Bài 1: Tổng quan về Công nghệ phần mềm",
    duration: "15 phút",
    videoUrl: "",
    content: "Khái niệm cơ bản về vòng đời phát triển phần mềm (SDLC).",
  },
  {
    id: 102,
    title: "Bài 2: Quy trình Agile & Khung làm việc Scrum",
    duration: "25 phút",
    videoUrl: "",
    content: "Vai trò Product Owner, Scrum Master, Developers và các nghi lễ Scrum.",
  },
  {
    id: 103,
    title: "Bài 3: Quản lý mã nguồn nhóm với Git & GitHub",
    duration: "30 phút",
    videoUrl: "",
    content: "Quy trình branch, commit, push và tạo Pull Request review code.",
  },
];

function getCurrentUser() {
  try {
    const rawUser =
      localStorage.getItem("user") ||
      localStorage.getItem("currentUser") ||
      localStorage.getItem("auth_user");
    if (rawUser) return JSON.parse(rawUser);

    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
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

function findCourseInStorage(courseId) {
  try {
    const raw = localStorage.getItem(STORAGE_COURSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const matched = parsed.find((item) => String(item.id) === String(courseId));
        if (matched) return matched;
      }
    }
  } catch {
    // Bỏ qua lỗi đọc localStorage
  }
  return null;
}

function buildCourseData(rawCourse, courseId) {
  const base = rawCourse || {
    id: courseId || 1,
    title: "Nhập môn Công nghệ Phần mềm & Agile Scrum",
    instructor: "ThS. Nguyễn Văn A",
    description:
      "Khóa học trang bị kiến thức nền tảng về quy trình phát triển phần mềm, quản lý dự án với Jira và Git/GitHub.",
    lessons: DEFAULT_LESSONS,
  };

  const lessons =
    Array.isArray(base.lessons)
      ? base.lessons
      : DEFAULT_LESSONS;

  return {
    ...base,
    id: base.id ?? courseId ?? 1,
    title: base.title || "Khóa học trực tuyến",
    instructor: base.instructor || "Giảng viên",
    description:
      base.description ||
      "Khóa học trang bị kiến thức nền tảng về quy trình phát triển phần mềm, quản lý dự án với Jira và Git/GitHub.",
    lessons,
  };
}

export default function CourseDetailPage({ onCourseUpdated, onCourseDeleted }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const stateCourse = location.state?.course || null;

  const initialCourse = useMemo(() => {
    return buildCourseData(stateCourse || findCourseInStorage(id), id);
  }, [id, stateCourse]);

  const [course, setCourse] = useState(initialCourse);
  const [enrolled, setEnrolled] = useState(false);

  // State CRUD bài học (HTQLHTTP-12)
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonForm, setLessonForm] = useState({
    title: "",
    duration: "15 phút",
    videoUrl: "",
    content: "",
  });

  // State sửa thông tin khóa học (HTQLHTTP-11)
  const [isEditingCourse, setIsEditingCourse] = useState(Boolean(location.state?.openEdit));
  const [courseForm, setCourseForm] = useState({
    title: initialCourse.title,
    instructor: initialCourse.instructor,
    description: initialCourse.description,
  });

  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  useEffect(() => {
    const resolvedCourse = buildCourseData(stateCourse || findCourseInStorage(id), id);
    setCourse(resolvedCourse);
    setCourseForm({
      title: resolvedCourse.title,
      instructor: resolvedCourse.instructor,
      description: resolvedCourse.description,
    });
  }, [id, stateCourse]);

  // Lấy bài học mới nhất từ server để tải lại trang không bị mất
  useEffect(() => {
    let ignore = false;
    axios
      .get(`${API_BASE}/courses`)
      .then((res) => {
        const found = res.data.find((c) => String(c.id) === String(id));
        if (ignore || !found) return;
        const fresh = buildCourseData(found, id);
        setCourse(fresh);
        setCourseForm({
          title: fresh.title,
          instructor: fresh.instructor,
          description: fresh.description,
        });
      })
      .catch(() => {
        // Server chưa chạy thì giữ dữ liệu hiện có
      });
    return () => {
      ignore = true;
    };
  }, [id, stateCourse]);

  const handleEnroll = () => {
    if (!currentUser) {
      alert("Vui lòng đăng nhập tài khoản Sinh viên để đăng ký khóa học!");
      navigate("/");
      return;
    }
    setEnrolled(true);
    alert("Đăng ký khóa học thành công!");
  };

  const handleOpenLesson = (lessonId) => {
    if (!currentUser) {
      alert("Vui lòng đăng nhập để xem nội dung bài học!");
      navigate("/");
      return;
    }
    const targetLesson = course?.lessons?.find((l) => l.id === lessonId);
    navigate(`/courses/${course.id}/learn/${lessonId}`, {
      state: { lesson: targetLesson, courseTitle: course.title },
    });
  };

  const resetLessonForm = () => {
    setEditingLessonId(null);
    setLessonForm({
      title: "",
      duration: "15 phút",
      videoUrl: "",
      content: "",
    });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!lessonForm.title.trim()) {
      alert("Vui lòng nhập tên bài học!");
      return;
    }

    const payload = {
      title: lessonForm.title.trim(),
      duration: lessonForm.duration.trim() || "15 phút",
      videoUrl: lessonForm.videoUrl.trim(),
      content: lessonForm.content.trim(),
    };

    if (editingLessonId !== null) {
      try {
        await axios.put(
          `${API_BASE}/courses/${course.id}/lessons/${editingLessonId}`,
          payload,
          { headers: getAuthHeaders() }
        );
      } catch {
        // Fallback local nếu chưa bật endpoint
      }

      setCourse((prev) => ({
        ...prev,
        lessons: prev.lessons.map((l) =>
          l.id === editingLessonId ? { ...l, ...payload } : l
        ),
      }));
      alert("Đã cập nhật bài học!");
    } else {
      let created = { id: Date.now(), ...payload };
      try {
        const res = await axios.post(
          `${API_BASE}/courses/${course.id}/lessons`,
          payload,
          { headers: getAuthHeaders() }
        );
        if (res.data && (res.data.id || res.data.lesson)) {
          created = res.data.lesson || res.data;
        }
      } catch {
        // Fallback local nếu chưa bật endpoint
      }

      setCourse((prev) => ({
        ...prev,
        lessons: [...(prev.lessons || []), created],
      }));
      alert("Đã thêm bài học mới!");
    }

    resetLessonForm();
  };

  const handleEditLessonClick = (e, lesson) => {
    e.stopPropagation();
    setEditingLessonId(lesson.id);
    setLessonForm({
      title: lesson.title || "",
      duration: lesson.duration || "15 phút",
      videoUrl: lesson.videoUrl || "",
      content: lesson.content || "",
    });
    setShowLessonForm(true);
  };

  const handleDeleteLessonClick = async (e, lessonId) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc muốn xóa bài học này không?")) return;

    try {
      await axios.delete(`${API_BASE}/courses/${course.id}/lessons/${lessonId}`, {
        headers: getAuthHeaders(),
      });
    } catch {
      // Fallback local
    }

    setCourse((prev) => ({
      ...prev,
      lessons: (prev.lessons || []).filter((l) => l.id !== lessonId),
    }));
    if (editingLessonId === lessonId) resetLessonForm();
  };

  const handleSaveCourseEdit = async (e) => {
    e.preventDefault();
    if (!courseForm.title.trim()) {
      alert("Vui lòng nhập tên khóa học!");
      return;
    }

    const updated = {
      ...course,
      title: courseForm.title.trim(),
      instructor: courseForm.instructor.trim() || course.instructor,
      description: courseForm.description.trim(),
    };

    try {
      await axios.put(`${API_BASE}/courses/${course.id}`, updated, {
        headers: getAuthHeaders(),
      });
    } catch {
      // Fallback local
    }

    setCourse(updated);
    setIsEditingCourse(false);
    if (typeof onCourseUpdated === "function") onCourseUpdated(updated);
    alert("Đã cập nhật thông tin khóa học!");
  };

  const handleDeleteCourse = async () => {
    if (!window.confirm(`Bạn có chắc muốn xóa khóa học "${course.title}" không?`)) return;

    try {
      await axios.delete(`${API_BASE}/courses/${course.id}`, {
        headers: getAuthHeaders(),
      });
    } catch {
      // Fallback local
    }

    if (typeof onCourseDeleted === "function") onCourseDeleted(course.id);
    alert("Đã xóa khóa học!");
    navigate("/courses");
  };

  if (!course) {
    return <div style={{ padding: "20px" }}>Đang tải thông tin khóa học...</div>;
  }

  return (
    <div className="cd">
      <BackButton to="/courses" label="← Quay lại danh sách khóa học" />

      <div className="cd-hero">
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
            {course.lessons?.length > 0 && (
              <button
                type="button"
                onClick={() => handleOpenLesson(course.lessons[0].id)}
                style={{
                  padding: "10px 18px",
                  background: "#00875a",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Xem trước bài học →
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (showLessonForm) {
                  setShowLessonForm(false);
                  resetLessonForm();
                } else {
                  resetLessonForm();
                  setShowLessonForm(true);
                }
              }}
              style={{
                padding: "10px 18px",
                background: "#6554c0",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {showLessonForm ? "Đóng form bài học" : "+ Thêm / Quản lý bài học"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditingCourse((prev) => !prev)}
              style={{
                padding: "10px 16px",
                background: "#ffab00",
                color: "#172b4d",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {isEditingCourse ? "Đóng sửa khóa học" : "Sửa khóa học"}
            </button>
            <button
              type="button"
              onClick={handleDeleteCourse}
              style={{
                padding: "10px 16px",
                background: "#de350b",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Xóa khóa học
            </button>
          </div>
        ) : !enrolled ? (
          <button
            type="button"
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
            type="button"
            onClick={() => handleOpenLesson(course.lessons[0]?.id)}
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

      {isStaff && isEditingCourse && (
        <form
          onSubmit={handleSaveCourseEdit}
          style={{
            background: "#fffbeb",
            border: "1px solid #fcd34d",
            borderRadius: "10px",
            padding: "20px",
            marginBottom: "24px",
          }}
        >
          <h3 style={{ marginTop: 0 }}>Chỉnh sửa thông tin khóa học</h3>
          <div style={{ marginBottom: "10px" }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Tên khóa học *</label>
            <input
              type="text"
              value={courseForm.title}
              onChange={(e) => setCourseForm((prev) => ({ ...prev, title: e.target.value }))}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Giảng viên</label>
            <input
              type="text"
              value={courseForm.instructor}
              onChange={(e) => setCourseForm((prev) => ({ ...prev, instructor: e.target.value }))}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
            />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Mô tả</label>
            <textarea
              rows={3}
              value={courseForm.description}
              onChange={(e) => setCourseForm((prev) => ({ ...prev, description: e.target.value }))}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
            />
          </div>
          <button
            type="submit"
            style={{
              padding: "9px 16px",
              background: "#0052cc",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Lưu thay đổi khóa học
          </button>
        </form>
      )}

      {isStaff && showLessonForm && (
        <form
          onSubmit={handleSaveLesson}
          style={{
            background: "#fafaff",
            border: "1px solid #d8d4f2",
            borderRadius: "10px",
            padding: "20px",
            marginBottom: "24px",
          }}
        >
          <h3 style={{ marginTop: 0, color: "#403294" }}>
            {editingLessonId !== null ? "Sửa bài học" : "Thêm bài học mới"}
          </h3>

          <div style={{ marginBottom: "10px" }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Tên bài học *</label>
            <input
              type="text"
              value={lessonForm.title}
              onChange={(e) => setLessonForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Ví dụ: Bài 4: Thực hành Git Flow"
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "12px", marginBottom: "10px" }}>
            <div>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Thời lượng</label>
              <input
                type="text"
                value={lessonForm.duration}
                onChange={(e) => setLessonForm((prev) => ({ ...prev, duration: e.target.value }))}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Link video</label>
              <input
                type="text"
                value={lessonForm.videoUrl}
                onChange={(e) => setLessonForm((prev) => ({ ...prev, videoUrl: e.target.value }))}
                placeholder="https://youtube.com/..."
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>Nội dung bài học</label>
            <textarea
              rows={3}
              value={lessonForm.content}
              onChange={(e) => setLessonForm((prev) => ({ ...prev, content: e.target.value }))}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="submit"
              style={{
                padding: "9px 16px",
                background: "#0052cc",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {editingLessonId !== null ? "Cập nhật bài học" : "Thêm bài học"}
            </button>
            {editingLessonId !== null && (
              <button
                type="button"
                onClick={resetLessonForm}
                style={{
                  padding: "9px 14px",
                  background: "#e2e8f0",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Hủy sửa
              </button>
            )}
          </div>
        </form>
      )}

      <h3>Nội dung khóa học ({course.lessons?.length || 0} bài học)</h3>
      <div className="cd-list">
        {(course.lessons || []).map((lesson, index) => (
          <div key={lesson.id} className="cd-item" style={{ animationDelay: `${index * 0.1}s` }} onClick={() => handleOpenLesson(lesson.id)}>
            <span className="cd-num">{index + 1}</span>
            <div className="cd-text">
              <strong>{lesson.title.replace(/^Bài\s*\d+\s*:\s*/, "")}</strong>
              <small>
                Thời lượng: {lesson.duration || "15 phút"}
                {lesson.content ? ` • ${lesson.content}` : ""}
              </small>
              {LESSON_DETAILS[lesson.id] && (
                <ul className="cd-goals">
                  {LESSON_DETAILS[lesson.id].goals.map((g) => <li key={g}>{g}</li>)}
                </ul>
              )}
            </div>

            {isStaff && (
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={(e) => handleEditLessonClick(e, lesson)}
                  style={{
                    padding: "6px 12px",
                    background: "#ffab00",
                    color: "#172b4d",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={(e) => handleDeleteLessonClick(e, lesson.id)}
                  style={{
                    padding: "6px 12px",
                    background: "#de350b",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Xóa
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}