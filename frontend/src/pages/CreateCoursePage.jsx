JavaScript
import { useState } from "react";

export default function CreateCoursePage({ onCreateCourse, onCancel }) {
  const [title, setTitle] = useState("");
  const [instructor, setInstructor] = useState("");
  const [category, setCategory] = useState("Lập trình");
  const [duration, setDuration] = useState("4 tuần");
  const [description, setDescription] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !instructor.trim()) {
      alert("Vui lòng nhập tên khóa học và tên giảng viên!");
      return;
    }

    const newCourse = {
      id: Date.now(),
      title: title.trim(),
      instructor: instructor.trim(),
      category: category.trim() || "Chung",
      duration: duration.trim() || "4 tuần",
      description: description.trim() || "Khóa học mới được tạo.",
      lessonsCount: 1,
      lessons: [
        {
          id: Date.now() + 1,
          title: lessonTitle.trim() || "Bài 1: Mở đầu khóa học",
          content: lessonContent.trim() || "Nội dung bài học đầu tiên.",
        },
      ],
    };

    onCreateCourse(newCourse);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px" }}>
      <h2>Tạo khóa học mới (Giảng viên)</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div>
          <label>Tên khóa học *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Lập trình React cơ bản"
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div>
          <label>Giảng viên *</label>
          <input
            type="text"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            placeholder="Ví dụ: ThS. Nguyễn Văn A"
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div>
          <label>Danh mục</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div>
          <label>Thời lượng</label>
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div>
          <label>Mô tả khóa học</label>
          <textarea
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn gọn nội dung khóa học..."
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div>
          <label>Tiêu đề bài học đầu tiên</label>
          <input
            type="text"
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="Ví dụ: Bài 1: Cài đặt môi trường"
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div>
          <label>Nội dung bài học đầu tiên</label>
          <textarea
            rows="3"
            value={lessonContent}
            onChange={(e) => setLessonContent(e.target.value)}
            placeholder="Nhập nội dung bài học..."
            style={{ width: "100%", padding: "8px", marginTop: "4px" }}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button type="submit">Lưu khóa học</button>
          <button type="button" onClick={onCancel}>Hủy</button>
        </div>
      </form>
    </div>
  );
}