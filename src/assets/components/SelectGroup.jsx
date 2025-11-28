// src/assets/components/SelectGroup.jsx
import React from "react";
import chevron from "../icons/Arrow/chevron.svg"
import downTri from "../icons/Arrow/down_tri.svg"
import upTri from "../icons/Arrow/up_tri.svg"

const cx = (...c) => c.filter(Boolean).join(" ");

/**
 * 공통 카드 베이스
 * - label: 상단 타이틀
 * - subLabel: 하단 서브타이틀 (옵션)
 * - value: 선택된 값 (없으면 placeholder 표시)
 * - placeholder: 우측 기본 문구 (기본 "입력해주세요")
 * - onClick: 우측 영역 클릭 시 동작
 */
function SelectCardBase({
  label,               // 혹시 label로 넘기는 경우도 지원
  value,
  placeholder = "입력해주세요",
  subLabel,
  subPlaceholder,
  onClick,
}) {
  const title = label || "타이틀";
  const hasValue = Boolean(value && String(value).trim());
  const rightText = hasValue ? value : placeholder;
  const rightColorClass = hasValue
    ? "text-text-subtler"
    : "text-text-primary";

  const trimmedSub = (subLabel ?? "").trim();
  const hasSubValue = !!trimmedSub;
  const showSub = hasSubValue || !!subPlaceholder;

  const subText = hasSubValue
    ? trimmedSub
    : subPlaceholder || "";

  const subColorClass = hasSubValue
    ? "text-text-subtle"
    : "text-text-disabled";

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left p-[16px] pr-[12px] rounded-[16px] bg-surface-light-subtle"
    >
      {/* 1줄: Left Label + Right Select */}
      <div className="flex items-center">
        <div className="flex-1 text-t4 text-text-subtle">
          {title}
        </div>

        <div className="ml-4 flex items-center gap-1">
          <span className={cx("text-b1", rightColorClass)}>
            {rightText}
          </span>
          <img src={chevron} alt="" className="w-[24px] h-[24px]" />
        </div>
      </div>

      {/* 2줄: 서브타이틀 */}
      {showSub && (
        <div className={cx("text-c2 pt-[8px]", subColorClass)}>
          {subText}
        </div>
      )}
    </button>
  );
}

/** 1) 서브타이틀 없는 버전 */
export function SelectCard(props) {
  return (
    <SelectCardBase
      {...props}
      subLabel={undefined}
      subPlaceholder={undefined}
    />
  );
}


/** 2) 서브타이틀 있는 버전 */
export function SelectCardWithSub({
  subLabel = "",
  subPlaceholder = "서브타이틀을 입력하세요",
  ...rest
}) {
  return (
    <SelectCardBase
      {...rest}
      subLabel={subLabel}
      subPlaceholder={subPlaceholder}
    />
  );
}

export function SelectBoxB({
  // 내용
  value,                        // 선택된 값
  placeholder = "텍스트를 입력해주세요",
  title,                        // 예전 코드 호환용 (value 없을 때 fallback)

  // 아이콘 관련
  isOpen = false,               // 열림/닫힘 상태
  useToggleIcon = false,        // 🔹 true면 isOpen에 따라 up/down 아이콘 사용
  rightIcon,                    // 직접 아이콘 지정 (null이면 아이콘 없음)

  // 기타
  onClick,
  disabled = false,
  className = "",
}) {
  const hasValue = value != null && String(value).trim() !== "";
  const mainTitle = hasValue ? value : (title || placeholder);

  // 아이콘 결정 로직
  let iconNode = null;

  if (rightIcon !== undefined) {
    // 명시적으로 넘겨준 경우 (null이면 진짜로 없음)
    iconNode = rightIcon;
  } else if (useToggleIcon) {
    // 토글 아이콘 모드
    iconNode = (
      <img
        src={isOpen ? upTri : downTri}
        alt=""
        className="w-[24px] h-[24px]"
      />
    );
  } else {
    // 기본: 고정 ▼ 아이콘
    iconNode = (
      <img src={downTri} alt="" className="w-[24px] h-[24px]" />
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        "w-full text-left p-[16px] rounded-[16px] bg-surface-light-white border-border-default border-[1px] " +
        (disabled ? "opacity-40 cursor-not-allowed " : "") +
        className
      }
    >
      <div className="flex items-center justify-between">
        <span
          className={
            "text-b1 " +
            (hasValue ? "text-text-default" : "text-text-subtler")
          }
        >
          {mainTitle}
        </span>
        {iconNode}
      </div>
    </button>
  );
}