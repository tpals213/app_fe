// src/pages/ManualMarketing/ManualMarketingGallery/Step2.jsx

import React, { useState, useEffect } from "react";
import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import {
  FillButton,
  GrayButton,
} from "../../../../assets/components/ButtonGroup";
import PlaceholderB from "../../../../assets/components/PlaceholderB";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";

const Step2 = ({
  data = {},
  userMenu,
  updateData,
  onNext,
  onBack,
  onHome,
}) => {
  const normalizeUserMenu = (value) => {
    if (value === null || value === undefined || value === "null") return "";
    return String(value);
  };

  const [value, setValue] = useState(normalizeUserMenu(userMenu));

  useEffect(() => {
    setValue(normalizeUserMenu(userMenu));
  }, [userMenu]);

  const trimmed = value.trim();
  const isValid = trimmed.length > 0;

  // Placeholder onChange 대응: string / event / { value } 다 처리
  const handleChange = (next) => {
    let nextValue = "";

    if (typeof next === "string") {
      nextValue = next;
    } else if (next && typeof next === "object") {
      if (typeof next.target?.value === "string") {
        nextValue = next.target.value;
      } else if (typeof next.value === "string") {
        nextValue = next.value;
      }
    }

    setValue(nextValue);
    updateData?.({
      customMenu: nextValue,
      category: "",
    });
  };

  const handleNext = () => {
    if (!isValid) return;

    updateData?.({
      customMenu: trimmed,
      category: "",
    });

    onNext?.();
  };

  const handleBack = () => {
    if (onBack) return onBack();
    if (onHome) return onHome();
  };

  return (
    <div className="flex flex-col min-h-dvh bg-[var(--surface-default)]">
      {/* 헤더 */}
      <HeaderIconL
        title="내 사진 사용"
        icon={arrowleft}
        onIconClick={handleBack}
      />

      {/* 컨텐츠 */}
      <main className="flex-1 px-[16px] pt-[16px]">
        <h2 className="text-t2 font-semibold text-text-default">
          마케팅 내용에 어떤 상품을 소개할까요?
        </h2>

        <p className="mt-2 text-b2 text-text-subtle">
          마케팅 내용에 넣고 싶은 상품명을 작성해 주세요.
        </p>

        <div className="mt-6">
          <PlaceholderB
            label="상품명"
            placeholder="예) 삼겹살/아메리카노/송편"
            maxLength={20}
            showCounter
            value={value}
            onChange={handleChange}
            rightIconMode="clear"
          />
        </div>
      </main>

      {/* 하단 버튼 */}
      <div>
        {isValid ? (
          <FillButton onClick={handleNext}>다음</FillButton>
        ) : (
          <GrayButton disabled>다음</GrayButton>
        )}
      </div>
    </div>
  );
};

export default Step2;
