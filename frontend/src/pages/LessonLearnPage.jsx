import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "./LessonLearnPage.css";
import { LESSON_DETAILS } from "../data/lessonDetails";

function getCurrentUser() {
  try {
    const rawUser = localStorage.getItem("user");
    if (rawUser) return JSON.parse(rawUser);

    const token = localStorage.getItem("token");
    if (token && token.split(".").length === 3) {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return { email: payload.email, role: payload.role };
    }
  } catch {
    return null;
  }
  return null;
}

function getYoutubeEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith("/embed/")) return url;
    }
  } catch {
    return "";
  }
  return "";
}

const DEFAULT_QUIZ_QUESTIONS = [
  {
    id: "q1",
    question: "Chu kỳ làm việc lặp lại ngắn trong Scrum được gọi là gì?",
    options: ["Sprint", "Milestone", "Waterfall", "Release"],
    correctAnswer: "Sprint",
  },
  {
    id: "q2",
    question: "Cơ chế trên GitHub dùng để kiểm tra chéo code trước khi gộp vào nhánh chính là gì?",
    options: ["Pull Request", "Stash", "Rebase", "Cherry-pick"],
    correctAnswer: "Pull Request",
  },
  {"id": "q3", "question": "Scrum Master có nhiệm vụ chính là gì?", "options": ["Giúp nhóm làm đúng Scrum và gỡ vướng mắc", "Viết toàn bộ code", "Quyết định lương", "Thiết kế logo"], "correctAnswer": "Giúp nhóm làm đúng Scrum và gỡ vướng mắc"},
  {"id": "q4", "question": "Ai quyết định thứ tự ưu tiên của Product Backlog?", "options": ["Scrum Master", "Product Owner", "Tester", "Khách truy cập"], "correctAnswer": "Product Owner"},
  {"id": "q5", "question": "Daily Scrum thường kéo dài tối đa bao lâu?", "options": ["1 giờ", "2 giờ", "15 phút", "Cả buổi sáng"], "correctAnswer": "15 phút"},
  {"id": "q6", "question": "Lệnh nào tạo nhánh mới và chuyển sang nhánh đó?", "options": ["git commit -m", "git push", "git status", "git checkout -b"], "correctAnswer": "git checkout -b"},
  {"id": "q7", "question": "Lệnh nào tải thay đổi mới từ GitHub và gộp vào máy?", "options": ["git pull", "git add", "git init", "git log"], "correctAnswer": "git pull"},
  {"id": "q8", "question": "SDLC là viết tắt của gì?", "options": ["Ngôn ngữ truy vấn dữ liệu", "Vòng đời phát triển phần mềm", "Chuẩn thiết kế giao diện", "Công cụ kiểm thử"], "correctAnswer": "Vòng đời phát triển phần mềm"},
  {"id": "q9", "question": "Mô hình nào làm tuần tự từng giai đoạn?", "options": ["Scrum", "Kanban", "Waterfall", "Agile"], "correctAnswer": "Waterfall"},
  {"id": "q10", "question": "Yêu cầu nào là phi chức năng?", "options": ["Đăng ký khóa học", "Đăng nhập", "Nộp bài quiz", "Trang tải dưới 2 giây"], "correctAnswer": "Trang tải dưới 2 giây"},
  {"id": "q11", "question": "Kiểm thử từng hàm riêng lẻ gọi là gì?", "options": ["Unit test", "Kiểm thử chấp nhận", "Kiểm thử hệ thống", "Kiểm thử tải"], "correctAnswer": "Unit test"},
  {"id": "q12", "question": "Sự kiện nào để nhóm rút kinh nghiệm sau Sprint?", "options": ["Sprint Planning", "Sprint Retrospective", "Daily Scrum", "Release"], "correctAnswer": "Sprint Retrospective"},
];

