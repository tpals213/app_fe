// src/assets/components/SelectGroup.jsx
import React from "react";
import chevron from "../icons/Arrow/chevron.svg"
import downTri from "../icons/Arrow/down_tri.svg"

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
  title,
  rightIcon,
  onClick,
}) {
  const mainTitle = title || "타이틀";

  const iconNode = rightIcon ?? (
    <img src={downTri} alt="" className="w-[24px] h-[24px]" />
  );

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left p-[16px] rounded-[16px] bg-surface-light-white  border-border-default border-[1px]"
    >
      <div className="flex items-center justify-between">
        {/* 왼쪽 텍스트 */}
        <span className="text-b1 text-text-subtle">
          {mainTitle}
        </span>
        {iconNode}
      </div>
    </button>
  );
}
