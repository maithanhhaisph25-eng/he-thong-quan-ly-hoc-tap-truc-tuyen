import { useState } from "react";
import "./Quiz.css";

// [câu hỏi, đáp án ĐÚNG luôn đứng đầu, 3 đáp án sai] - thứ tự được xáo khi hiển thị
const DEFAULT_QUESTIONS = [
  ["Chu kỳ làm việc lặp lại ngắn trong Scrum được gọi là gì?", "Sprint", "Milestone", "Waterfall", "Release"],
  ["Cơ chế trên GitHub dùng để kiểm tra chéo code trước khi gộp vào nhánh chính là gì?", "Pull Request", "Stash", "Rebase", "Cherry-pick"],
  ["Ai chịu trách nhiệm sắp xếp ưu tiên Product Backlog?", "Product Owner", "Scrum Master", "Developer", "Tester"],
  ["Buổi họp ngắn hằng ngày của nhóm Scrum gọi là gì?", "Daily Scrum", "Sprint Review", "Sprint Planning", "Retrospective"],
  ["Lệnh nào tải repository từ xa về máy lần đầu?", "git clone", "git push", "git commit", "git init"],
  ["Lệnh nào tạo nhánh mới và chuyển sang nhánh đó?", "git switch -c", "git merge", "git log", "git status"],
  ["Trong CSDL quan hệ, khóa chính dùng để làm gì?", "Định danh duy nhất mỗi bản ghi", "Mã hóa dữ liệu", "Sắp xếp các cột", "Sao lưu bảng"],
  ["Câu lệnh SQL nào dùng để lấy dữ liệu?", "SELECT", "UPDATE", "INSERT", "DELETE"],
  ["Mã trạng thái HTTP 404 nghĩa là gì?", "Không tìm thấy tài nguyên", "Thành công", "Lỗi máy chủ", "Chưa đăng nhập"],
  ["Trong React, hook nào dùng để lưu trạng thái?", "useState", "useRoute", "useStyle", "useClass"],
  ["Sơ đồ nào mô tả các thực thể và quan hệ trong CSDL?", "ERD", "Use Case", "Gantt", "Sequence"],
  ["Phương thức HTTP nào thường dùng để tạo tài nguyên mới?", "POST", "GET", "DELETE", "HEAD"],
];

const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((p) => p[1]);
const build = (qs) => shuffle(qs).map(([q, right, ...wrong]) => ({ q, right, options: shuffle([right, ...wrong]) }));

export default function Quiz({ questions = DEFAULT_QUESTIONS, onFinish }) {
  const [list, setList] = useState(() => build(questions));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const done = index >= list.length;
  const item = list[index];

  const choose = (option) => {
    if (picked) return;
    setPicked(option);
    const ok = option === item.right;
    setScore((s) => s + (ok ? 1 : 0));
    setStreak((s) => (ok ? s + 1 : 0));
  };
  const next = () => {
    if (index + 1 === list.length) onFinish?.({ score, total: list.length });
    setIndex(index + 1);
    setPicked(null);
  };
  const restart = () => {
    setList(build(questions));
    setIndex(0); setPicked(null); setScore(0); setStreak(0);
  };
  const confetti = (n) => (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: n }, (_, k) => (
        <i key={k} style={{ "--x": `${(k * 37) % 100}%`, "--d": `${(k % 7) * 0.08}s`, "--h": k * 47 }} />
      ))}
    </div>
  );

  if (done) {
    const pct = score / list.length;
    return (
      <div className="quiz result">
        {pct >= 0.7 && confetti(60)}
        <div className="trophy">{pct >= 0.7 ? "🏆" : pct >= 0.4 ? "👍" : "💪"}</div>
        <h2>Bạn đúng {score}/{list.length} câu</h2>
        <p>{pct >= 0.7 ? "Xuất sắc!" : pct >= 0.4 ? "Khá ổn, thử lại để cao hơn nhé." : "Ôn lại bài rồi làm lại nhé."}</p>
        <button className="next" onClick={restart}>Làm lại</button>
      </div>
    );
  }

  const correct = picked === item.right;
  return (
    <div className="quiz">
      <div className="top">
        <span>Câu {index + 1}/{list.length}</span>
        {streak >= 2 && <span key={streak} className="streak">🔥 {streak} câu liên tiếp</span>}
        <span>Điểm: {score}</span>
      </div>
      <div className="bar"><div style={{ width: `${(index / list.length) * 100}%` }} /></div>
      <div key={index} className="card">
        <h3>{item.q}</h3>
        {item.options.map((o, k) => {
          const state = !picked ? "" : o === item.right ? "right" : o === picked ? "wrong" : "dim";
          return (
            <button key={o} style={{ animationDelay: `${k * 0.08}s` }} className={`opt ${state}`}
              onClick={() => choose(o)} disabled={!!picked}>{o}</button>
          );
        })}
      </div>
      {picked && (
        <div className="feedback" role="status">
          {correct && confetti(24)}
          <b>{correct ? "🎉 Chính xác!" : `😅 Chưa đúng. Đáp án là: ${item.right}`}</b>
          <button className="next" onClick={next}>{index + 1 === list.length ? "Xem kết quả" : "Câu tiếp theo"}</button>
        </div>
      )}
    </div>
  );
}
