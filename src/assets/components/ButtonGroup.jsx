import React, { forwardRef, isValidElement } from "react";
import "../../styles/colorSystem.css"

/* ----------------------------- 내부 유틸 ----------------------------- */
const sizeMap = {
  md: "h-[48px] py-[12px] text-b1 gap-[4px]",
  sm: "h-[36px] py-[12px] text-b1 gap-[4px]",
};

function cx(...cls) {
  return cls.filter(Boolean).join(" ");
}

// 문자열/객체도 아이콘으로 렌더링
function renderAdornment(ad, defaultSize = "w-4 h-4") {
  if (!ad) return null;
  if (isValidElement(ad)) return ad;          // <svg/>, <span/>, 등
  if (typeof ad === "string") {               // "/path/to/icon.png"
    return <img src={ad} alt="" aria-hidden className={`${defaultSize} object-contain`} />;
  }
  // { src, alt?, className? } 형태도 지원
  if (typeof ad === "object" && ad.src) {
    return (
      <img
        src={ad.src}
        alt={ad.alt ?? ""}
        className={cx(defaultSize, "object-contain", ad.className)}
        aria-hidden={ad.alt ? undefined : true}
      />
    );
  }
  return null;
}


/* 공통 베이스 */
export const ButtonBase = forwardRef(function ButtonBase(
  { className, size = "md", left, right, children, disabled, loading, ...rest },
  ref
) {
  const isOff = disabled || loading;
  return (
    <button
      ref={ref}
      disabled={isOff}
      className={cx(
        "inline-flex w-full items-center justify-center rounded-2xl transition-colors gap-1",
        sizeMap[size],
        isOff ? "cursor-not-allowed" : "cursor-pointer",
        className,
        isOff && "!bg-[var(--btn-disabled-fill)] !text-[var(--text-disabled)] !border-0"
      )}
      {...rest}
    >
      {left && <span className="shrink-0">{renderAdornment(left)}</span>}
      <span className="truncate">{loading ? "로딩…" : children}</span>
      {right && <span className="shrink-0">{renderAdornment(right)}</span>}
    </button>
  );
});

/* 단일 버튼: type으로 스타일 선택 */
const styles = {
  fill: "bg-[var(--btn-primary-fill)] text-[var(--text-inverse)]",
  border: "bg-[var(--btn-secondary-fill)] text-[var(--text-primary)] border border-[var(--btn-secondary-border)]",
  gray: "bg-[var(--btn-disabled-fill)] text-[var(--text-disabled)]",
  empty: "bg-transparent text-[var(--text-tertiary)]",
};


/* -------------------------- 1) 기본 버튼 : 타입으로 변경 가능-------------------------- */
export const Button = React.forwardRef(function Button(
  { type = "fill", className, disabled, loading, left, right, ...rest },
  ref
) {
  const variant = styles[type] || styles.fill;
  const forceDisabled = type === "disabled";
  return (
    <ButtonBase
      ref={ref}
      className={`${variant} ${className || ""}`}
      disabled={forceDisabled || disabled}
      loading={loading}
      left={left}
      right={right}
      {...rest}
    />
  );
});

/* 필요하면 기존 이름으로도 alias 제공 */
export const FillButton = forwardRef((p, r) => <Button ref={r} type="fill" {...p} />);
export const BorderButton = forwardRef((p, r) => <Button ref={r} type="border" {...p} />);
export const GrayButton = forwardRef((p, r) => <Button ref={r} type="disabled" {...p} />);


/* ------------------------------ 4) 배경/테두리 없는 얇은 버튼 ------------------------------ */
export const EmptyButton = React.forwardRef(function EmptyButton(
  { left, right, className, ...rest },
  ref
) {
  return (
    <ButtonBase
      ref={ref}
      type="empty"
      size="sm"
      left={left}
      right={right}
      className={cx("bg-transparent text-[var(--text-tertiary)]", className)}
      {...rest}
    />
  );
});

/* --------------------------- 5) 얇은 버튼 --------------------------- */
export const ThinButton = React.forwardRef(function ThinButton(
  { type = "fill", left, right, className, disabled, loading, ...rest },
  ref
) {
  const variant = styles[type] || styles.fill;
  const forceDisabled = type === "disabled";

  return (
    <ButtonBase
      ref={ref}
      size="sm"
      left={left}
      right={right}
      className={cx(variant, className)}
      disabled={forceDisabled || disabled}
      loading={loading}
      {...rest}
    />
  );
});


/* --------------------- 6) 세로 2버튼 -------------------- */
export function TwinColumn({
  topText, bottomText,
  onTop, onBottom,
  topType, bottomType,
  // 각 버튼의 좌/우 아이콘
  topLeftIcon, topRightIcon,
  bottomLeftIcon, bottomRightIcon,
}) {
  return (
    <div className={`flex flex-col gap-[8px]`}>
      <Button
        type={topType || "fill"}
        className="flex-1"
        onClick={onTop}
        left={topLeftIcon}
        right={topRightIcon}
        full
      >
        {topText}
      </Button>
      <Button
        type={bottomType || "border"}
        className="flex-1"
        onClick={onBottom}
        left={bottomLeftIcon}
        right={bottomRightIcon}
        full
      >
        {bottomText}
      </Button>
    </div>
  );
}

/* ---------- 7) 좌:회색 고스트 / 우:프라이머리 (가로 2버튼 조합) ---------- */
export function SplitRowHalf({
  leftText,
  rightText,
  onLeft,
  onRight,
  leftType,
  rightType,
  // 각 버튼의 좌/우 아이콘
  leftLeftIcon,
  leftRightIcon,
  rightLeftIcon,
  rightRightIcon,
}) {
  return (
    <div className="grid grid-cols-2 w-full gap-[12px]">
      <Button
        type={leftType || "gray"}
        className="col-span-1"
        onClick={onLeft}
        left={leftLeftIcon}
        right={leftRightIcon}
      >
        {leftText}
      </Button>
      <Button
        type={rightType || "fill"}
        className="col-span-1"
        onClick={onRight}
        left={rightLeftIcon}
        right={rightRightIcon}
      >
        {rightText}
      </Button>
    </div>
  );
}


/* ---------- 8) 좌:회색 고스트 / 우:프라이머리 (가로 2버튼 조합) ---------- */
export function SplitRowQuarter({
  leftText,
  rightText,
  onLeft,
  onRight,
  leftType,
  rightType,
  // 각 버튼의 좌/우 아이콘
  leftLeftIcon,
  leftRightIcon,
  rightLeftIcon,
  rightRightIcon,
}) {
  return (
    <div className="grid grid-cols-4 w-full gap-[12px]">
      <Button
        type={leftType || "empty"}
        className="col-span-1"
        onClick={onLeft}
        left={leftLeftIcon}
        right={leftRightIcon}
      >
        {leftText}
      </Button>
      <Button
        type={rightType || "fill"}
        className="col-span-3"
        onClick={onRight}
        left={rightLeftIcon}
        right={rightRightIcon}
      >
        {rightText}
      </Button>
    </div>
  );
}

