// Placeholder.jsx

import React, { useState } from "react";
import "../../styles/colorSystem.css"; // 토큰 사용 전제
import icon from "../icons/System/cancel.svg";


// X 아이콘 (원형 배경 + X)
function ClearIcon({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
    >
      <img src={icon} alt="cancel" />
    </button>
  );
}

export default function Placeholder({
  label = "타이틀을 입력해주세요",
  placeholder = "텍스트를 입력해주세요",
  maxLength = 20,
  value: controlled,
  onChange,
}) {
  const [innerValue, setInnerValue] = useState("");
  const [focused, setFocused] = useState(false);

  const value = controlled !== undefined ? controlled : innerValue;
  const length = value.length;

  // state 계산
  const state =
    !focused && !value
      ? "default"
      : focused && !value
      ? "before"
      : focused && value
      ? "while"
      : !focused && value
      ? "after"
      : "default";

  const showClear = value.length > 0 && (state === "while" || state === "after");

  // border 스타일
  const borderClass =
    state === "before" || state === "while"
      ? "border-border-primary"
      : "border-border-default";

  // text color
  const inputTextClass =
    state === "default" || state === "before"
      ? "text-text-disabled"
      : "text-text-default";

  const counterClass =
    length > maxLength ? "text-text-dander" : "text-text-subtle";

  const handleChange = (e) => {
    const next = e.target.value;
    if (!onChange) setInnerValue(next);
    onChange?.(next);
  };

  const handleClear = () => {
    if (!onChange) setInnerValue("");
    onChange?.("");
  };

  return (
    <div className="inline-flex flex-col gap-1 pb-[8px]">
      {/* 라벨 (좌상단 고정) */}
      <div className="text-text-subtler text-c2">
        {label}
      </div>

      {/* 인풋 래퍼 */}
      <div className={`flex items-center w-full pl-[20px] pr-[12px] py-[12px] rounded-[12px] bg-white border ${borderClass}`}>
        <input
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={`flex-1 bg-transparent outline-none text-b1 ${inputTextClass}`}
        />
        {/* X 아이콘 (while, after) */}
        {showClear && <ClearIcon onClick={handleClear} />}
      </div>

      {/* 하단: 좌측 helper (지금은 비워두고 필요시 채움) + 우측 카운터 */}
      <div className="flex items-center justify-end">
        <div className={`text-text-subtler text-c2 ${counterClass}`}>
          {length} / {maxLength}자 이내
        </div>
      </div>
    </div>
  );
}
