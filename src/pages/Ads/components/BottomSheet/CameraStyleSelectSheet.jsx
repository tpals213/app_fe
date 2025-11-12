// src/pages/ManualMarketing/ManualMarketingGallery/CameraStyleOptionSheet.jsx

import React, { useEffect, useState, useMemo } from "react";
// import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { BottomWithButton } from "../../../../assets/components/BottomSheetGroup";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Badge } from "../../../../assets/components/Badge";
import radio_checked from "../../../../assets/icons/Select/radio_checked.svg"
import radio_unchecked from "../../../../assets/icons/Select/radio_unchecked.svg"

const AGE_OPTIONS = ["원본 사용", "배경 제거", "배경 AI 변경", "이미지 필터"];

function mapStyle(aiAge) {
  if (!aiAge) return null;
  const codeMap = {
    "1": "원본 사용",
    "2": "배경 제거",
    "3": "배경 AI 변경",
    "4": "이미지 필터",
  };

  if (codeMap[aiAge]) return codeMap[aiAge];
  if (AGE_OPTIONS.includes(aiAge)) return aiAge;
  return null;
}

/**
 * CameraStyleOptionSheet
 *
 * props:
 * - isOpen: 열림 여부
 * - onClose: 닫기 핸들러
 * - value: 현재 선택된 연령 (상위 state)
 * - aiAge: AI 추천 값 (코드 "1~6" 또는 "30대" 같은 문자열)
 * - onConfirm(selectedAge): 저장 시 호출 (상위에 최종 선택 전달)
 */
export default function CameraStyleOptionSheet({
  isOpen,
  onClose,
  value,
  aiAge,
  onConfirm,
}) {
  const recommendedAge = useMemo(() => mapStyle(aiAge), [aiAge]);

  // Sheet 내부에서만 쓰는 선택 값
  const [selectedAge, setSelectedAge] = useState("");

  // 시트가 열릴 때마다 기본 선택값 초기화
  useEffect(() => {
    if (!isOpen) return;

    // 1순위: 기존 value
    if (value && AGE_OPTIONS.includes(value)) {
      setSelectedAge(value);
      return;
    }

    // 2순위: AI 추천
    if (recommendedAge) {
      setSelectedAge(recommendedAge);
      return;
    }

    // 기본값 없음
    setSelectedAge("");
  }, [isOpen, value, recommendedAge]);

  const handleSave = () => {
    if (!selectedAge) return;
    onConfirm && onConfirm(selectedAge);
    onClose && onClose();
  };

  const handleClose = () => {
    // 닫을 때는 선택 취소 or 유지 여부는 정책에 따라.
    // 지금은 그냥 닫기만.
    onClose && onClose();
  };

  return (
    <BottomWithButton
      isOpen={isOpen}
      onClose={handleClose}
      title="이미지 스타일"
      subtitle="어떤 스타일로 변경하고 싶나요? (이미지 서택 1개)"
      onSubmit={handleSave}
      // 여기서 두 개 버튼 그룹 적용
      renderButton={({ onClick }) => (
        <SplitRowQuarter
          leftText="닫기"
          onLeft={handleClose}
          rightType="fill"
          rightText="저장"
          onRight={onClick}   // onClick = onSubmit (handleSave)
        />
      )}
    >
      {/* 연령 옵션 리스트 */}
      <div className="flex flex-col gap-[8px] pt-[24px]">
        {AGE_OPTIONS.map((age) => {
          const isSelected = selectedAge === age;
          const isReco = recommendedAge === age;

          return (
            <button
              key={age}
              type="button"
              onClick={() => setSelectedAge(age)}
              className={
                "flex items-center justify-between w-full px-[16px] py-[12px] rounded-[12px] border transition-all gap-[8px] " +
                (isSelected
                  ? "border-btn-secondary-border bg-surface-light-primary-light"
                  : "border-btn-disabled-fill bg-surface-light-white")
              }
            >
              <div className="flex items-center gap-3">
                <span>
                  <img
                    src={isSelected ? radio_checked : radio_unchecked}
                    alt="radio"
                  />
                </span>
                <span
                  className={
                    "text-b1 " +
                    (isSelected ? "text-text-default" : "text-text-subtler")
                  }
                >
                  {age}
                </span>
                {isReco && (
                  <Badge className="flex">
                    AI 추천
                  </Badge>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </BottomWithButton>
  );
}
