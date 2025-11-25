// PlaceholderB.jsx
import React, { useState } from "react";
import "../../styles/colorSystem.css";
import info_red from "../icons/warning/info_red.svg"

/**
 * PlaceholderB
 * - 기존 Placeholder 와는 완전히 별도인 새 컴포넌트
 *
 * props
 * - label        : 상단 타이틀 텍스트 (없으면 타이틀 영역 자체가 안 보임)
 * - labelIcon    : 타이틀 우측 아이콘 (점선 네모 등, 옵션)
 *
 * - placeholder  : 인풋 placeholder
 * - value        : 입력 값 (controlled)
 * - onChange     : (e-like 객체) => void
 * - maxLength    : 글자 제한 (선택) — 있으면 로직으로만 제한
 *
 * - rightIconMode: "none" | "static" | "clear"
 *   - "none"   : 인풋 오른쪽 아이콘 없음
 *   - "static" : 항상 보이는 아이콘 (rightIcon)
 *   - "clear"  : 값 있을 때만 보이고, 클릭 시 값 지움 (rightIcon 사용)
 * - rightIcon   : 실제 아이콘 JSX (img, svg, ReactComponent 등)
 *
 * - showCounter : true 이고 maxLength가 있을 때만
 *                 "0 / 20자 이내" 같은 카운터가 노출됨
 *
 * - validation  : (value) => { status: "default" | "error"; message?: string }
 *   - 넘기지 않으면 에러 캡션 안 보임
 *   - message가 없으면 캡션 텍스트 안 보임
 */
export default function PlaceholderB({
  /** 타이틀 영역 */
  label,
  labelIcon,

  /** 인풋 */
  placeholder = "",
  value,
  onChange,
  maxLength,

  /** 인풋 안 아이콘 */
  rightIconMode = "none", // "none" | "static" | "clear"
  rightIcon,

  /** 하단 영역 */
  showCounter = false,
  validation,
}) {
  const [focused, setFocused] = useState(false);

  const safeValue = value ?? "";
  const length = safeValue.length;

  /** 유효성 검사 결과 */
  const { status = "default", message = "" } = validation
    ? validation(safeValue) || {}
    : {};

  const hasError = status === "error";
  const hasMessage = !!message;

  /** 스타일 계산 */
  const borderClass = hasError
    ? "border-border-danger"
    : focused
    ? "border-border-primary"
    : "border-border-default";

  const captionClass = hasError
    ? "text-text-danger"
    : "text-text-subtler";

  const counterClass = hasError
    ? "text-text-danger"
    : "text-text-subtler";

  /** 값 변경 핸들러 */
  const handleChange = (e) => {
    let next = e.target.value;

    // maxLength가 있을 때만 길이 제한
    if (typeof maxLength === "number") {
      next = next.slice(0, maxLength);
    }

    onChange?.({
      ...e,
      target: { ...e.target, value: next },
    });
  };

  /** clear 모드일 때 값 비우기 */
  const handleClear = () => {
    onChange?.({
      target: { value: "" },
    });
  };

  /** 아이콘 표시 여부 계산 */
  const showStaticIcon =
    rightIconMode === "static" && !!rightIcon;

  const showClearIcon =
    rightIconMode === "clear" &&
    !!rightIcon &&
    safeValue.length > 0;

  const showTitleArea = !!label || !!labelIcon;

  // 하단 영역(캡션/카운터) 자체를 보여줄지
  const showBottomRow =
    hasMessage || (showCounter && typeof maxLength === "number");

  return (
    <div className="flex flex-col gap-[4px]">
      {/* 1. 타이틀 영역: label 또는 labelIcon 있을 때만 */}
      {showTitleArea && (
        <div className="flex items-center">
          {label && (
          <span className="text-c2 text-text-subtler">
            {label}
          </span>
          )}
          {labelIcon && (
          <span className={`flex items-center justify-center ${label ? "ml-[4px]" : ""}`}>
            {labelIcon}
          </span>
          )}
        </div>
      )}

      {/* 2. 인풋 박스 */}
      <div
        className={`
          flex items-center w-full
          rounded-[12px] border p-[12px] pl-[20px]
          bg-surface-light-white ${borderClass}
        `}
      >
        <input
          value={safeValue}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="
            flex-1 bg-transparent outline-none
            text-b1 text-text-default
            placeholder:text-text-disabled
          "
        />

        {/* 항상 보이는 아이콘 */}
        {showStaticIcon && rightIcon}

        {/* clear 모드: 값 있을 때만, 클릭 시 clear */}
        {showClearIcon && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleClear();
            }}
            className="ml-[4px] flex items-center justify-center"
          >
            {rightIcon}
          </button>
        )}
      </div>

      {/* 3. 하단 캡션 / 카운터 (둘 다 없으면 아예 안 그림) */}
      {showBottomRow && (
        <div className="flex items-center justify-between pt-[8px]">
          {/* 왼쪽: 캡션 (빨간 에러 포함) */}
          <div
            className={`flex items-center gap-[4px] text-c2 ${captionClass}`}
          >
            {hasMessage && hasError && (
              <img src={info_red} alt="info_red" />
            )}
            {hasMessage && message}
          </div>

          {/* 오른쪽: 0 / 20자 이내 (maxLength + showCounter 둘 다 있어야) */}
          {showCounter && typeof maxLength === "number" && (
            <div className={`text-c2 ${counterClass}`}>
              {length} / {maxLength}자 이내
            </div>
          )}
        </div>
      )}
    </div>
  );
}
