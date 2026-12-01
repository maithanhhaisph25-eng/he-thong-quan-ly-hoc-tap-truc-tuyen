import React, { useMemo, useState } from "react";
import { mockCourses } from "../data/mockCourses";
import CourseCard from "../components/CourseCard";

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const categories = useMemo(() => {
    const unique = new Set(mockCourses.map((c) => c.category));
    return ["Tất cả", ...Array.from(unique)];
  }, []);

  const filteredCourses = useMemo(() => {
    return mockCourses.filter((course) => {
      const matchCategory =
        selectedCategory === "Tất cả" || course.category === selectedCategory;
      const keyword = searchTerm.trim().toLowerCase();
      const matchSearch =
        !keyword ||
        course.title.toLowerCase().includes(keyword) ||
        course.instructor.toLowerCase().includes(keyword) ||
        course.description.toLowerCase().includes(keyword);
      return matchCategory && matchSearch;
    });
  }, [searchTerm, selectedCategory]);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brand}>Mini LMS</div>
        <div style={styles.headerActions}>
          <span style={styles.welcomeText}>Hệ thống học tập trực tuyến</span>
        </div>
      </header>

      <section style={styles.hero}>
        <h1 style={styles.heroTitle}>Khám phá các khóa học trực tuyến</h1>
        <p style={styles.heroSubtitle}>
          Theo dõi bài giảng, ôn tập kiến thức và phát triển kỹ năng cùng giảng viên và bạn học.
        </p>

        <div style={styles.filterBar}>
          <input
            type="text"
            placeholder="Tìm theo tên khóa học hoặc giảng viên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <div style={styles.categoryList}>
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    ...styles.catButton,
                    ...(active ? styles.catButtonActive : {})
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main style={styles.main}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Danh sách khóa học</h2>
          <span style={styles.countText}>
            Hiển thị {filteredCourses.length} khóa học
          </span>
        </div>

        {selectedCourse && (
          <div style={styles.noticeBox}>
            <div>
              <strong>Đã chọn:</strong> {selectedCourse.title} ({selectedCourse.instructor})
            </div>
            <button
              type="button"
              onClick={() => setSelectedCourse(null)}
              style={styles.closeBtn}
            >
              Đóng
            </button>
          </div>
        )}

        {filteredCourses.length === 0 ? (
          <p style={styles.emptyText}>
            Không tìm thấy khóa học phù hợp với từ khóa hoặc danh mục đã chọn.
          </p>
        ) : (
          <div style={styles.grid}>
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onSelectCourse={(item) => setSelectedCourse(item)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    fontFamily: "system-ui, -apple-system, sans-serif"
  },
  header: {
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    padding: "14px 28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  brand: {
    fontSize: "20px",
    fontWeight: 700,
    color: "#1d4ed8"
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  welcomeText: {
    fontSize: "14px",
    color: "#475569"
  },
  hero: {
    backgroundColor: "#eff6ff",
    borderBottom: "1px solid #dbeafe",
    padding: "36px 28px",
    textAlign: "center"
  },
  heroTitle: {
    margin: "0 0 8px",
    fontSize: "28px",
    color: "#0f172a"
  },
  heroSubtitle: {
    margin: "0 auto 22px",
    maxWidth: "620px",
    fontSize: "15px",
    color: "#475569"
  },
  filterBar: {
    maxWidth: "820px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    alignItems: "center"
  },
  searchInput: {
    width: "100%",
    maxWidth: "480px",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    backgroundColor: "#ffffff"
  },
  categoryList: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px"
  },
  catButton: {
    padding: "6px 14px",
    borderRadius: "999px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontSize: "13px",
    cursor: "pointer"
  },
  catButtonActive: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
    color: "#ffffff",
    fontWeight: 600
  },
  main: {
    maxWidth: "1120px",
    margin: "0 auto",
    padding: "28px"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: "18px"
  },
  sectionTitle: {
    margin: 0,
    fontSize: "20px",
    color: "#0f172a"
  },
  countText: {
    fontSize: "14px",
    color: "#64748b"
  },
  noticeBox: {
    backgroundColor: "#ecfdf5",
    border: "1px solid #a7f3d0",
    color: "#065f46",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  closeBtn: {
    border: "none",
    backgroundColor: "#059669",
    color: "#ffffff",
    padding: "4px 10px",
    borderRadius: "6px",
    cursor: "pointer"
  },
  emptyText: {
    textAlign: "center",
    color: "#64748b",
    padding: "32px 0"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "20px"
  }
};
