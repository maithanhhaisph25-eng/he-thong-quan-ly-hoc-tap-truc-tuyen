import React, { useState, useEffect } from "react";
import axios from "axios";
import "./CreateCoursePage.css";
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
    <div className="cc">
      <BackButton to="/courses" label="← Quay lại danh sách khóa học" />

      <header className="cc-hero">
        <h2>{isEditing ? "Chỉnh sửa khóa học" : "Tạo khóa học mới"}</h2>
        <p>Chia sẻ kiến thức của bạn. Thẻ xem trước sẽ đổi theo nội dung bạn nhập.</p>
      </header>

      <div className="cc-layout">
        <form onSubmit={handleSubmit}>
          <section className="cc-box" style={{ "--c": "#4f46e5" }}>
            <h3>📘 Thông tin khóa học</h3>
              <label>Tên khóa học *
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ví dụ: Lập trình React cơ bản" />
              </label>
              <label>Giảng viên *
                <input type="text" value={instructor} onChange={(e) => setInstructor(e.target.value)} placeholder="Ví dụ: ThS. Nguyễn Văn A" />
              </label>
            <div className="cc-row">
              <label>Danh mục
                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="" />
              </label>
              <label>Thời lượng
                <input type="text" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="" />
              </label>
            </div>
              <label>Mô tả khóa học
                <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mô tả ngắn gọn nội dung khóa học..." />
              </label>
          </section>

          <section className="cc-box" style={{ "--c": "#db2777" }}>
            <h3>🎯 Bài học đầu tiên</h3>
              <label>Tiêu đề bài học
                <input type="text" value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} placeholder="Ví dụ: Bài 1: Cài đặt môi trường" />
              </label>
              <label>Nội dung bài học
                <textarea rows="3" value={lessonContent} onChange={(e) => setLessonContent(e.target.value)} placeholder="Nhập nội dung bài học..." />
              </label>
          </section>

          <div className="cc-btns">
            <button type="submit" className="cc-save" disabled={submitting}>
              {submitting ? "Đang lưu..." : isEditing ? "Cập nhật khóa học" : "Lưu khóa học"}
            </button>
            <button type="button" className="cc-cancel" disabled={submitting} onClick={onCancel || (() => window.history.back())}>
              Hủy
            </button>
          </div>
        </form>

        <aside className="cc-preview">
          <div className="cc-cover">{title || "Tên khóa học của bạn"}</div>
          <div className="cc-body">
            <span className="cc-tag">{category || "Chung"}</span>
            <div>👩‍🏫 {instructor || "Giảng viên"}</div>
            <div>⏱ {duration || "4 tuần"}</div>
            <p>{description || "Mô tả khóa học sẽ hiện ở đây."}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
