import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AuthPage.css";

const AUTH_API = "http://localhost:5001/api/auth";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);

  const enterDemo = () => {
    const role = isRegister ? form.role : "student";
    const name = "Người dùng demo";
    localStorage.setItem("user", JSON.stringify({ name, full_name: name, email: "demo@local", role }));
    localStorage.removeItem("token");
    navigate("/");
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setOffline(false);
    setBusy(true);
    try {
      const res = await fetch(`${AUTH_API}/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setOffline(res.status >= 500);
        setError(data.error || "Không thực hiện được, vui lòng thử lại.");
        return;
      }
      localStorage.setItem("user", JSON.stringify({ ...data.user, name: data.user.full_name }));
      localStorage.setItem("token", data.token);
      navigate("/");
    } catch {
      setOffline(true);
      setError("Không kết nối được máy chủ đăng nhập (cổng 5001).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="au">
      <div className="au-box">
      <div className="au-side">
        <h2>Mini LMS</h2>
        <p>Theo dõi bài giảng, làm quiz và xem tiến độ học tập của bạn ở một nơi.</p>
      </div>
      <form onSubmit={submit} className="au-form">
        <h1>{isRegister ? "Đăng ký" : "Đăng nhập"}</h1>
        {isRegister && (
          <label>Họ và tên
            <input name="full_name" value={form.full_name} onChange={change} required />
          </label>
        )}
        <label>Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label>Mật khẩu
          <input name="password" type="password" value={form.password} onChange={change} required minLength={isRegister ? 6 : undefined} />
        </label>
        {isRegister && (
          <label>Vai trò
            <select name="role" value={form.role} onChange={change}>
              <option value="student">Sinh viên</option>
              <option value="instructor">Giảng viên</option>
            </select>
          </label>
        )}
        {error && <p role="alert" className="au-error">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Đang xử lý..." : isRegister ? "Đăng ký" : "Đăng nhập"}
        </button>
        {offline && (
          <button type="button" onClick={enterDemo} style={styles.demo}>
            Vào chế độ demo (không kiểm tra tài khoản)
          </button>
        )}
        <Link to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
        </Link>
        <Link to="/">Về trang chủ</Link>
      </form>
      </div>
    </div>
  );
}

const styles = {
  demo: { padding: "10px 12px", border: "1px dashed #64748b", borderRadius: 8, background: "#fff", color: "#0f172a", cursor: "pointer" },
};