// InstaTextArea.jsx
import React from "react";
import RetryBlack from "../../../../assets/main/retry_black.png"

const InstaTextArea = ({ value, onChange, onRegenerate }) => (
  <div className="relative border border-gray-300 rounded-xl p-4 h-[25vh]">
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={10}
      className="w-full text-sm text-black bg-transparent focus:outline-none resize-none"
      placeholder="인스타 문구를 입력하세요"
    />
    <button
      onClick={onRegenerate}
      className="absolute bottom-4 left-4 bg-[#55555580] text-white px-4 py-4 rounded-lg flex items-center gap-2 text-lg"
    >
      AI 홍보문구 다시생성 🔄
    </button>
  </div>
);

export default InstaTextArea;
