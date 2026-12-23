export const LESSON_DETAILS = {
  101: {
    goals: ["Hiểu công nghệ phần mềm là gì", "Nắm các giai đoạn của vòng đời phát triển (SDLC)", "Phân biệt mô hình Waterfall và Agile"],
    sections: [
      ["Công nghệ phần mềm là gì?", "Là việc áp dụng phương pháp kỹ thuật có hệ thống để xây dựng và bảo trì phần mềm. Mục tiêu là sản phẩm đúng yêu cầu, ít lỗi, đúng hạn và dễ nâng cấp."],
      ["Các giai đoạn của SDLC", "Khảo sát yêu cầu, phân tích và thiết kế, lập trình, kiểm thử, triển khai, bảo trì. Mỗi giai đoạn tạo ra một kết quả cụ thể như tài liệu yêu cầu, bản thiết kế hay báo cáo kiểm thử."],
      ["Waterfall và Agile", "Waterfall làm tuần tự từng giai đoạn, hợp với dự án có yêu cầu ổn định. Agile chia nhỏ công việc, giao sản phẩm thường xuyên, hợp với yêu cầu hay thay đổi."]
    ],
    practice: "Chọn hệ thống Mini LMS, liệt kê 3 yêu cầu chức năng và 2 yêu cầu phi chức năng."
  },
  102: {
    goals: ["Hiểu tinh thần Agile", "Nắm vai trò, sự kiện và tạo tác trong Scrum", "Viết được user story"],
    sections: [
      ["Ba vai trò", "Product Owner quyết định thứ tự ưu tiên. Scrum Master giúp nhóm làm đúng Scrum và gỡ vướng mắc. Developers tạo ra sản phẩm."],
      ["Các sự kiện", "Sprint là chu kỳ tối đa một tháng, gồm Sprint Planning, Daily Scrum, Sprint Review và Sprint Retrospective."],
      ["Ba tạo tác", "Product Backlog là danh sách việc của sản phẩm, Sprint Backlog là việc của sprint hiện tại, Increment là phần sản phẩm hoàn chỉnh."]
    ],
    practice: "Viết 3 user story cho Mini LMS theo mẫu: Là [vai trò], tôi muốn [việc] để [lợi ích]."
  },
  103: {
    goals: ["Phân biệt Git và GitHub", "Làm việc trên nhánh riêng", "Tạo và duyệt Pull Request"],
    sections: [
      ["Git và GitHub", "Git là công cụ quản lý phiên bản chạy trên máy bạn. GitHub là nơi lưu kho mã trên mạng để cả nhóm cùng làm."],
      ["Quy trình một tính năng", "git pull để lấy code mới, git checkout -b để tạo nhánh, sửa code, git add, git commit, rồi git push."],
      ["Pull Request", "Là đề nghị gộp nhánh vào main. Thành viên khác xem thay đổi, góp ý và approve trước khi merge."]
    ],
    practice: "Tạo một nhánh mới, sửa README, push và mở Pull Request."
  }
};
