import React, { useState } from "react";

// Trợ lý hỏi đáp theo mẫu: dò từ khóa (đã bỏ dấu), không gọi AI bên ngoài
const FAQ = [
  { q: "Đăng ký tài khoản", keys: ["tai khoan"], a: "Ở trang chủ, khi chưa đăng nhập, bấm Đăng ký ở góc trên rồi nhập thông tin." },
  { q: "Đăng nhập", keys: ["dang nhap", "mat khau"], a: "Bấm Đăng nhập ở góc trên trang chủ và nhập tài khoản của bạn." },
  { q: "Đăng ký khóa học", keys: ["dang ky khoa", "ghi danh"], a: "Vào Danh sách khóa học, chọn khóa và bấm Đăng ký." },
  { q: "Tạo khóa học", keys: ["tao khoa"], a: "Giảng viên hoặc quản trị viên bấm Tạo khóa học nhanh hoặc Trang tạo đầy đủ trên thanh menu." },
  { q: "Thêm bài học", keys: ["bai hoc"], a: "Mở một khóa học, bấm + Thêm / Quản lý bài học (dành cho giảng viên, quản trị viên)." },
  { q: "Làm quiz", keys: ["quiz", "trac nghiem", "kiem tra"], a: "Mở khóa học, vào trang học bài, rồi chọn phần quiz của bài đó." },
];

const normalize = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

const answerFor = (text) =>
  FAQ.find((item) => item.keys.some((key) => normalize(text).includes(key)))?.a ||
  "Mình chưa có câu trả lời cho câu này. Bạn thử chọn một câu hỏi gợi ý bên dưới nhé.";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Chào bạn! Mình trả lời các câu hỏi thường gặp về Mini LMS." },
  ]);

  const ask = (text) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { from: "me", text }, { from: "bot", text: answerFor(text) }]);
    setInput("");
  };

  return (
    <div style={styles.wrap}>
      {open && (
        <div style={styles.panel} role="dialog" aria-label="Trợ lý Mini LMS">
          <div style={styles.head}>Trợ lý Mini LMS</div>
          <div style={styles.body} ref={(el) => el && (el.scrollTop = el.scrollHeight)}>
            {messages.map((m, i) => (
              <div key={i} style={m.from === "me" ? styles.me : styles.bot}>{m.text}</div>
            ))}
          </div>
          <div style={styles.chips}>
            {FAQ.map((item) => (
              <button key={item.q} type="button" style={styles.chip} onClick={() => ask(item.q)}>
                {item.q}
              </button>
            ))}
          </div>
          <div style={styles.row}>
            <input
              style={styles.input}
              value={input}
              placeholder="Nhập câu hỏi..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && ask(input)}
            />
            <button type="button" style={styles.send} onClick={() => ask(input)}>Gửi</button>
          </div>
        </div>
      )}
      <button type="button" style={styles.toggle} onClick={() => setOpen(!open)} aria-label="Mở trợ lý hỗ trợ">
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}

const bubble = { padding: "8px 12px", borderRadius: 14, maxWidth: "85%", fontSize: 14, lineHeight: 1.5 };

const styles = {
  wrap: { position: "fixed", left: 20, bottom: 20, zIndex: 1000, fontFamily: "inherit" },
  toggle: { width: 58, height: 58, borderRadius: "50%", border: "none", cursor: "pointer", fontSize: 26, color: "#fff", background: "linear-gradient(135deg, #14205a, #2447b5)", boxShadow: "0 8px 24px rgba(20,32,90,.35)" },
  panel: { width: "min(340px, calc(100vw - 40px))", maxHeight: "calc(100vh - 110px)", marginBottom: 12, display: "flex", flexDirection: "column", overflow: "hidden", background: "#fff", color: "#172033", borderRadius: 16, boxShadow: "0 16px 40px rgba(20,32,90,.25)" },
  head: { padding: "14px 16px", background: "#14205a", color: "#fff", fontWeight: 700 },
  body: { height: 240, minHeight: 80, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 },
  bot: { ...bubble, alignSelf: "flex-start", background: "#eef2fb" },
  me: { ...bubble, alignSelf: "flex-end", background: "#2447b5", color: "#fff" },
  chips: { display: "flex", flexWrap: "wrap", gap: 6, padding: "0 12px 8px" },
  chip: { border: "1px solid #cbd5e1", background: "#fff", color: "#172033", borderRadius: 999, padding: "5px 10px", fontSize: 12, cursor: "pointer" },
  row: { display: "flex", gap: 8, padding: 12, borderTop: "1px solid #e2e8f0" },
  input: { flex: 1, minWidth: 0, padding: "9px 12px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14 },
  send: { border: "none", borderRadius: 10, padding: "0 14px", background: "#2447b5", color: "#fff", cursor: "pointer" },
};
