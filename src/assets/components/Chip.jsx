// src/components/ui/Chip.jsx
import React from "react";
import { Badge } from "./Badge";

const cx = (...c) => c.filter(Boolean).join(" ");

/**
 * Chip
 * - label: 칩 텍스트 (예: "입력")  [필수]
 * - badgeLabel: 왼쪽 배지 텍스트 (예: "AI 추천") [옵션]
 * - status: "default" | "selected" | "disabled"
 *
 * Figma 패턴:
 * 1) disabled + badge + label
 * 2) selected + badge + label
 * 3) selected + label (badge 없음)
 */

const baseClass =
  "inline-flex items-center gap-2 rounded-full h-9 px-5 border whitespace-nowrap text-b2";

const getStatusClass = (status) => {
  switch (status) {
    case "selected":
      return "bg-surface-light-primary-light border-border-primary text-text-primary";
    // case "disabled":
    //   return "bg-surface-light-white border-border-subtle text-text-disabled cursor-not-allowed";
    default:
      return "bg-surface-light-white border-border-subtle text-text-subtle";
  }
};

export function Chip({
  label,
  badgeLabel,
  status = "default",
  className = "",
  ...props
}) {
  const isDisabled = status === "disabled";
  const statusClass = getStatusClass(status);

  return (
    <button
      type="button"
      // disabled={isDisabled}
      className={cx(baseClass, statusClass, className)}
      {...props}
    >
      {badgeLabel && (
        <Badge
          size="xsmall"
          selected={isDisabled}>
          {badgeLabel}
        </Badge>
      )}
      <span>{label}</span>
    </button>
  );
}
