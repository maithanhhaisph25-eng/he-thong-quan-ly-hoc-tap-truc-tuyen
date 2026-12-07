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
}) {
  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeEnrolledIds = Array.isArray(enrolledIds) ? enrolledIds : [];

  return (
    <div style={{ padding: "20px", maxWidth: "960px", margin: "0 auto", fontFamily: "sans-serif" }}>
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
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

                <p style={{ margin: "8px 0", color: "#444" }}>
                  <strong>Giảng viên:</strong> {course.instructor} |{" "}
                  <strong>Danh mục:</strong> {course.category || "Chung"}
                </p>
                <p style={{ margin: "8px 0", color: "#444" }}>
                  <strong>Thời lượng:</strong> {course.duration || "Đang cập nhật"} |{" "}
                  <strong>Số bài học:</strong> {progress.total}
                </p>
                <p style={{ margin: "8px 0 12px 0", lineHeight: "1.5" }}>{course.description}</p>

                <div style={{ marginBottom: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                    <span>
                      <strong>Tiến độ học tập:</strong> {progress.completed}/{progress.total} bài hoàn thành
                    </span>
                    <strong>{progress.percent}%</strong>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: "8px",
                      background: "#ebecf0",
                      borderRadius: "999px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${progress.percent}%`,
                        height: "100%",
                        background: progress.percent === 100 ? "#00875a" : "#0052cc",
                        transition: "width 0.2s ease",
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
                  <button
                    onClick={() => onToggleEnroll && onToggleEnroll(course.id)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "6px",
                      border: "1px solid #0052cc",
                      background: isEnrolled ? "#fff" : "#0052cc",
                      color: isEnrolled ? "#0052cc" : "#fff",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    {isEnrolled ? "Đã đăng ký (Hủy)" : "Đăng ký khóa học"}
                  </button>
                  <button
                    onClick={() => onSelectCourse && onSelectCourse(course)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "6px",
                      border: "1px solid #00875a",
                      background: "#00875a",
                      color: "#fff",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    Xem chi tiết &amp; Bài học
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}