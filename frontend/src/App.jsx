JavaScript
import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import CourseListPage from "./pages/CourseListPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import CreateCoursePage from "./pages/CreateCoursePage";
import LessonLearnPage from "./pages/LessonLearnPage";
import { mockCourses } from "./data/mockCourses";

export default function App() {
  const [courses, setCourses] = useState(mockCourses);
  const [enrolledIds, setEnrolledIds] = useState([]);

  const handleToggleEnroll = (courseId) => {
    setEnrolledIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleCreateCourse = (newCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/courses"
          element={
            <CourseListPage
              courses={courses}
              enrolledIds={enrolledIds}
              onToggleEnroll={handleToggleEnroll}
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
    </BrowserRouter>
  );
}