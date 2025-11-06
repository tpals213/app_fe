// src/assets/components/HeaderGroup.jsx
import React, { forwardRef, isValidElement } from "react";
import "../../styles/colorSystem.css"


/* 공통: 아이콘 렌더러 (문자열/객체/JSX 지원) */
const cx = (...c) => c.filter(Boolean).join(" ");
function Icon({ icon, className = "w-[24px] h-[24px]" }) {
  if (!icon) return null;
  if (React.isValidElement(icon)) return <span className={cx("shrink-0", className)}>{icon}</span>;
  if (typeof icon === "string") return <img src={icon} alt="" className={cx("shrink-0 object-contain", className)} />;
  if (typeof icon === "object" && icon.src)
    return <img src={icon.src} alt={icon.alt ?? ""} className={cx("shrink-0 object-contain", icon.className || className)} />;
  return null;
}

/**
 * 공통 헤더 래퍼 : HeaderShell
 * - 제목은 기본적으로 중앙 고정(양쪽 아이콘/버튼 폭에 영향 X)
 * - 타이포 통일: Pretendard, Bold, text-t2(20/28/-1.2%), text-default
 * - 레이아웃 통일: h-64px, px-24, py-18, gap-24, rounded-2xl
 */
const HEADER_TITLE = "text-t2 text-[var(--text-default)]";

export function HeaderShell({ children, className, bg = "bg-[var(--surface-light-subtle)]" }) {
  return (
    <div
      className={cx(
        "text-t2",
        "relative w-full h-[64px] px-[16px]",
        "flex items-center justify-between gap-[16px]",
        bg,
        className
      )}
    >
      {children}
    </div>
  );
}

/* 1) 좌 아이콘 · 중앙 타이틀 · 우 아이콘 */
export function HeaderIconLR({ title = "제목 영역", leftIcon, rightIcon, className, bg }) {
  return (
    <HeaderShell className={className} bg={bg}>
      <Icon icon={leftIcon} />
      <div className={`flex-1 text-center ${HEADER_TITLE}`}>{title}</div>
      <Icon icon={rightIcon} />
    </HeaderShell>
  );
}

/* 2) 중앙 타이틀 · 좌측 아이콘 */
export function HeaderIconL({ title = "제목 영역", icon, className, bg }) {
  return (
    <HeaderShell className={className} bg={bg}>
      {/* 좌측 아이콘(흐름 유지) */}
      <Icon icon={icon} />

      {/* 정중앙 오버레이 타이틀 (양쪽 영향 받지 않음) */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className={`${HEADER_TITLE}`}>{title}</div>
      </div>
    </HeaderShell>
  );
}

/* 3) 중앙 타이틀 · 좌측 아이콘  + 오른쪽 액션 텍스트(“입력”) */
export function HeaderIconLActionR({
  title = "제목 영역",
  icon,
  actionText = "입력",
  onAction,
  className,
  bg,
}) {
  return (
    <HeaderShell className={className} bg={bg}>
      <Icon icon={icon} />

      {/* 정중앙 오버레이 타이틀 */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className={`${HEADER_TITLE}`}>{title}</div>
      </div>

      <button
        type="button"
        onClick={onAction}
        className="text-b1 text-[var(--text-subtler)]"
      >
        {actionText}
      </button>
    </HeaderShell>
  );
}

/* 4) 좌 아이콘 · 좌정렬 타이틀 · 우측 아이콘 3개 */
export function HeaderIconLIconsR({
  title = "제목 영역",
  leftIcon,
  rightIcons = [], // 최대 3개
  className,
  bg,
}) {
  return (
    <HeaderShell className={className} bg={bg}>
      <div className="flex items-center gap-[16px] flex-1">
        <Icon icon={leftIcon} />
        <div className={`${HEADER_TITLE}`}>{title}</div>
      </div>
      <div className="flex items-center gap-[16px]">
        {rightIcons.slice(0, 3).map((ic, i) => (
          <Icon key={i} icon={ic} />
        ))}
      </div>
    </HeaderShell>
  );
}

/* 5) 큰 타이틀 + 서브텍스트 + (옵션) 우측 아이콘 2개 */
export function HeaderLeftTitleSubtitle({
  title = "매장명을 입력해주세요",
  subtitle = "주소를 입력해주세요",
  rightIcons = [],
  className,
  bg,
}) {
  return (
    <HeaderShell className={cx("h-[68px]", className)} bg={bg}>
      <div className="flex-1 min-w-0">
        <div className={`pt-[18px] pb-[4px] ${HEADER_TITLE}`}>{title}</div>
        <div className="text-c2 text-[var(--text-subtler)]">{subtitle}</div>
      </div>
      <div className="flex items-center gap-[16px]">
        {rightIcons.slice(0, 2).map((ic, i) => (
          <Icon key={i} icon={ic} />
        ))}
      </div>
    </HeaderShell>
  );
}
