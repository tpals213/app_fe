// src/assets/components/SelectGroup.jsx
import React from "react";
// 필요하면 lucide-react 대신 프로젝트 아이콘으로 교체
import { ChevronDown } from "lucide-react";
import chevron from "../icons/Arrow/chevron.svg"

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
  label = "타이틀을 입력하세요",
  value,
  placeholder = "서브타이틀을 입력해주세요",
  subLabel,
  subPlaceholder,
  onClick,
}) {
  //우측 선택 영역 상태
  const hasValue = Boolean(value && String(value).trim());
  const rightText = hasValue ? value : placeholder;
  const rightColorClass = hasValue
    ? "text-text-subtler" // 값 있을 때: 연한 회색
    : "text-text-primary"; // 값 없을 때: 보라색

  // 서브타이틀 상태 (textarea 연동)
  const trimmedSub = (subLabel ?? "").trim();
  const hasSubValue = !!trimmedSub;
  const showSub = hasSubValue || !!subPlaceholder;

  const subText = hasSubValue
    ? trimmedSub // textarea에 실제 입력된 내용
    : subPlaceholder || ""; // 비어있을 때 안내 문구

  const subColorClass = hasSubValue
    ? "text-text-subtler"
    : "text-text-disabled";

  return (
    <div className="w-full p-[16px] pr-[12px] rounded-[16px] bg-surface-light-subtle">
      {/* 1줄: Left Label + Right Select (같은 선상) */}
      <div className="flex items-center">
        <div className="flex-1 text-t4 text-text-subtle">
          {label}
        </div>

        <button
          type="button"
          onClick={onClick}
          className="ml-4 flex items-center gap-1 focus:outline-none"
        >
          <span className={cx("text-b1", rightColorClass)}>
            {rightText}
          </span>
          <img src={chevron} alt="" className="w-[24px] h-[24px]" />
        </button>
      </div>

      {/* 2줄: 서브타이틀 (옵션) */}
      {showSub && (
        <div className={cx("text-c2 pt-[8px]", subColorClass)}>
          {subText}
        </div>
      )}
    </div>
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