export default function LessonLearnPage() {
  const { id, lessonId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toLowerCase();
  const isStaff = role === "instructor" || role === "admin";

  useEffect(() => {
    if (!currentUser) {
      alert("Vui lòng đăng nhập để truy cập trang học bài!");
      navigate("/login");
    }
  }, [currentUser, navigate]);

  const initialLessons = [
    {
      id: "101",
      title: "Bài 1: Tổng quan về Công nghệ phần mềm",
      videoUrl: "",
      content:
        "Công nghệ phần mềm là lĩnh vực áp dụng các nguyên lý kỹ thuật vào việc thiết kế, phát triển, kiểm thử và bảo trì phần mềm một cách có hệ thống.",
    },
    {
      id: "102",
      title: "Bài 2: Quy trình Agile & Khung làm việc Scrum",
      videoUrl: "",
      content:
        "Scrum chia dự án thành các chu kỳ ngắn (Sprint từ 1-4 tuần) giúp nhóm liên tục bàn giao sản phẩm hoạt động được và thích ứng nhanh với thay đổi.",
    },
    {
      id: "103",
      title: "Bài 3: Quản lý mã nguồn nhóm với Git & GitHub",
      videoUrl: "",
      content:
        "Mỗi thành viên làm việc trên một nhánh (branch) riêng biệt và tạo Pull Request để kiểm tra chéo mã nguồn trước khi gộp vào nhánh chính main.",
    },
  ];

  const [lessons, setLessons] = useState(() => {
    const stateLesson = location.state?.lesson;
    if (stateLesson && String(stateLesson.id)) {
      const targetId = String(stateLesson.id);
      const exists = initialLessons.some((l) => l.id === targetId);
      if (exists) {
        return initialLessons.map((l) =>
          l.id === targetId
            ? {
                ...l,
                title: stateLesson.title || l.title,
                videoUrl: stateLesson.videoUrl || l.videoUrl || "",
                content: stateLesson.content || l.content,
              }
            : l
        );
      }
      return [
        ...initialLessons,
        {
          id: targetId,
          title: stateLesson.title || `Bài học ${targetId}`,
          videoUrl: stateLesson.videoUrl || "",
          content: stateLesson.content || "Nội dung đang được cập nhật.",
        },
      ];
    }
    return initialLessons;
  });

  const currentLesson =
    lessons.find((l) => String(l.id) === String(lessonId)) || lessons[0];

  const [completedIds, setCompletedIds] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: currentLesson.title,
    videoUrl: currentLesson.videoUrl || "",
    content: currentLesson.content || "",
  });

  const [showQuiz, setShowQuiz] = useState(false);
  const [showQuizManager, setShowQuizManager] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState(DEFAULT_QUIZ_QUESTIONS);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submittedResult, setSubmittedResult] = useState(null);
  const [newQuestion, setNewQuestion] = useState({
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOption: "optionA",
  });

  useEffect(() => {
    setIsEditing(false);
    setEditForm({
      title: currentLesson.title,
      videoUrl: currentLesson.videoUrl || "",
      content: currentLesson.content || "",
    });
  }, [currentLesson.id, currentLesson.title, currentLesson.videoUrl, currentLesson.content]);

  const markAsCompleted = () => {
    if (!completedIds.includes(currentLesson.id)) {
      setCompletedIds([...completedIds, currentLesson.id]);
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editForm.title.trim()) {
      alert("Vui lòng nhập tiêu đề bài giảng!");
      return;
    }
    setLessons((prev) =>
      prev.map((item) =>
        item.id === currentLesson.id
          ? {
              ...item,
              title: editForm.title.trim(),
              videoUrl: editForm.videoUrl.trim(),
              content: editForm.content.trim(),
            }
          : item
      )
    );
    setIsEditing(false);
    alert("Đã cập nhật bài giảng!");
  };

  const handleAddQuizQuestion = (e) => {
    e.preventDefault();
    const questionText = newQuestion.question.trim();
    const options = [
      newQuestion.optionA.trim(),
      newQuestion.optionB.trim(),
      newQuestion.optionC.trim(),
      newQuestion.optionD.trim(),
    ];

    if (!questionText || options.some((opt) => !opt)) {
      alert("Vui lòng nhập đầy đủ câu hỏi và cả 4 đáp án!");
      return;
    }

    const correctMap = {
      optionA: options[0],
      optionB: options[1],
      optionC: options[2],
      optionD: options[3],
    };

    const newItem = {
      id: `q-${Date.now()}`,
      question: questionText,
      options,
      correctAnswer: correctMap[newQuestion.correctOption],
    };

    setQuizQuestions((prev) => [...prev, newItem]);
    setSubmittedResult(null);
    setNewQuestion({
      question: "",
      optionA: "",
      optionB: "",
      optionC: "",
      optionD: "",
      correctOption: "optionA",
    });
  };

  const handleDeleteQuizQuestion = (questionId) => {
    setQuizQuestions((prev) => prev.filter((q) => q.id !== questionId));
    setSelectedAnswers((prev) => {
      const updated = { ...prev };
      delete updated[questionId];
      return updated;
    });
    setSubmittedResult(null);
  };

  if (!currentUser) return null;

  const embedUrl = getYoutubeEmbedUrl(currentLesson.videoUrl);

  const lessonIndex = lessons.findIndex((l) => String(l.id) === String(currentLesson.id));
  const doneCount = lessons.filter((l) => completedIds.includes(l.id)).length;
  const goTo = (lesson) => navigate(`/courses/${id || 1}/learn/${lesson.id}`);
  const roleLabel = { student: "Sinh viên", instructor: "Giảng viên", admin: "Quản trị viên" }[role] || "Khách";

  const detail = LESSON_DETAILS[currentLesson.id];

  return (
    <div className="lp">
      <aside className="lp-side">
        <button className="lp-back" onClick={() => navigate(`/courses/${id || 1}`)}>
          ← Quay lại chi tiết khóa học
        </button>
        <h4>Danh sách bài giảng</h4>
        <div className="lp-role">Đã hoàn thành {doneCount}/{lessons.length} bài · {roleLabel}</div>
        <div className="lp-bar">
          <div style={{ width: `${lessons.length ? (doneCount / lessons.length) * 100 : 0}%` }} />
        </div>
        {lessons.map((lesson, i) => {
          const isActive = String(lesson.id) === String(currentLesson.id);
          const isDone = completedIds.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              style={{ animationDelay: `${i * 0.1}s` }}
              className={`lp-item${isActive ? " on" : ""}${isDone ? " done" : ""}`}
              onClick={() => goTo(lesson)}
            >
              <span className="lp-num">{isDone ? "✓" : i + 1}</span>
              <span>{lesson.title.replace(/^Bài\s*\d+\s*:\s*/, "")}</span>
            </button>
          );
        })}
      </aside>

      <main className="lp-main">
        <div className="lp-hero">
          <h2>{currentLesson.title}</h2>
          <span>Bài {lessonIndex + 1} trong {lessons.length} bài giảng</span>
        </div>

        {currentLesson.videoUrl && (
          <div style={{ marginBottom: "20px" }}>
            {embedUrl ? (
              <iframe
                width="100%"
                height="360"
                src={embedUrl}
                title={currentLesson.title}
                allowFullScreen
                style={{ border: "1px solid #ddd", borderRadius: "8px" }}
              />
            ) : (
              <div style={{ padding: "12px 16px", background: "#eef4ff", borderRadius: "8px" }}>
                🎬 Link video bài giảng:{" "}
                <a href={currentLesson.videoUrl} target="_blank" rel="noreferrer">
                  {currentLesson.videoUrl}
                </a>
              </div>
            )}
          </div>
        )}

        <div className="lp-content" key={currentLesson.id}>
          <p>{currentLesson.content}</p>
          {detail && (
            <>
              <h3>Mục tiêu bài học</h3>
              <ul>{detail.goals.map((g) => <li key={g}>{g}</li>)}</ul>
              <h3>Nội dung chính</h3>
              {detail.sections.map(([title, text], i) => (
                <details key={title} className="lp-sec" style={{ animationDelay: `${i * 0.12}s` }} open={i === 0}>
                  <summary>{title}</summary>
                  <p>{text}</p>
                </details>
              ))}
              <div className="lp-practice"><strong>Bài tập thực hành:</strong> {detail.practice}</div>
            </>
          )}
        </div>

        {isStaff && isEditing && (
          <form
            onSubmit={handleSaveEdit}
            style={{
              background: "#fafaff",
              border: "1px solid #d8d4f2",
              borderRadius: "8px",
              padding: "18px",
              marginBottom: "20px",
            }}
          >
            <h4 style={{ marginTop: 0, color: "#403294" }}>Chỉnh sửa bài giảng</h4>
            <div style={{ marginBottom: "10px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
                Tiêu đề bài giảng
              </label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                style={{ width: "100%", padding: "8px 10px", borderRadius: "10px", border: "1px solid #ccc", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ marginBottom: "10px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
                Link video bài giảng
              </label>
              <input
                type="text"
                value={editForm.videoUrl}
                onChange={(e) => setEditForm((prev) => ({ ...prev, videoUrl: e.target.value }))}
                placeholder="https://www.youtube.com/watch?v=..."
                style={{ width: "100%", padding: "8px 10px", borderRadius: "10px", border: "1px solid #ccc", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
                Nội dung bài học
              </label>
              <textarea
                rows={4}
                value={editForm.content}
                onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                style={{ width: "100%", padding: "8px 10px", borderRadius: "10px", border: "1px solid #ccc", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="submit"
                style={{
                  padding: "8px 16px",
                  background: "#0052cc",
                  color: "#fff",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Lưu bài giảng
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  padding: "8px 14px",
                  background: "#e2e8f0",
                  color: "#1e293b",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                }}
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            onClick={markAsCompleted}
            style={{
              padding: "12px 20px",
              fontWeight: 600,
              background: "#00875a",
              color: "#fff",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            {completedIds.includes(currentLesson.id) ? "Đã hoàn thành bài học ✓" : "Đánh dấu hoàn thành"}
          </button>

          <button
            onClick={() => {
              if (!role) {
                alert("Vui lòng đăng nhập để làm bài kiểm tra (Quiz)!");
                return;
              }
              setShowQuiz((prev) => !prev);
              setShowQuizManager(false);
            }}
            style={{
              padding: "12px 20px",
              fontWeight: 600,
              background: "#ff991f",
              color: "#fff",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            {showQuiz ? "Đóng bài kiểm tra (Quiz)" : "Làm bài kiểm tra (Quiz)"}
          </button>

          {isStaff && (
            <button
              onClick={() => {
                setShowQuizManager((prev) => !prev);
                setShowQuiz(false);
              }}
              style={{
                padding: "12px 20px",
              fontWeight: 600,
                background: "#1976d2",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
              }}
            >
              {showQuizManager ? "Đóng quản lý Quiz" : "Quản lý Quiz"}
            </button>
          )}

          {isStaff && (
            <button
              onClick={() => setIsEditing((prev) => !prev)}
              style={{
                padding: "12px 20px",
              fontWeight: 600,
                background: "#6554c0",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
              }}
            >
              {isEditing ? "Đóng chỉnh sửa" : "Chỉnh sửa bài giảng"}
            </button>
          )}
        </div>

        {isStaff && showQuizManager && (
          <div
            style={{
              marginTop: "16px",
              padding: "18px",
              border: "1px solid #bbdefb",
              borderRadius: "8px",
              background: "#f0f7ff",
            }}
          >
            <h3 style={{ marginTop: 0, color: "#0d47a1" }}>
              Quản lý câu hỏi Quiz ({quizQuestions.length} câu)
            </h3>

            <form onSubmit={handleAddQuizQuestion} style={{ marginBottom: "18px" }}>
              <div style={{ marginBottom: "10px" }}>
                <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
                  Nội dung câu hỏi mới
                </label>
                <input
                  type="text"
                  value={newQuestion.question}
                  onChange={(e) => setNewQuestion((prev) => ({ ...prev, question: e.target.value }))}
                  placeholder="Nhập câu hỏi trắc nghiệm..."
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "10px", border: "1px solid #90caf9", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }}>
                <input
                  type="text"
                  value={newQuestion.optionA}
                  onChange={(e) => setNewQuestion((prev) => ({ ...prev, optionA: e.target.value }))}
                  placeholder="Đáp án A"
                  style={{ padding: "8px 10px", borderRadius: "10px", border: "1px solid #90caf9" }}
                />
                <input
                  type="text"
                  value={newQuestion.optionB}
                  onChange={(e) => setNewQuestion((prev) => ({ ...prev, optionB: e.target.value }))}
                  placeholder="Đáp án B"
                  style={{ padding: "8px 10px", borderRadius: "10px", border: "1px solid #90caf9" }}
                />
                <input
                  type="text"
                  value={newQuestion.optionC}
                  onChange={(e) => setNewQuestion((prev) => ({ ...prev, optionC: e.target.value }))}
                  placeholder="Đáp án C"
                  style={{ padding: "8px 10px", borderRadius: "10px", border: "1px solid #90caf9" }}
                />
                <input
                  type="text"
                  value={newQuestion.optionD}
                  onChange={(e) => setNewQuestion((prev) => ({ ...prev, optionD: e.target.value }))}
                  placeholder="Đáp án D"
                  style={{ padding: "8px 10px", borderRadius: "10px", border: "1px solid #90caf9" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                <label style={{ fontWeight: "bold" }}>
                  Đáp án đúng:{" "}
                  <select
                    value={newQuestion.correctOption}
                    onChange={(e) => setNewQuestion((prev) => ({ ...prev, correctOption: e.target.value }))}
                    style={{ padding: "6px 10px", borderRadius: "10px", border: "1px solid #90caf9" }}
                  >
                    <option value="optionA">Đáp án A</option>
                    <option value="optionB">Đáp án B</option>
                    <option value="optionC">Đáp án C</option>
                    <option value="optionD">Đáp án D</option>
                  </select>
                </label>

                <button
                  type="submit"
                  style={{
                    padding: "8px 16px",
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  + Thêm câu hỏi
                </button>
              </div>
            </form>

            <div>
              {quizQuestions.length === 0 ? (
                <p style={{ color: "#555", margin: 0 }}>Chưa có câu hỏi nào. Hãy thêm câu hỏi mới ở trên.</p>
              ) : (
                quizQuestions.map((q, index) => (
                  <div
                    key={q.id}
                    style={{
                      background: "#fff",
                      border: "1px solid #d0e3f7",
                      borderRadius: "10px",
                      padding: "10px 14px",
                      marginBottom: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <strong>
                        Câu {index + 1}: {q.question}
                      </strong>
                      <div style={{ fontSize: "13px", color: "#2e7d32", marginTop: "4px" }}>
                        Đáp án đúng: {q.correctAnswer}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuizQuestion(q.id)}
                      style={{
                        padding: "6px 12px",
                        background: "#d32f2f",
                        color: "#fff",
                        border: "none",
                        borderRadius: "10px",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      Xóa
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {showQuiz && (
          <div
            style={{
              marginTop: "16px",
              padding: "16px",
              border: "1px solid #d0d7de",
              borderRadius: "8px",
              background: "#f8fafc",
            }}
          >
            <h3 style={{ marginTop: 0 }}>Bài kiểm tra trắc nghiệm</h3>

            {quizQuestions.length === 0 ? (
              <p style={{ color: "#555" }}>Hiện chưa có câu hỏi nào trong bài kiểm tra này.</p>
            ) : (
              <>
                {quizQuestions.map((q, index) => (
                  <div key={q.id} className="qz-q" style={{ marginBottom: "14px", animationDelay: `${index * 0.08}s` }}>
                    <p style={{ fontWeight: "bold", marginBottom: "6px" }}>
                      Câu {index + 1}: {q.question}
                    </p>
                    {q.options.map((opt) => (
                      <label
                        key={opt}
                        className={`qz-opt ${
                          submittedResult
                            ? opt === q.correctAnswer
                              ? "right"
                              : selectedAnswers[q.id] === opt ? "wrong" : ""
                            : selectedAnswers[q.id] === opt ? "picked" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${index}`}
                          value={opt}
                          disabled={Boolean(submittedResult)}
                          checked={selectedAnswers[q.id] === opt}
                          onChange={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt }))
                          }
                        />{" "}
                        {opt}
                      </label>
                    ))}
                  </div>
                ))}

                {!submittedResult ? (
                  <button
                    onClick={() => {
                      const unanswered = quizQuestions.filter((q) => !selectedAnswers[q.id]);
                      if (unanswered.length > 0) {
                        alert("Bạn hãy chọn đáp án cho tất cả câu hỏi trước khi nộp bài!");
                        return;
                      }

                      let correctCount = 0;
                      quizQuestions.forEach((q) => {
                        if (selectedAnswers[q.id] === q.correctAnswer) {
                          correctCount += 1;
                        }
                      });

                      const score = Math.round((correctCount / quizQuestions.length) * 100) / 10;
                      setSubmittedResult({
                        correctCount,
                        total: quizQuestions.length,
                        score,
                        answers: selectedAnswers,
                      });
                    }}
                    style={{
                      padding: "10px 20px",
                      background: "#1565c0",
                      color: "#fff",
                      border: "none",
                      borderRadius: "10px",
                      cursor: "pointer",
                    }}
                  >
                    Nộp bài
                  </button>
                ) : (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "12px",
                      borderRadius: "10px",
                      background: "#e8f5e9",
                      border: "1px solid #81c784",
                    }}
                  >
                    <p style={{ margin: "0 0 6px 0", fontWeight: "bold" }}>
                      Đã nộp bài thành công!
                    </p>
                    <span className="qz-face">
                      {submittedResult.score >= 8 ? "🥳" : submittedResult.score >= 5 ? "😎" : "💪"}
                    </span>
                    {submittedResult.score >= 5 &&
                      Array.from({ length: 30 }, (_, i) => (
                        <span
                          key={i}
                          className="qz-confetti"
                          aria-hidden="true"
                          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 0.15}s` }}
                        >
                          {["🎉", "⭐", "🎈", "✨"][i % 4]}
                        </span>
                      ))}
                    <button type="button" onClick={() => { setSelectedAnswers({}); setSubmittedResult(null); }}>
                      Làm lại
                    </button>
                    <p style={{ margin: 0 }}>
                      Số câu đúng: {submittedResult.correctCount}/{submittedResult.total} — Điểm:{" "}
                      <strong>{submittedResult.score}/10</strong>
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        <div className="lp-nav">
          <button type="button" disabled={lessonIndex <= 0} onClick={() => goTo(lessons[lessonIndex - 1])}>
            ← Bài trước
          </button>
          <button type="button" disabled={lessonIndex >= lessons.length - 1} onClick={() => goTo(lessons[lessonIndex + 1])}>
            Bài tiếp theo →
          </button>
        </div>
      </main>
    </div>
  );
}
