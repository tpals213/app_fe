import React, { useEffect, useState, useMemo } from "react";
import { BottomWithButton } from "../../../../assets/components/BottomSheetGroup";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Chip } from "../../../../assets/components/Chip";
import org from "../../../../assets/image/myPic/org.png";
import elim from "../../../../assets/image/myPic/elim.png";
import Cafe from "../../../../assets/image/bgExImage/cafe.png";
import Clothes from "../../../../assets/image/bgExImage/clothes.png";
import Hair from "../../../../assets/image/bgExImage/hair.png";
import Meat from "../../../../assets/image/bgExImage/meat.png";
import BgPrompts from "../../../ManualMarketing/components/ManualMarketingCamera/components/detailComponents/bgPrompts";
import vintage from "../../../../assets/image/filter/0.jpg";
import two_d from "../../../../assets/image/filter/2.jpg";
import refresh from "../../../../assets/image/filter/3.jpg";

const STYLE_OPTIONS = ["원본 사용", "배경 제거", "배경 AI 변경", "이미지 필터"];

// 예시 이미지 + 프롬프트 매핑
const bgOptions = [
  { key: "cafe", label: "카페", image: Cafe },
  { key: "clothes", label: "의류 매장", image: Clothes },
  { key: "hair", label: "헤어샵", image: Hair },
  { key: "meat", label: "고깃집", image: Meat },
];

// 예시 이미지 + 필터 인덱스 매핑
const fiOptions = [
  { key: 0, label: "레트로", image: vintage },
  { key: 2, label: "2D", image: two_d },
  { key: 3, label: "상쾌", image: refresh },
];

function mapStyle(aiStyle) {
  if (!aiStyle) return null;
  const codeMap = {
    "1": "원본 사용",
    "2": "배경 제거",
    "3": "배경 AI 변경",
    "4": "이미지 필터",
  };

  if (codeMap[aiStyle]) return codeMap[aiStyle];
  if (STYLE_OPTIONS.includes(aiStyle)) return aiStyle;
  return null;
}

