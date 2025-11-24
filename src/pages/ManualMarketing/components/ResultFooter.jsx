// src/assets/components/ResultFooter.jsx
import React, { forwardRef } from "react";
import { SplitRowHalf } from "../../../assets/components/ButtonGroup";
import checkOn from "../../../assets/icons/Select/check_checked.svg"
import checkOff from "../../../assets/icons/Select/check_unchecked.svg"
import retry from "../../../assets/icons/System/repeat_primary.svg"

const ResultFooter = forwardRef(
  (
    {
      checked,
      onChangeChecked,
      onLeft,
      onRight,
      rightType,
      label = "옵션 그대로 다시 생성",
      leftText = "다시 생성하기",
      rightText = "포스팅하기",
    },
    ref
  ) => {
    const handleCheckboxChange = (e) => {
      onChangeChecked?.(e.target.checked);
    };

    return (
      <div ref={ref} className="fixed bottom-0 left-0 right-0 z-10">
        <div className="px-[16px] pt-[12px] bg-surface-light-white">
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={checked}
              onChange={handleCheckboxChange}
              className="sr-only"
            />
            <img
              src={checked ? checkOn : checkOff}
              alt={
                checked
                  ? `${label}: 켜짐`
                  : `${label}: 꺼짐`
              }
            />
            <span className="pl-[4px] text-b1 text-text-subtle">
              {label}
            </span>
          </label>
        </div>

        <SplitRowHalf
          leftText={leftText}
          rightText={rightText}
          leftLeftIcon={retry}
          onLeft={onLeft}
          leftType="border"
          onRight={onRight}
          rightType={rightType}
        />
      </div>
    );
  }
);

export default ResultFooter;
