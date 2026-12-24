import "./HomeEffects.css";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";
import CourseCard from "../components/CourseCard";

const STORAGE_COURSES_KEY = "mini_lms_courses_v1";
const API_BASE_URL = "http://localhost:5000";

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

function readStoredCourses() {
  try {
    const raw = localStorage.getItem(STORAGE_COURSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Bỏ qua lỗi đọc localStorage
  }
  return mockCourses;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState(() => readStoredCourses());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => readStoredUser());

  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: "",
    instructor: "",
    category: "Công nghệ phần mềm",
    duration: "6 tuần",
    lessonsCount: 10,
    description: ""
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(courses));
    } catch {
      // Bỏ qua lỗi ghi localStorage
    }
  }, [courses]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/courses`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const list = Array.isArray(data) ? data : data.courses;
        if (Array.isArray(list) && list.length > 0) {
          setCourses((prev) => {
            const byId = new Map(prev.map((item) => [String(item.id), item]));
            list.forEach((item) => {
              if (item && item.id !== undefined) {
                byId.set(String(item.id), { ...byId.get(String(item.id)), ...item });
              }
            });
            return Array.from(byId.values());
          });
        }
      })
      .catch(() => {
        // Dùng dữ liệu localStorage / mockCourses nếu API chưa sẵn sàng
      });
    return () => {
      active = false;
    };
  }, []);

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

  const handleQuickCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newCourse.title.trim() || !newCourse.instructor.trim()) {
      alert("Vui lòng nhập đầy đủ tên khóa học và giảng viên!");
      return;
    }

    const payload = {
      id: Date.now(),
      title: newCourse.title.trim(),
      instructor: newCourse.instructor.trim(),
      category: newCourse.category.trim() || "Công nghệ phần mềm",
      duration: newCourse.duration.trim() || "6 tuần",
      lessonsCount: Number(newCourse.lessonsCount) || 8,
      description:
        newCourse.description.trim() ||
        "Khóa học mới được tạo và lưu trữ trên hệ thống."
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const saved = await res.json();
        const created = saved?.course || saved;
        if (created && created.id !== undefined) {
          payload.id = created.id;
        }
      }
    } catch {
      // Vẫn lưu vào state + localStorage để không mất dữ liệu
    }

    setCourses((prev) => [payload, ...prev]);
    setSelectedCategory("Tất cả");
    setNewCourse({
      title: "",
      instructor: "",
      category: "Công nghệ phần mềm",
      duration: "6 tuần",
      lessonsCount: 10,
      description: ""
    });
    setShowQuickCreate(false);
    alert("Đã tạo và lưu khóa học!");
  };

  const categories = useMemo(() => {
    const unique = new Set(courses.map((c) => c.category).filter(Boolean));
    return ["Tất cả", ...Array.from(unique)];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchCategory =
        selectedCategory === "Tất cả" || course.category === selectedCategory;
      const keyword = searchTerm.trim().toLowerCase();
      const matchSearch =
        !keyword ||
        (course.title || "").toLowerCase().includes(keyword) ||
        (course.instructor || "").toLowerCase().includes(keyword) ||
        (course.description || "").toLowerCase().includes(keyword);
      return matchCategory && matchSearch;
    });
  }, [courses, searchTerm, selectedCategory]);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brand}>Mini LMS</div>
        <nav style={styles.navMenu} aria-label="Điều hướng chính">
          <Link to="/courses" style={styles.navLink}>
            Danh sách khóa học
          </Link>
          {canCreateCourse && (
            <>
              <button
                type="button"
                onClick={() => setShowQuickCreate((prev) => !prev)}
                style={styles.createBtn}
              >
                {showQuickCreate ? "Đóng form tạo" : "+ Tạo khóa học nhanh"}
              </button>
              <Link to="/courses/create" style={styles.navLink}>
                Trang tạo đầy đủ
              </Link>
            </>
          )}
        </nav>

        <div style={styles.headerActions}>
          {currentUser ? (
            <>
              <span style={styles.roleBadge}>{ROLE_LABELS[role] || role}</span>
              <span style={styles.welcomeText}>
                {currentUser.name || currentUser.email || "Tài khoản"}
              </span>
              <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.loginBtn}>Đăng nhập</Link>
              <Link to="/register" style={styles.navLink}>Đăng ký</Link>
            </>
          )}
        </div>
      </header>

      <div style={styles.demoRoleBar}>
        <span style={styles.demoLabel}>Chế độ thử nghiệm:</span>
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

      <div className="hp-splash" aria-hidden="true">
        <span><i>📚</i><i>🎓</i><i>🚀</i></span>
        Mini LMS
      </div>

      <section className="hp-hero" style={styles.hero}>
        <style>{animationCss}</style>
        {["📚", "🎓", "💡", "✏️"].map((icon, i) => (
          <span key={icon} className={`hp-float hp-float-${i}`} aria-hidden="true">
            {icon}
          </span>
        ))}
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

      <div style={styles.stats}>
        {[
          [courses.length, "khóa học"],
          [categories.length - 1, "danh mục"],
          [courses.reduce((sum, c) => sum + (Number(c.lessonsCount) || 0), 0), "bài học"]
        ].map(([value, label]) => (
          <div key={label} style={styles.statItem}>
            <strong style={styles.statValue}>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <main style={styles.main}>
        {canCreateCourse && showQuickCreate && (
          <form onSubmit={handleQuickCreateSubmit} style={styles.quickForm}>
            <h3 style={styles.quickFormTitle}>Tạo khóa học mới</h3>
            <div style={styles.formGrid}>
              <input
                type="text"
                placeholder="Tên khóa học (VD: Công nghệ phần mềm)"
                value={newCourse.title}
                onChange={(e) => setNewCourse((p) => ({ ...p, title: e.target.value }))}
                style={styles.formInput}
              />
              <input
                type="text"
                placeholder="Giảng viên (VD: Trần Văn Long)"
                value={newCourse.instructor}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, instructor: e.target.value }))
                }
                style={styles.formInput}
              />
              <input
                type="text"
                placeholder="Danh mục"
                value={newCourse.category}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, category: e.target.value }))
                }
                style={styles.formInput}
              />
              <input
                type="text"
                placeholder="Thời lượng (VD: 6 tuần)"
                value={newCourse.duration}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, duration: e.target.value }))
                }
                style={styles.formInput}
              />
            </div>
            <textarea
              rows={2}
              placeholder="Mô tả ngắn khóa học..."
              value={newCourse.description}
              onChange={(e) =>
                setNewCourse((p) => ({ ...p, description: e.target.value }))
              }
              style={{ ...styles.formInput, width: "100%", boxSizing: "border-box", marginTop: "10px" }}
            />
            <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
              <button type="submit" style={styles.createBtn}>
                Lưu khóa học
              </button>
              <button
                type="button"
                onClick={() => setShowQuickCreate(false)}
                style={styles.logoutBtn}
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Danh sách khóa học</h2>
          <span style={styles.countText}>Hiển thị {filteredCourses.length} khóa học</span>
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
          <div className="hp-grid" style={styles.grid}>
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onSelectCourse={(item) => {
                  setSelectedCourse(item);
                  navigate(`/courses/${item.id}`, { state: { course: item } });
                }}
              />
            ))}
          </div>
        )}
      </main>

      <footer style={styles.siteFooter}>
        <strong>Mini LMS</strong>
        <span>Đồ án Hệ thống Quản lý Học tập Trực tuyến</span>
      </footer>
    </div>
  );
}

const animationCss = `
  div:has(> button + button + button):hover { opacity: 1 !important; }
  .hp-float { position: absolute; font-size: 44px; pointer-events: none; animation: hp-float 5s ease-in-out infinite; }
  .hp-float-0 { left: 9%; top: 18%; }
  .hp-float-1 { right: 10%; top: 14%; animation-delay: -1.2s; }
  .hp-float-2 { left: 15%; bottom: 14%; animation-delay: -2.4s; }
  .hp-float-3 { right: 15%; bottom: 18%; animation-delay: -3.6s; }
  @keyframes hp-float { 50% { transform: translateY(-16px) rotate(8deg); } }
  .hp-grid > div { transition: transform 0.2s, box-shadow 0.2s; }
  .hp-grid > div:hover { transform: translateY(-6px); box-shadow: 0 16px 32px rgba(20, 32, 90, 0.18) !important; }
  @media (max-width: 900px) { .hp-float { display: none; } }
  @media (prefers-reduced-motion: reduce) {
    .hp-float { animation: none; }
    .hp-grid > div { transition: none; }
  }
