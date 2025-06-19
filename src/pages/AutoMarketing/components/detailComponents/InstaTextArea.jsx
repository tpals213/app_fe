// InstaTextArea.jsx
import React from "react";

const InstaTextArea = ({ value, onChange, onRegenerate }) => (
  <div className="relative border border-gray-300 rounded-xl p-4 ">
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={10}
      className="w-full text-sm text-black bg-transparent focus:outline-none resize-none"
      placeholder="인스타 문구를 입력하세요"
    />
    
  </div>
);

export default InstaTextArea;