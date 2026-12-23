import React from "react";

const CATEGORY_COLORS = {
  "Công nghệ phần mềm": "#1d4ed8",
  "Cơ sở dữ liệu": "#0f766e",
  "Lập trình Web": "#7c3aed"
};

// Mỗi danh mục một màu bìa và một biểu tượng
const CATEGORY_COVERS = {
  "công nghệ phần mềm": ["#14205a", "#2563eb", "⚙️"],
  "cơ sở dữ liệu": ["#064e3b", "#14b8a6", "🗄️"],
  "lập trình web": ["#4c1d95", "#a855f7", "🌐"],
  "lập trình": ["#7c2d12", "#f97316", "💻"],
  "toán": ["#831843", "#ec4899", "📐"]
};

export default function CourseCard({ course, onSelectCourse }) {
  const accent = CATEGORY_COLORS[course.category] || "#475569";
  const [from, to, icon] =
    CATEGORY_COVERS[String(course.category || "").trim().toLowerCase()] || ["#1e293b", "#64748b", "📘"];
  return (
    <div style={styles.card}>
      <div style={{ ...styles.cover, background: `linear-gradient(135deg, ${from}, ${to})` }} aria-hidden="true">
        {icon}
      </div>

      <div style={styles.badgeRow}>
        <span style={{ ...styles.badge, color: accent, backgroundColor: `${accent}14` }}>{course.category}</span>
        <span style={styles.metaText}>{course.lessonsCount} bài học</span>
      </div>

      <h3 style={styles.title}>{course.title}</h3>
      <p style={styles.instructor}>Giảng viên: {course.instructor}</p>
      <p style={styles.description}>{course.description}</p>

      <div style={styles.footer}>
        <span style={styles.metaText}>Thời lượng: {course.duration}</span>
        <button
          type="button"
          style={{ ...styles.button, backgroundColor: accent }}
          onClick={() => onSelectCourse && onSelectCourse(course)}
        >
          Xem khóa học
        </button>
      </div>
    </div>
  );
}

const styles = {
  cover: {
    margin: "-22px -22px 4px",
    height: "110px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "48px"
  },
  card: {
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    padding: "22px",
    overflow: "hidden",
    backgroundColor: "#ffffff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    gap: "12px",
    boxShadow: "0 8px 24px rgba(20, 32, 90, 0.08)"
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
    color: "#475569",
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical",
    overflow: "hidden"
  },
  footer: {
    marginTop: "auto",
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