`;

const styles = {
  stats: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "48px",
    padding: "22px 16px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    color: "#64748b"
  },
  statItem: { display: "flex", flexDirection: "column", alignItems: "center" },
  statValue: { fontSize: "28px", color: "#14205a" },
  siteFooter: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
    padding: "28px 16px 96px",
    backgroundColor: "#14205a",
    color: "#dbe4ff",
    textAlign: "center"
  },
  page: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    fontFamily: "'Be Vietnam Pro', system-ui, sans-serif"
  },
  header: {
    zIndex: 10,
    top: 0,
    position: "sticky",
    backgroundColor: "#ffffff",
    boxShadow: "0 2px 12px rgba(20, 32, 90, 0.08)",
    padding: "14px max(24px, calc((100% - 1064px) / 2))",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap"
  },
  brand: {
    fontSize: "22px",
    fontWeight: 700,
    color: "#1d4ed8"
  },
  navMenu: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap"
  },
  navLink: {
    textDecoration: "none",
    color: "#334155",
    fontSize: "14px",
    fontWeight: 500
  },
  createBtn: {
    border: "none",
    textDecoration: "none",
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer"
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
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    color: "#334155",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "13px",
    cursor: "pointer"
  },
  demoRoleBar: {
    opacity: 0.6,
    transform: "scale(0.85)",
    transformOrigin: "bottom right",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.14)",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    zIndex: 20,
    bottom: "16px",
    right: "16px",
    position: "fixed",
    backgroundColor: "#ffffff",
    padding: "8px 12px",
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
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#cbd5e1",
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
    position: "relative",
    overflow: "hidden",
    background: "linear-gradient(135deg, #14205a, #2447b5)",
    padding: "56px max(24px, calc((100% - 1064px) / 2))",
    textAlign: "center"
  },
  heroTitle: {
    margin: "0 0 12px",
    fontSize: "clamp(28px, 4vw, 42px)",
    color: "#ffffff"
  },
  heroSubtitle: {
    margin: "0 auto 28px",
    maxWidth: "620px",
    fontSize: "16px",
    color: "#dbe4ff"
  },
  filterBar: {
    maxWidth: "820px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    alignItems: "center"
  },
  searchInput: {
    boxSizing: "border-box",
    width: "100%",
    maxWidth: "620px",
    padding: "15px 22px",
    borderRadius: "999px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#cbd5e1",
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
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#cbd5e1",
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
  quickForm: {
    backgroundColor: "#ffffff",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#cbd5e1",
    borderRadius: "10px",
    padding: "18px",
    marginBottom: "22px"
  },
  quickFormTitle: {
    margin: "0 0 12px",
    fontSize: "16px",
    color: "#0f172a"
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "10px"
  },
  formInput: {
    padding: "9px 12px",
    borderRadius: "8px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#cbd5e1",
    fontSize: "14px",
    fontFamily: "inherit"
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
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#a7f3d0",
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
    gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))",
    gap: "20px"
  }
};