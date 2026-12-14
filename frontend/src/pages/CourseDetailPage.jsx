import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { mockCourses } from "../data/mockCourses";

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

function findCourseFromStorage(courseId) {
  try {
    const raw = localStorage.getItem(STORAGE_COURSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const found = parsed.find((item) => String(item.id) === String(courseId));
        if (found) return found;
      }
    }
  } catch {
    // Bỏ qua lỗi đọc localStorage
  }

  if (Array.isArray(mockCourses)) {
    const foundMock = mockCourses.find((item) => String(item.id) === String(courseId));
    if (foundMock) return foundMock;
  }

  return null;
}

function normalizeCourse(rawCourse, courseId) {
  const base = rawCourse || {
    id: courseId || 1,
    title: "Nhập môn Công nghệ Phần mềm & Agile Scrum",
    instructor: "ThS. Nguyễn Văn A",
    description:
      "Khóa học trang bị kiến thức nền tảng về quy trình phát triển phần mềm, quản lý dự án với Jira và Git/GitHub.",
    lessons: DEFAULT_LESSONS,
  };

  const lessons =
    Array.isArray(base.lessons) && base.lessons.length > 0
      ? base.lessons
      : DEFAULT_LESSONS;

  return {
    ...base,
    id: base.id ?? courseId ?? 1,
    title: base.title || "Khóa học trực tuyến",
    instructor: base.instructor || "Giảng viên",
    description:
      base.description ||
      "Nội dung khóa học và danh sách bài giảng chi tiết trên hệ thống.",
    lessons,
  };
}

export default function CourseDetailPage({ onCourseUpdated, onCourseDeleted }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const stateCourse = location.state?.course || null;

  const initialCourse = useMemo(() => {
    const matched = stateCourse || findCourseFromStorage(id);
    return normalizeCourse(matched, id);
  }, [id, stateCourse]);

  const [course, setCourse] = useState(initialCourse);
  const [enrolled, setEnrolled] = useState(false);

  // State CRUD bài học
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonForm, setLessonForm] = useState({
    title: "",
    duration: "15 phút",
    videoUrl: "",
    content: "",
  });

  // State sửa thông tin khóa học
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: initialCourse.title,
    instructor: initialCourse.instructor,
    description: initialCourse.description,
  });

  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  useEffect(() => {
    const nextCourse = normalizeCourse(stateCourse || findCourseFromStorage(id), id);
    setCourse(nextCourse);
    setCourseForm({
      title: nextCourse.title,
      instructor: nextCourse.instructor,
      description: nextCourse.description,
    });

    let active = true;
    fetch(`${API_BASE}/courses/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const apiCourse = data?.course || data;
        if (!apiCourse || typeof apiCourse !== "object") return;
        const merged = normalizeCourse(
          {
            ...nextCourse,
            ...apiCourse,
            lessons:
              Array.isArray(apiCourse.lessons) && apiCourse.lessons.length > 0
                ? apiCourse.lessons
                : nextCourse.lessons,
          },
          id
        );
        setCourse(merged);
        setCourseForm({
          title: merged.title,
          instructor: merged.instructor,
          description: merged.description,
        });
      })
      .catch(() => {
        // Dùng dữ liệu local / mock nếu endpoint chưa sẵn sàng
      });

    return () => {
      active = false;
    };
  }, [id, stateCourse]);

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
      <div style={{ border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden" }}>
        {course.lessons?.map((lesson, index) => (
          <div
            key={lesson.id}
            onClick={() => handleOpenLesson(lesson.id)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              padding: "14px 18px",
              borderBottom: index < course.lessons.length - 1 ? "1px solid #eee" : "none",
              cursor: "pointer",
              background: "#fff",
            }}
          >
            <div>
              <div>📘 {lesson.title}</div>
              {lesson.videoUrl && (
                <div style={{ fontSize: "12px", color: "#0052cc", marginTop: "3px" }}>
                  🎬 {lesson.videoUrl}
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ color: "#777", fontSize: "14px", whiteSpace: "nowrap" }}>
                {lesson.duration}
              </span>
              {isStaff && (
                <>
                  <button
                    type="button"
                    onClick={(e) => handleEditLessonClick(e, lesson)}
                    style={{
                      padding: "5px 10px",
                      background: "#ffab00",
                      color: "#172b4d",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "bold",
                    }}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteLessonClick(e, lesson.id)}
                    style={{
                      padding: "5px 10px",
                      background: "#de350b",
                      color: "#fff",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "bold",
                    }}
                  >
                    Xóa
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}