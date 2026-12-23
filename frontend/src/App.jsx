import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import CourseListPage from "./pages/CourseListPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import CreateCoursePage from "./pages/CreateCoursePage";
import LessonLearnPage from "./pages/LessonLearnPage";
import AuthPage from "./pages/AuthPage";
import { mockCourses } from "./data/mockCourses";

// Dùng chung kho dữ liệu với trang chủ để hai trang hiển thị giống nhau
const COURSES_KEY = "mini_lms_courses_v1";
const ENROLLED_KEY = "mini_lms_enrolled_v1";

function readList(key, fallback) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : fallback;
  } catch {
    return fallback;
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Trình duyệt chặn lưu thì bỏ qua
  }
}

function readCourses() {
  const list = readList(COURSES_KEY, []);
  return list.length > 0 ? list : mockCourses;
}

function AppContent() {
  const [courses, setCourses] = useState(readCourses);
  const [enrolledIds, setEnrolledIds] = useState(() => readList(ENROLLED_KEY, []));
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => saveList(ENROLLED_KEY, enrolledIds), [enrolledIds]);

  // Mỗi lần mở trang danh sách: đọc dữ liệu đã lưu rồi gộp với server
  useEffect(() => {
    if (pathname !== "/courses") return;
    let active = true;
    setCourses(readCourses());
    fetch("http://localhost:5000/api/courses")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const byId = new Map(readCourses().map((c) => [String(c.id), c]));
        data.forEach((c) => byId.set(String(c.id), { ...byId.get(String(c.id)), ...c }));
        const merged = Array.from(byId.values());
        saveList(COURSES_KEY, merged);
        setCourses(merged);
      })
      .catch(() => {
        // Server chưa chạy thì dùng dữ liệu đã lưu
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleToggleEnroll = (courseId) => {
    setEnrolledIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleDeleteCourse = (courseId) => {
    const rest = readCourses().filter((course) => String(course.id) !== String(courseId));
    saveList(COURSES_KEY, rest);
    setCourses(rest);
    setEnrolledIds((prev) => prev.filter((id) => String(id) !== String(courseId)));
  };

  const handleCreateCourse = (newCourse) => {
    saveList(COURSES_KEY, [newCourse, ...readCourses()]);
    navigate("/courses");
  };

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      <Route
        path="/courses"
        element={
          <CourseListPage
            courses={courses}
            enrolledIds={enrolledIds}
            onToggleEnroll={handleToggleEnroll}
            onDeleteCourse={handleDeleteCourse}
          />
        }
      />
      <Route
        path="/courses/create"
        element={<CreateCoursePage onCreateCourse={handleCreateCourse} />}
      />
      <Route path="/courses/:id" element={<CourseDetailPage onCourseDeleted={handleDeleteCourse} />} />
      <Route
        path="/courses/:id/learn/:lessonId"
        element={<LessonLearnPage />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}