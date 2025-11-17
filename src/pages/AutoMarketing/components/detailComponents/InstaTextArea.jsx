// InstaTextArea.jsx
import React from "react";

const InstaTextArea = ({ value, onChange }) => (
  <div className="pt-[24px] pb-[16px]">
    <h2 className="text-t4 text-text-subtle pb-[16px]">인스타 게시물</h2>
    <div className="relative border border-border-default rounded-[12px] py-[12px] px-[16px]">
      <textarea
        value={value}
        onChange={onChange}
        rows={10}
        className="w-full text-c2 text-text-subtle bg-surface-light-white focus:outline-none resize-none"
        placeholder="인스타 문구를 입력하세요"
      />

    </div>
  </div>
);

export default InstaTextArea;