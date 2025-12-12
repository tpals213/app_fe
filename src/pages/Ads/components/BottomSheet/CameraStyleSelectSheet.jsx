import React, { useEffect, useRef, useState, useMemo } from "react";
import { BottomWithButton } from "../../../../assets/components/BottomSheetGroup";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Chip } from "../../../../assets/components/Chip";
import { useFixedLayout } from "../../../../hooks/useFixedLayout";
import bgElim from "../../../../assets/image/myPic/bgElim.png";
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
  image,
}) {
  const { headerRef, bottomSpace } = useFixedLayout(isOpen);
  const recommendedStyle = useMemo(() => mapStyle(aiStyle), [aiStyle]);

  const [selectedStyle, setSelectedStyle] = useState("원본 사용");
  const [bgAiOption, setBgAiOption] = useState(null);
  const [filterOption, setFilterOption] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    // 스타일 초기값
    if (value && STYLE_OPTIONS.includes(value)) {
      setSelectedStyle(value);
    } else if (recommendedStyle) {
      setSelectedStyle(recommendedStyle);
    } else {
      setSelectedStyle("원본 사용");
    }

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
    setBgAiOption(key);
  };

  // 이미지 필터에서 이미지 선택
  const handleFilterClick = (key) => {
    setSelectedStyle("이미지 필터");
    setFilterOption(key);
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

    onConfirm && onConfirm(selectedStyle, bg_prompt, filter);
    onClose && onClose();
  };

  const handleClose = () => {
    onClose && onClose();
  };

  // 칩 영역: 자동 포커스용 ref
  const containerRef = useRef(null);
  const chipRefs = useRef({}); // key별 chip DOM 저장

  useEffect(() => {
    if (!isOpen || !containerRef.current || !selectedStyle) return;
    const container = containerRef.current;
    const targetEl = chipRefs.current[selectedStyle];
    if (!targetEl) return;

    const chipLeft = targetEl.offsetLeft;
    const chipWidth = targetEl.offsetWidth;
    const containerWidth = container.clientWidth;

    // 칩이 대략 가운데 오도록
    const scrollLeft = Math.max(
      chipLeft - (containerWidth - chipWidth) / 2,
      0
    );

    container.scrollTo({ left: scrollLeft, behavior: "smooth" });
  }, [isOpen, selectedStyle]);

  // 선택된 chip에 따라 아래 내용 바꾸기
  const renderStyleContent = () => {
    if (selectedStyle === "원본 사용") {
      const isActive = selectedStyle === "원본 사용";
      return (
        <div className="space-y-[8px]">
          <div
            className={
              "relative h-[410px] rounded-[12px] bg-surface-light-subtle overflow-hidden border-[2px] flex items-center justify-center " +
              (isActive ? "border-border-primary" : "border-transparent")
            }
          >
            {/* 상단 중앙 칩 */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10">
              <Chip chip="e" label="원본 예시" />
            </div>

            <img
              src={image}
              alt="원본 사용 예시"
              className="max-w-full max-h-full object-contain rounded-[12px]"
            />
          </div>
        </div>
      );
    }

    if (selectedStyle === "배경 제거") {
      const isActive = selectedStyle === "배경 제거";
      return (
        <div className="space-y-[8px]">
          <div
            className={
              "relative h-[410px] rounded-[12px] bg-surface-light-subtle border-[2px] flex items-center justify-center " +
              (isActive ? "border-border-primary" : "border-transparent")
            }
          >

            <img
              src={bgElim}
              alt="배경 제거 예시"
              className="max-w-full max-h-full object-contain rounded-[12px]"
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
                    "w-full aspect-square rounded-[12px] overflow-hidden border-[2px] " +
                    (isSelected
                      ? "border-border-primary"
                      : "border-transparent")
                  }
                >
                  <img
                    src={option.image}
                    alt={option.label}
                    className="w-full h-full object-cover"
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
                    "w-full aspect-square rounded-[12px] overflow-hidden border-[2px] " +
                    (isSelected
                      ? "border-border-primary"
                      : "border-transparent")
                  }
                >
                  <img
                    src={option.image}
                    alt={option.label}
                    className="w-full h-full object-cover"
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
      height={"h-[702px]"}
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
      <div className="flex flex-col h-full">
        <div ref={headerRef} className="shrink-0 bg-surface-default">
          {/* Chip 영역 */}
          <div
            ref={containerRef}
            className="flex overflow-x-auto space-x-[8px] pb-[16px] no-scrollbar cursor-grab active:cursor-grabbing"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {STYLE_OPTIONS.map((option) => {
              const isSelected = selectedStyle === option;
              const isReco = recommendedStyle === option;

              return (
                <div key={option} className="flex-shrink-0"
                  ref={(el) => {
                      if (el) chipRefs.current[option] = el;
                    }}
                >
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
        </div>

        {/* Chip에 따라 바뀌는 내용 영역 */}
        <div className="flex-1 overflow-y-auto no-scrollbar" style={{ paddingBottom: bottomSpace }}>{renderStyleContent()}</div>
      </div>
    </BottomWithButton>
  );
}
