import React, { useState, useEffect } from "react";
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
      return { email: payload.email, name: payload.name, role: payload.role };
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

export default function CreateCoursePage({
  onCreateCourse,
  onUpdateCourse,
  onCancel,
  initialCourse = null,
}) {
  const isEditing = Boolean(initialCourse && initialCourse.id);
  const currentUser = getCurrentUser();
  const defaultInstructor =
    initialCourse?.instructor ||
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.email ||
    "";

  const [title, setTitle] = useState(initialCourse?.title || "");
  const [instructor, setInstructor] = useState(defaultInstructor);
  const [category, setCategory] = useState(initialCourse?.category || "Lập trình");
  const [duration, setDuration] = useState(initialCourse?.duration || "4 tuần");
  const [description, setDescription] = useState(initialCourse?.description || "");
  const [lessonTitle, setLessonTitle] = useState(
    initialCourse?.lessons?.[0]?.title || ""
  );
  const [lessonContent, setLessonContent] = useState(
    initialCourse?.lessons?.[0]?.content || ""
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialCourse) {
      setTitle(initialCourse.title || "");
      setInstructor(initialCourse.instructor || defaultInstructor);
      setCategory(initialCourse.category || "Lập trình");
      setDuration(initialCourse.duration || "4 tuần");
      setDescription(initialCourse.description || "");
      setLessonTitle(initialCourse.lessons?.[0]?.title || "");
      setLessonContent(initialCourse.lessons?.[0]?.content || "");
    }
  }, [initialCourse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !instructor.trim()) {
      alert("Vui lòng nhập tên khóa học và tên giảng viên!");
      return;
    }

    setSubmitting(true);

    const firstLesson = {
      id: initialCourse?.lessons?.[0]?.id || Date.now() + 1,
      title: lessonTitle.trim() || "Bài 1: Mở đầu khóa học",
      content: lessonContent.trim() || "Nội dung bài học đầu tiên.",
    };

    const remainingLessons =
      initialCourse?.lessons?.length > 1 ? initialCourse.lessons.slice(1) : [];

    const payload = {
      title: title.trim(),
      instructor: instructor.trim(),
      category: category.trim() || "Chung",
      duration: duration.trim() || "4 tuần",
      description: description.trim() || "Khóa học mới được tạo.",
      lessonsCount: 1 + remainingLessons.length,
      lessons: [firstLesson, ...remainingLessons],
    };

    try {
      if (isEditing) {
        let updatedCourse = { ...initialCourse, ...payload, id: initialCourse.id };
        try {
          const res = await axios.put(`${API_BASE}/courses/${initialCourse.id}`, payload, {
            headers: getAuthHeaders(),
          });
          if (res.data && (res.data.id || res.data.course)) {
            updatedCourse = res.data.course || res.data;
          }
        } catch {
          // Fallback cập nhật local khi chưa bật endpoint backend
        }

        if (typeof onUpdateCourse === "function") {
          onUpdateCourse(updatedCourse);
        } else if (typeof onCreateCourse === "function") {
          onCreateCourse(updatedCourse);
        }
      } else {
        let createdCourse = { id: Date.now(), ...payload };
        try {
          const res = await axios.post(`${API_BASE}/courses`, payload, {
            headers: getAuthHeaders(),
          });
          if (res.data && (res.data.id || res.data.course)) {
            createdCourse = res.data.course || res.data;
          }
        } catch {
          // Fallback thêm local khi chưa bật endpoint backend
        }

        if (typeof onCreateCourse === "function") {
          onCreateCourse(createdCourse);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "640px", fontFamily: "sans-serif" }}>
      <BackButton to="/" label="← Quay lại danh sách khóa học" />

      <h2>
        {isEditing
          ? "Chỉnh sửa khóa học (Giảng viên)"
          : "Tạo khóa học mới (Giảng viên)"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <div>
          <label>Tên khóa học *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Lập trình React cơ bản"
            style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label>Giảng viên *</label>
          <input
            type="text"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            placeholder="Ví dụ: ThS. Nguyễn Văn A"
            style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div>
            <label>Danh mục</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label>Thời lượng</label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div>
          <label>Mô tả khóa học</label>
          <textarea
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn gọn nội dung khóa học..."
            style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label>Tiêu đề bài học đầu tiên</label>
          <input
            type="text"
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="Ví dụ: Bài 1: Cài đặt môi trường"
            style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label>Nội dung bài học đầu tiên</label>
          <textarea
            rows="3"
            value={lessonContent}
            onChange={(e) => setLessonContent(e.target.value)}
            placeholder="Nhập nội dung bài học..."
            style={{ width: "100%", padding: "8px", marginTop: "4px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button type="submit" disabled={submitting}>
            {submitting
              ? "Đang lưu..."
              : isEditing
              ? "Cập nhật khóa học"
              : "Lưu khóa học"}
          </button>
          <button type="button" onClick={onCancel} disabled={submitting}>
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}