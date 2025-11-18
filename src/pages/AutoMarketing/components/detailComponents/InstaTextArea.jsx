// InstaTextArea.jsx
import React from "react";
import { CopyButton } from "../../../../assets/components/ButtonGroup";

const InstaTextArea = ({ value, onChange, toastBottomOffset }) => (
  <div className="pt-[24px] pb-[16px]">
    <div className="pb-[16px] flex items-center justify-between">
      <h2 className="text-t4 text-text-subtle ">인스타 게시물</h2>
      <CopyButton
        value={value}
        toastPlacement="bottom"
        toastBottomOffset={toastBottomOffset}
      />
    </div>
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