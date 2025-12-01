// Placeholder.jsx
import React, { useState } from "react";
import "../../styles/colorSystem.css";

// small 전용 X 아이콘
import icon from "../icons/System/cancel.svg";

// large 전용 아이콘
import deleteIcon from "../icons/System/delete.svg";
import warningIcon from "../icons/warning/info_red.svg";

function ClearIcon({ onClick }) {
  return (
    <button type="button" onClick={onClick}>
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
  size = "default",            // "default" | "large"
  showOverflowMessage = false, // ✅ 아래쪽 별도 안내 문구 사용 여부
  overflowMessage,             // ✅ 커스텀 문구 (선택)
}) {
  const [innerValue, setInnerValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [overflow, setOverflow] = useState(false); // ✅ 초과 입력 시도 여부

  const value = controlled !== undefined ? controlled : innerValue;
  const length = value.length;
  const isLarge = size === "large";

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

  // small일 때만 내부 X
  const showClear =
    !isLarge && value.length > 0 && (state === "while" || state === "after");

  // border (초과 시도 있으면 danger)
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

  const handleChange = (e) => {
    const raw = e.target.value;
    const isOverflow = raw.length > maxLength;   // ✅ maxLength 넘게 치려고 했는지
    const next = raw.slice(0, maxLength);       // ✅ 실제 값은 잘라서 저장

    if (controlled === undefined) {
      setInnerValue(next);
    }

    onChange?.({
      ...e,
      target: { ...e.target, value: next },
    });

    setOverflow(isOverflow); // ✅ 여기서 상태 갱신
  };

  const handleClear = () => {
    if (controlled === undefined) {
      setInnerValue("");
    }
    onChange?.({
      target: { value: "" },
    });
    setOverflow(false); // ✅ 초기화 시 경고도 리셋
  };

  const InputComponent = isLarge ? "textarea" : "input";

  // ✅ 아래 별도 경고 문구 사용 여부
  const shouldShowOverflowMessage =
    isLarge && showOverflowMessage && overflow;

  return (
    <div className="flex flex-col gap-[8px]">
      {/* 라벨 */}
      <div className="text-text-subtler text-c2">{label}</div>

      {/* 인풋 영역 */}
      <div
        className={`flex w-full rounded-[12px] bg-white border ${borderClass}
        px-[16px] py-[12px]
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

      {/* 하단: large 는 전체 삭제/경고 토글 + 카운터, small 는 카운터만 */}
      <div
        className={`
          flex items-center w-full
          ${isLarge ? "justify-between" : "justify-end"}
        `}
      >
        {isLarge && (
          overflow ? (
            // ✅ maxLength 넘게 치려고 했을 때 경고 텍스트
            <span className="flex items-center gap-[4px] text-c2 text-text-danger">
              <img src={warningIcon} alt="경고" />
              <span>{maxLength}자 이내로 입력해주세요</span>
            </span>
          ) : (
            // ✅ 그 외에는 전체 삭제 버튼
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

      {/* ✅ 옵션: large + showOverflowMessage 일 때만 아래 한 줄 더 */}
      {shouldShowOverflowMessage && (
        <div className="mt-[4px] flex items-center gap-[4px] text-c2 text-text-dander">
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
