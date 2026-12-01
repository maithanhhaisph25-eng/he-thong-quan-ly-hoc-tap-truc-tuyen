import React from "react";

export default function CourseCard({ course, onSelectCourse }) {
  return (
    <div style={styles.card}>
      <div style={styles.badgeRow}>
        <span style={styles.badge}>{course.category}</span>
        <span style={styles.metaText}>{course.lessonsCount} bài học</span>
      </div>

      <h3 style={styles.title}>{course.title}</h3>
      <p style={styles.instructor}>Giảng viên: {course.instructor}</p>
      <p style={styles.description}>{course.description}</p>

      <div style={styles.footer}>
        <span style={styles.metaText}>Thời lượng: {course.duration}</span>
        <button
          type="button"
          style={styles.button}
          onClick={() => onSelectCourse && onSelectCourse(course)}
        >
          Xem khóa học
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "18px",
    backgroundColor: "#ffffff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "12px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)"
  },
  badgeRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px"
  },
  badge: {
    backgroundColor: "#eef2ff",
    color: "#3730a3",
    fontSize: "12px",
    fontWeight: 600,
    padding: "4px 10px",
    borderRadius: "999px"
  },
  metaText: {
    fontSize: "13px",
    color: "#64748b"
  },
  title: {
    margin: 0,
    fontSize: "18px",
    color: "#0f172a"
  },
  instructor: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 500,
    color: "#334155"
  },
  description: {
    margin: 0,
    fontSize: "14px",
    lineHeight: 1.5,
    color: "#475569"
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "10px",
    borderTop: "1px solid #f1f5f9"
  },
  button: {
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "8px 14px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer"
  }
};
