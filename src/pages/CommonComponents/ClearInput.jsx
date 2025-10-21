// components/ClearableInput.jsx
import React, { forwardRef } from "react";

const ClearableInput = forwardRef(function ClearableInput(
  {
    value,
    onChange,
    placeholder = "",
    maxLength,
    className = "",
    inputClassName = "",
    clearButtonAriaLabel = "텍스트 모두 지우기",
    allowEscapeClear = true,
    disabled = false,
    name,
    id,
    autoFocus = false,
    onClear, // 선택: 지우기 버튼 눌렀을 때 별도 콜백
    showClearWhen = (v) => v != null && String(v).trim() !== "", // 노출 조건 커스터마이즈
    ...rest
  },
  ref
) {
  const handleClear = () => {
    onClear?.();
    // onChange를 그대로 재사용해서 상태 업데이트(부모 일관성 유지)
    onChange?.({ target: { value: "" } });
  };

  const handleKeyDown = (e) => {
    if (allowEscapeClear && e.key === "Escape") handleClear();
  };

  return (
    <div className={`relative ${className}`}>
      <input
        ref={ref}
        id={id}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        autoFocus={autoFocus}
        className={`w-full outline-none placeholder-gray-400 text-base py-2 pr-8 ${inputClassName}`}
        {...rest}
      />

      {showClearWhen(value) && !disabled && (
        <button
          type="button"
          aria-label={clearButtonAriaLabel}
          onClick={handleClear}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 text-gray-400 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-offset-2 rounded"
        >
          ×
        </button>
      )}
    </div>
  );
});

export default ClearableInput;
