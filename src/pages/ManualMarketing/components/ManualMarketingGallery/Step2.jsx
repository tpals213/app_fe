// src/pages/ManualMarketing/ManualMarketingGallery/Step2.jsx

import React, { useState, useEffect } from "react";
import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import {
  FillButton,
  GrayButton,
} from "../../../../assets/components/ButtonGroup";
import Placeholder from "../../../../assets/components/Placeholder";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";

const Step2 = ({
  data = {},
  userMenu,
  updateData,
  onNext,
  onBack,
  onHome,
}) => {
  const [hasInitialized, setHasInitialized] = useState(false);

  // 초기 1회: userMenu 있고 customMenu 비어있으면 기본값 세팅
  useEffect(() => {
    if (hasInitialized) return;

    const raw = data.customMenu;
    const hasCustom =
      typeof raw === "string" &&
      raw.trim().length > 0 &&
      raw !== "null";

    if (!hasCustom && userMenu) {
      updateData({
        customMenu: userMenu,
        category: "", // 직접 입력과 카테고리는 상호 배타
      });
    }

    setHasInitialized(true);
  }, [hasInitialized, data.customMenu, userMenu, updateData]);

  // 값 파싱
  const raw = data.customMenu ?? "";
  const value =
    ["null", null, undefined].includes(data.customMenu) ? "" : raw;
  const trimmed = value.trim();
  const isValid = trimmed.length > 0;

  // 입력 변경
  const handleChange = (next) => {
    updateData({
      customMenu: next,
      category: "",
    });
  };

  // 다음 단계
  const handleNext = () => {
    if (!isValid) return;

    updateData({
      customMenu: trimmed,
      category: "",
    });

    onNext && onNext();
  };

  // 뒤로가기: 우선 onBack → 없으면 onHome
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
      <main className="flex-1 px-6 pt-6">
        <h2 className="text-t2 font-semibold text-text-default">
          마케팅 내용에
          <br />
          어떤 상품을 소개할까요?
        </h2>

        <p className="mt-2 text-b2 text-text-subtle">
          마케팅 내용에 넣고 싶은 상품명을 작성해주세요.
        </p>

        <div className="mt-6">
          <Placeholder
            label="상품명"
            placeholder="예) 삼겹살/아메리카노/송편"
            maxLength={20}
            value={value}
            onChange={handleChange}
          />
        </div>
      </main>

      {/* 하단 버튼 */}
      <div className="px-6 pb-4">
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
