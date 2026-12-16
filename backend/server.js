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

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});