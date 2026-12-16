import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function BackButton({ to = "/", label = "← Quay lại trang chủ" }) {
  const navigate = useNavigate();

  if (to) {
    return (
      <Link
        to={to}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          marginBottom: "16px",
          textDecoration: "none",
          fontWeight: 500,
        }}
      >
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        marginBottom: "16px",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}