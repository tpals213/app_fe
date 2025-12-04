// Placeholder.jsx
import React, { useState } from "react";
import "../../styles/colorSystem.css";

import icon from "../icons/System/cancel.svg";
import deleteIcon from "../icons/System/delete.svg";
import warningIcon from "../icons/warning/info_red.svg";

function ClearIcon({ onClick }) {
  return (
    <button type="button" onClick={onClick}>
      <img src={icon} alt="cancel" className="w-[24px] h-[24px]" />
    </button>
  );
}

export default function Placeholder({
  label = "타이틀을 입력해주세요",
  placeholder = "텍스트를 입력해주세요",
  maxLength = 20,
  value: controlled,
  onChange,
  size = "default",            // "default" | "large"
  showOverflowMessage = false,
  overflowMessage,
}) {
  const [innerValue, setInnerValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [overflow, setOverflow] = useState(false);

  const value = controlled !== undefined ? controlled : innerValue;
  const length = value.length;
  const isLarge = size === "large";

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

  // small일 때만 내부 X (입력 중일 때만)
  const showClear =
    !isLarge && value.length > 0 && state === "while";

  const borderClass =
    overflow
      ? "border-border-danger"
      : state === "before" || state === "while"
      ? "border-border-primary"
      : "border-border-default";

  const inputTextClass =
    state === "default" || state === "before"
      ? "text-text-disabled"
      : "text-text-default";

  // 🔹 공통으로 값 변경 처리 (내부/외부 모두)
  const applyValue = (next, isOverflow = false) => {
    if (controlled === undefined) {
      setInnerValue(next);
    }
    onChange?.(next);       // 부모는 그냥 문자열 받음
    setOverflow(isOverflow);
  };

  const handleChange = (e) => {
    const raw = e.target.value;
    const isOverflow = raw.length > maxLength;
    const next = raw.slice(0, maxLength);

    applyValue(next, isOverflow);
  };

  const handleClear = () => {
    applyValue("", false);   // 값 완전 초기화 + overflow 리셋
  };

  const InputComponent = isLarge ? "textarea" : "input";

  const shouldShowOverflowMessage =
    isLarge && showOverflowMessage && overflow;

  return (
    <div className="flex flex-col gap-[8px]">
      {/* 라벨 */}
      <div className="text-text-subtler text-c2">{label}</div>

      {/* 인풋 영역 */}
      <div
        className={`flex w-full rounded-[12px] bg-white border ${borderClass}
        px-[12px] py-[12px]
        ${isLarge ? "h-[328px]" : "items-center"}`}
      >
        <InputComponent
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={`flex-1 bg-transparent outline-none text-b1 ${inputTextClass}
          ${isLarge ? "resize-none h-full leading-relaxed" : ""}`}
        />
        {/* small 전용 X 아이콘 */}
        {showClear && <ClearIcon onClick={handleClear} />}
      </div>

      {/* 하단 영역 */}
      <div
        className={`
          flex items-center w-full
          ${isLarge ? "justify-between" : "justify-end"}
        `}
      >
        {isLarge && (
          overflow ? (
            <span className="flex items-center gap-[4px] text-c2 text-text-danger">
              <img src={warningIcon} alt="경고" />
              <span>{maxLength}자 이내로 입력해주세요</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-[4px] text-c2 text-text-danger"
            >
              <img src={deleteIcon} alt="delete" />
              <span>전체 삭제</span>
            </button>
          )
        )}

        <div className="text-c2 text-text-subtler">
          {length} / {maxLength}자 이내
        </div>
      </div>

      {shouldShowOverflowMessage && (
        <div className="mt-[4px] flex items-center gap-[4px] text-c2 text-text-danger">
          <img
            src={warningIcon}
            alt="warning"
            className="w-[16px] h-[16px]"
          />
          <span>{overflowMessage ?? `※ ${maxLength}자 이내로 입력해주세요`}</span>
        </div>
      )}
    </div>
  );
}
