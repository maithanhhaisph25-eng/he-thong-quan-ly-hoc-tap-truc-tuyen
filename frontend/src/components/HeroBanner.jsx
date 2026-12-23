import { useEffect, useState } from "react";
import "./HeroBanner.css";

const WORDS = ["lập trình web", "cơ sở dữ liệu", "công nghệ phần mềm"];
const ICONS = ["📚", "🎓", "💡", "✏️", "💻", "🚀", "⭐"];

function CountUp({ to }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame, start;
    const tick = (t) => {
      start ??= t;
      const p = Math.min((t - start) / 1200, 1);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <strong>{n}</strong>;
}

export default function HeroBanner({
  keyword = "",
  onKeywordChange = () => {},
  categories = ["Tất cả", ...["Công nghệ phần mềm", "Cơ sở dữ liệu", "Lập trình Web"]],
  category = "Tất cả",
  onCategoryChange = () => {},
  stats = [["khóa học", 4], ["danh mục", 3], ["bài học", 44]],
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2500);
    return () => clearInterval(id);
  }, []);

  // Icon nhích theo con trỏ chuột
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", (e.clientX - r.left) / r.width - 0.5);
    e.currentTarget.style.setProperty("--my", (e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section className="hero" onMouseMove={move}>
      {ICONS.map((icon, k) => (
        <span key={icon} className={`hero-icon i${k}`} aria-hidden="true">
          <span>{icon}</span>
        </span>
      ))}
      <h1>Khám phá các khóa học trực tuyến</h1>
      <p className="hero-sub">
        Hôm nay bạn học <b key={i}>{WORDS[i]}</b>
      </p>
      <input
        className="hero-search"
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
        placeholder="Tìm theo tên khóa học hoặc giảng viên..."
        aria-label="Tìm khóa học"
      />
      <div className="hero-chips">
        {categories.map((c) => (
          <button key={c} className={c === category ? "on" : ""} onClick={() => onCategoryChange(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="hero-stats">
        {stats.map(([label, value]) => (
          <div key={label}><CountUp to={value} />{label}</div>
        ))}
      </div>
    </section>
  );
}
