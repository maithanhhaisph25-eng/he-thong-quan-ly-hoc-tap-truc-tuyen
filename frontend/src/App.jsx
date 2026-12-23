import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import CourseListPage from "./pages/CourseListPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import CreateCoursePage from "./pages/CreateCoursePage";
import LessonLearnPage from "./pages/LessonLearnPage";
import AuthPage from "./pages/AuthPage";
import { mockCourses } from "./data/mockCourses";

function AppContent() {
  const [courses, setCourses] = useState(mockCourses);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const navigate = useNavigate();

  const handleToggleEnroll = (courseId) => {
    setEnrolledIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleDeleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((course) => course.id !== courseId));
    setEnrolledIds((prev) => prev.filter((id) => id !== courseId));
  };

  const handleCreateCourse = (newCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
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
      <Route path="/courses/:id" element={<CourseDetailPage />} />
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