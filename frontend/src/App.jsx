import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import CourseDetailPage from "./pages/CourseDetailPage";
import LessonLearnPage from "./pages/LessonLearnPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/courses/1" replace />} />
        <Route path="/courses/:id" element={<CourseDetailPage />} />
        <Route path="/courses/:id/learn/:lessonId" element={<LessonLearnPage />} />
      </Routes>
    </BrowserRouter>
  );
}