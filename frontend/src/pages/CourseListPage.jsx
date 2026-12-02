JavaScript
export default function CourseListPage({
  courses,
  enrolledIds,
  onToggleEnroll,
  onSelectCourse,
}) {
  return (
    <div style={{ padding: "20px" }}>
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

              <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                <button onClick={() => onToggleEnroll(course.id)}>
                  {isEnrolled ? "Đã đăng ký (Hủy)" : "Đăng ký khóa học"}
                </button>
                <button onClick={() => onSelectCourse(course)}>
                  Xem chi tiết &amp; Bài học
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}