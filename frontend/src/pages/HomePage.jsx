import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";
import CourseCard from "../components/CourseCard";

const ROLE_LABELS = {
  student: "Sinh viên",
  instructor: "Giảng viên",
  admin: "Quản trị viên"
};

function readStoredUser() {
  try {
    const raw =
      localStorage.getItem("user") ||
      localStorage.getItem("currentUser") ||
      localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function HomePage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => readStoredUser());

  useEffect(() => {
    const syncUser = () => setCurrentUser(readStoredUser());
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, []);

  const role = currentUser?.role ? String(currentUser.role).toLowerCase() : null;
  const canCreateCourse = role === "instructor" || role === "admin";

  const handleQuickRoleSwitch = (nextRole) => {
    const updatedUser = {
      ...(currentUser || { name: `Demo ${ROLE_LABELS[nextRole]}` }),
      role: nextRole
    };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    setCurrentUser(null);
    navigate("/");
  };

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
        <nav style={styles.navMenu} aria-label="Điều hướng chính">
          <Link to="/courses" style={styles.navLink}>
            Danh sách khóa học
          </Link>
          {canCreateCourse && (
            <Link to="/courses/create" style={styles.createBtn}>
              + Tạo khóa học
            </Link>
          )}
        </nav>

        <div style={styles.headerActions}>
          {currentUser ? (
            <>
              <span style={styles.roleBadge}>
                {ROLE_LABELS[role] || role}
              </span>
              <span style={styles.welcomeText}>
                {currentUser.name || currentUser.email || "Tài khoản"}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                style={styles.logoutBtn}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <Link to="/courses" style={styles.loginBtn}>
              Vào khóa học
            </Link>
          )}
        </div>
      </header>

      <div style={styles.demoRoleBar}>
        <span style={styles.demoLabel}>Chuyển nhanh vai trò để kiểm thử UI:</span>
        {["student", "instructor", "admin"].map((r) => {
          const isCurrent = role === r;
          return (
            <button
              key={r}
              type="button"
              onClick={() => handleQuickRoleSwitch(r)}
              style={{
                ...styles.demoRoleBtn,
                ...(isCurrent ? styles.demoRoleBtnActive : {})
              }}
            >
              {ROLE_LABELS[r]}
            </button>
          );
        })}
      </div>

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
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap"
  },
  brand: {
    fontSize: "20px",
    fontWeight: 700,
    color: "#1d4ed8"
  },
  navMenu: {
    display: "flex",
    alignItems: "center",
    gap: "14px"
  },
  navLink: {
    textDecoration: "none",
    color: "#334155",
    fontSize: "14px",
    fontWeight: 500
  },
  createBtn: {
    textDecoration: "none",
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  roleBadge: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600
  },
  welcomeText: {
    fontSize: "14px",
    color: "#475569"
  },
  loginBtn: {
    textDecoration: "none",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600
  },
  logoutBtn: {
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#334155",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "13px",
    cursor: "pointer"
  },
  demoRoleBar: {
    backgroundColor: "#f1f5f9",
    borderBottom: "1px solid #e2e8f0",
    padding: "8px 28px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
    fontSize: "13px"
  },
  demoLabel: {
    color: "#475569",
    fontWeight: 500
  },
  demoRoleBtn: {
    padding: "4px 10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#334155",
    fontSize: "12px",
    cursor: "pointer"
  },
  demoRoleBtnActive: {
    backgroundColor: "#0f172a",
    borderColor: "#0f172a",
    color: "#ffffff",
    fontWeight: 600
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