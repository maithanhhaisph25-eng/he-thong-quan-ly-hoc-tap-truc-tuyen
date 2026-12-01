mkdir -p src/data
cat << 'EOF' > src/data/mockCourses.js
export const mockCourses = [
  {
    id: 1,
    title: "Nhập môn Công nghệ Phần mềm",
    instructor: "ThS. Nguyễn Văn An",
    category: "Công nghệ phần mềm",
    lessonsCount: 12,
    duration: "6 tuần",
    description:
      "Nắm vững quy trình phát triển phần mềm, Agile/Scrum, phân tích yêu cầu và quản lý dự án nhóm."
  },
  {
    id: 2,
    title: "Thiết kế Cơ sở Dữ liệu Quan hệ & SQL",
    instructor: "TS. Trần Thị Bình",
    category: "Cơ sở dữ liệu",
    lessonsCount: 10,
    duration: "5 tuần",
    description:
      "Học cách thiết kế mô hình ER, chuẩn hóa dữ liệu (1NF, 2NF, 3NF) và viết truy vấn SQL tối ưu với MySQL."
  },
  {
    id: 3,
    title: "Phát triển Web Frontend Hiện đại",
    instructor: "ThS. Lê Minh Khoa",
    category: "Lập trình Web",
    lessonsCount: 14,
    duration: "7 tuần",
    description:
      "Xây dựng giao diện người dùng trực quan, responsive và tương tác mượt mà cho ứng dụng web."
  },
  {
    id: 4,
    title: "Kiểm thử & Đảm bảo Chất lượng Phần mềm",
    instructor: "ThS. Phạm Thu Hà",
    category: "Công nghệ phần mềm",
    lessonsCount: 8,
    duration: "4 tuần",
    description:
      "Thực hành viết test case, kiểm thử chức năng, kiểm thử API và lập kế hoạch đảm bảo chất lượng."
  }
];
EOF