export default function CameraStyleOptionSheet({
  isOpen,
  onClose,
  value,
  aiStyle,
  onConfirm,
}) {
  const recommendedStyle = useMemo(() => mapStyle(aiStyle), [aiStyle]);

  const [selectedStyle, setSelectedStyle] = useState("원본 사용");
  const [bgAiOption, setBgAiOption] = useState(null);
  const [filterOption, setFilterOption] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    if (value && STYLE_OPTIONS.includes(value)) {
      setSelectedStyle(value);
    } else if (recommendedStyle) {
      setSelectedStyle(recommendedStyle);
    } else {
      setSelectedStyle("원본 사용");
    }

    // 시트 열릴 때마다 서브 옵션 초기화
    setBgAiOption(null);
    setFilterOption(null);
  }, [isOpen, value, recommendedStyle]);

  // 칩 클릭 핸들러
  const handleSelectStyle = (option) => {
    setSelectedStyle(option);

    if (option !== "배경 AI 변경") {
      setBgAiOption(null);
    }
    if (option !== "이미지 필터") {
      setFilterOption(null);
    }
  };

  // 배경 AI 변경에서 이미지 선택
  const handleBgOptionClick = (key) => {
    setSelectedStyle("배경 AI 변경");
    setBgAiOption(key); // 나중에 BgPrompts[key]로 변환
  };

  // 이미지 필터에서 이미지 선택
  const handleFilterClick = (key) => {
    setSelectedStyle("이미지 필터");
    setFilterOption(key); // 그대로 filter 값으로 전달
  };

  const handleSave = () => {
    if (!selectedStyle) return;

    let bg_prompt = null;
    let filter = null;

    if (selectedStyle === "배경 AI 변경" && bgAiOption) {
      bg_prompt = BgPrompts[bgAiOption] ?? null;
    }
    if (selectedStyle === "이미지 필터" && filterOption !== null) {
      filter = filterOption;
    }

    // style, bg_prompt, filter 순으로 반환
    onConfirm && onConfirm(selectedStyle, bg_prompt, filter);
    onClose && onClose();
  };

  const handleClose = () => {
    onClose && onClose();
  };

  // 선택된 chip에 따라 아래 내용 바꾸기
  const renderStyleContent = () => {
    if (!selectedStyle) {
      return (
        <p className="text-[12px] text-text-secondary">
          위에서 스타일을 선택하면 미리보기를 확인할 수 있어요.
        </p>
      );
    }

    if (selectedStyle === "원본 사용") {
      const isActive = selectedStyle === "원본 사용";
      return (
        <div className="space-y-[8px]">
          <div className={
            "rounded-[12px] overflow-hidden bg-[#F5F5F5] border-2 " +
            (isActive ? "border-border-primary" : "border-transparent")
          }>
            <img
              src={org}
              alt="원본 사용 예시"
              className="h-auto object-cover"
            />
          </div>
        </div>
      );
    }

    if (selectedStyle === "배경 제거") {
      const isActive = selectedStyle === "배경 제거";
      return (
        <div className="space-y-[8px]">
          <div className={
            "rounded-[12px] overflow-hidden bg-[#F5F5F5] border-2 " +
            (isActive ? "border-border-primary" : "border-transparent")
          }>
            <img
              src={elim}
              alt="배경 제거 예시"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      );
    }

    if (selectedStyle === "배경 AI 변경") {
      return (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {bgOptions.map((option) => {
            const isSelected = bgAiOption === option.key;
            return (
              <div
                key={option.key}
                className="relative flex flex-col items-center w-full"
              >
                <button
                  type="button"
                  onClick={() => handleBgOptionClick(option.key)}
                  className={
                    "w-full rounded-[12px] overflow-hidden border-2 " +
                    (isSelected ? "border-border-primary" : "border-transparent")
                  }
                >
                  <img
                    src={option.image}
                    alt={option.label}
                    className="w-full h-32 object-cover"
                  />
                </button>
                <span className="mt-2 text-[13px] text-gray-800">
                  {option.label}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    if (selectedStyle === "이미지 필터") {
      return (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {fiOptions.map((option) => {
            const isSelected = filterOption === option.key;
            return (
              <div
                key={option.key}
                className="relative flex flex-col items-center w-full"
              >
                <button
                  type="button"
                  onClick={() => handleFilterClick(option.key)}
                  className={
                    "w-full rounded-[12px] overflow-hidden border-2 " +
                    (isSelected ? "border-border-primary" : "border-transparent")
                  }
                >
                  <img
                    src={option.image}
                    alt={option.label}
                    className="w-full h-32 object-cover"
                  />
                </button>
                <span className="mt-2 text-[13px] text-gray-800">
                  {option.label}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    return null;
  };

  return (
    <BottomWithButton
      isOpen={isOpen}
      onClose={handleClose}
      title="이미지 스타일"
      subtitle="어떤 스타일로 변경하고 싶나요? (이미지 선택 1개)"
      onSubmit={handleSave}
      renderButton={({ onClick }) => (
        <SplitRowQuarter
          leftText="닫기"
          onLeft={handleClose}
          rightType="fill"
          rightText="저장"
          onRight={onClick}
        />
      )}
    >
      {/* Chip 영역 */}
      <div className="flex overflow-x-auto space-x-[8px] no-scrollbar cursor-grab active:cursor-grabbing py-[24px]">
        {STYLE_OPTIONS.map((option) => {
          const isSelected = selectedStyle === option;
          const isReco = recommendedStyle === option;

          return (
            <div key={option} className="flex-shrink-0">
              <Chip
                onClick={() => handleSelectStyle(option)}
                chip="a"
                status={isSelected ? "selected" : "default"}
                label={option}
                allowBadge
                badgeLabel={isReco ? "AI 추천" : undefined}
              />
            </div>
          );
        })}
      </div>

      {/* Chip에 따라 바뀌는 내용 영역 */}
      <div className="pb-[24px]">{renderStyleContent()}</div>
    </BottomWithButton>
  );
}
