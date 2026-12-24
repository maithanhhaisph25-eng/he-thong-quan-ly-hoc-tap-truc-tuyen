require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

const DATA_DIR = path.join(__dirname, 'data');
const COURSES_FILE = path.join(DATA_DIR, 'courses.json');

const DEFAULT_COURSES = [
  {
    id: 1,
    title: 'Nhập môn Công nghệ Phần mềm',
    instructor: 'ThS. Nguyễn Văn An',
    category: 'Công nghệ phần mềm',
    duration: '6 tuần',
    lessonsCount: 12,
    description:
      'Nắm vững quy trình phát triển phần mềm, Agile/Scrum, phân tích yêu cầu và quản lý dự án nhóm.'
  },
  {
    id: 2,
    title: 'Kiểm thử & Đảm bảo Chất lượng Phần mềm',
    instructor: 'ThS. Phạm Thu Hà',
    category: 'Công nghệ phần mềm',
    duration: '4 tuần',
    lessonsCount: 8,
    description:
      'Thực hành viết test case, kiểm thử chức năng, kiểm thử API và lập kế hoạch đảm bảo chất lượng.'
  }
];

function ensureCoursesFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(COURSES_FILE)) {
    fs.writeFileSync(COURSES_FILE, JSON.stringify(DEFAULT_COURSES, null, 2), 'utf8');
  }
}

function readCourses() {
  ensureCoursesFile();
  try {
    const raw = fs.readFileSync(COURSES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_COURSES];
  } catch {
    return [...DEFAULT_COURSES];
  }
}

function writeCourses(list) {
  ensureCoursesFile();
  fs.writeFileSync(COURSES_FILE, JSON.stringify(list, null, 2), 'utf8');
}

const corsOptions = {
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(cors(corsOptions));
app.use(express.json());

ensureCoursesFile();

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Mini LMS API is running' });
});

app.get('/api/courses', (req, res) => {
  const courses = readCourses();
  res.json(courses);
});

app.post('/api/courses', (req, res) => {
  const courses = readCourses();
  const course = {
    id: Date.now(),
    ...req.body,
  };
  courses.unshift(course);
  writeCourses(courses);
  res.status(201).json(course);
});

app.put('/api/courses/:id', (req, res) => {
  const courses = readCourses();
  const idx = courses.findIndex((c) => String(c.id) === String(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ message: 'Không tìm thấy khóa học' });
  }
  courses[idx] = { ...courses[idx], ...req.body, id: courses[idx].id };
  writeCourses(courses);
  res.json(courses[idx]);
});

app.delete('/api/courses/:id', (req, res) => {
  const courses = readCourses();
  const nextCourses = courses.filter((c) => String(c.id) !== String(req.params.id));
  if (nextCourses.length === courses.length) {
    return res.status(404).json({ message: 'Không tìm thấy khóa học' });
  }
  writeCourses(nextCourses);
  res.json({ deleted: true, id: req.params.id });
});

// API bài học
// Bài mẫu giống giao diện, được lưu lại ở lần thay đổi đầu tiên
const DEFAULT_LESSONS = [
  {
    id: 101,
    title: "Bài 1: Tổng quan về Công nghệ phần mềm",
    duration: "15 phút",
    videoUrl: "",
    content: "Khái niệm cơ bản về vòng đời phát triển phần mềm (SDLC).",
  },
  {
    id: 102,
    title: "Bài 2: Quy trình Agile & Khung làm việc Scrum",
    duration: "25 phút",
    videoUrl: "",
    content: "Vai trò Product Owner, Scrum Master, Developers và các nghi lễ Scrum.",
  },
  {
    id: 103,
    title: "Bài 3: Quản lý mã nguồn nhóm với Git & GitHub",
    duration: "30 phút",
    videoUrl: "",
    content: "Quy trình branch, commit, push và tạo Pull Request review code.",
  },
];

function withCourse(req, res, handler) {
  const courses = readCourses();
  const course = courses.find((c) => String(c.id) === String(req.params.id));
  if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
  if (!Array.isArray(course.lessons)) {
    course.lessons = DEFAULT_LESSONS.map((l) => ({ ...l }));
  }
  handler(course, () => {
    course.lessonsCount = course.lessons.length;
    writeCourses(courses);
  });
}

app.post('/api/courses/:id/lessons', (req, res) => {
  if (!req.body.title?.trim()) {
    return res.status(400).json({ message: 'Thiếu tên bài học' });
  }
  withCourse(req, res, (course, save) => {
    const lesson = { ...req.body, id: Date.now() };
    course.lessons.push(lesson);
    save();
    res.status(201).json(lesson);
  });
});

app.put('/api/courses/:id/lessons/:lessonId', (req, res) => { 
 if (typeof req.body.title !== 'string' || !req.body.title.trim()) {
    return res.status(400).json({ message: 'Thiếu tên bài học' });
}
  withCourse(req, res, (course, save) => {
    const lesson = course.lessons.find((l) => String(l.id) === req.params.lessonId);
    if (!lesson) return res.status(404).json({ message: 'Không tìm thấy bài học' });
    Object.assign(lesson, req.body, { id: lesson.id });
    save();
    res.json(lesson);
  });
});

app.delete('/api/courses/:id/lessons/:lessonId', (req, res) => {
  withCourse(req, res, (course, save) => {
    const rest = course.lessons.filter((l) => String(l.id) !== req.params.lessonId);
    if (rest.length === course.lessons.length) {
      return res.status(404).json({ message: 'Không tìm thấy bài học' });
    }
    course.lessons = rest;
    save();
    res.json({ deleted: true });
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
