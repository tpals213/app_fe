// src/components/TopBackButton.jsx
import React from "react";
import { FiArrowLeft } from "react-icons/fi";

export default function TopBackButton({ show, onClick }) {
  if (!show) return null;
  return (
    <button className="shrink-0 px-7 pt-6 pb-4" onClick={onClick}>
      <FiArrowLeft className="w-6 h-6 text-gray-600" style={{ transform: "translateY(-5px)" }} />
    </button>
  );
}
