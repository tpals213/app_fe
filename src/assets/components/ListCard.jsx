// src/assets/components/ListCard.jsx
import React, { useState } from "react";

export default function ListCard({
  mode = "default",
  icon = null,
  title,
  subtitle,
  className = "",
  onChange,
}) {
  const [selected, setSelected] = useState(false);

  const isSelectable = mode === "select";

  const handleClick = () => {
    if (!isSelectable) return;
    setSelected((prev) => {
      const next = !prev;
      if (typeof onChange === "function") onChange(next);
      return next;
    });
  };

  const baseStyle =
    "w-full flex items-center rounded-[16px] p-[16px] border-[1px] transition-colors";

  const stateStyle = !isSelectable || !selected
    ? "bg-surface-light-white-layered border-border-default"
    : "bg-surface-light-primary-light border-border-primary";

  const clickable = isSelectable ? "cursor-pointer" : "cursor-default";

  const titleClass = `${selected ? "text-t4" : "text-b1"} text-text-default`;

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${baseStyle} ${stateStyle} ${clickable} ${className}`}
    >
      {/* 아이콘  */}
      {icon && (
        <div className="mr-[12px] shrink-0">
          {icon}
        </div>
      )}

      {/* 텍스트 영역 */}
      <div className="flex flex-col text-left">
        {title && (
          <span className={titleClass}>
            {title}
          </span>
        )}
        {subtitle && (
          <span className="pt-[4px] text-c2 text-text-subtler">
            {subtitle}
          </span>
        )}
      </div>
    </button>
  );
}
