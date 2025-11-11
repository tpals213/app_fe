import React, { useState, useRef, useEffect } from "react";
import useImageListStore from "../../../../stores/imageList";

const styleOptions = [
  { key: "1", label: "3D 이미지" },
  { key: "2", label: "실사 이미지" },
  { key: "3", label: "캐릭터/만화" },
  { key: "4", label: "레트로" },
  { key: "5", label: "AI모델" },
  { key: "6", label: "예술" },
];

/**
 * AIStyleOptionSheet
 *
 * Step5의 UI를 바텀시트 콘텐츠용으로 뽑은 컴포넌트.
 *
 * props:
 * - exData: { store_business_number } 포함 객체 (이미지 리스트 조회용)
 * - aiStyle: AI가 추천한 style key (예: "3")
 * - initialStyle: 현재 선택된 style key (Step2에서 data.style 넘겨주면 됨)
 * - onConfirm: ({ style, image, prompt }) => void
 * - onClose: () => void  (선택 완료 후 시트 닫기용)
 */
const AIStyleOptionSheet = ({
  exData,
  aiStyle,
  initialStyle = "",
  onConfirm,
  onClose,
}) => {
  const { getImageList } = useImageListStore();
  const imageManualList =
    (exData?.store_business_number &&
      getImageList(exData.store_business_number)) ||
    [];

  const [selectedStyle, setSelectedStyle] = useState(
    initialStyle || aiStyle || ""
  );
  const [selectedImage, setSelectedImage] = useState(null);
  const [attempted, setAttempted] = useState(false);

  // aiStyle이 있는데 아직 선택 안 되어 있으면 초기 세팅
  useEffect(() => {
    if (!selectedStyle && aiStyle) {
      setSelectedStyle(aiStyle);
    }
  }, [aiStyle, selectedStyle]);

  const filteredImages = imageManualList.filter(
    (img) => String(img.design_id) === String(selectedStyle || "")
  );

  // 드래그 스크롤
  const containerRef = useRef(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const handleMouseDown = (e) => {
    if (!containerRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - containerRef.current.offsetLeft;
    scrollLeftRef.current = containerRef.current.scrollLeft;
  };
  const handleMouseLeave = () => {
    isDraggingRef.current = false;
  };
  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };
  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = x - startXRef.current;
    containerRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const isValid = !!selectedImage;

  const handleSubmit = () => {
    setAttempted(true);
    if (!isValid || !selectedStyle) return;

    onConfirm?.({
      style: String(selectedStyle),
      image: selectedImage,
      prompt: selectedImage?.prompt,
    });

    onClose?.();
  };

  return (
    <div className="px-6 pt-2 pb-4">
      {/* 타이틀 */}
      <h2 className="text-t2 font-semibold">
        어떤 <span className="text-[#654AEE]">스타일</span>을 사용하고 싶나요?
      </h2>

      {attempted && !isValid && (
        <p className="text-sm text-red-500 pt-1">이미지를 선택해주세요.</p>
      )}

      {/* 스타일 선택 드래그 영역 */}
      <div
        ref={containerRef}
        className="flex overflow-x-auto space-x-3 pb-4 no-scrollbar cursor-grab active:cursor-grabbing pt-4"
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
      >
        {styleOptions.map((option) => {
          const isSelected = String(selectedStyle) === option.key;
          const isRecommended = String(aiStyle || "") === option.key;

          return (
            <div
              key={option.key}
              className="relative flex-shrink-0 w-36"
            >
              {/* AI 추천 뱃지 */}
              {isRecommended && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-50">
                  <div className="relative bg-[#7864F9] text-white text-[10px] font-semibold px-3 py-0.5 rounded-full whitespace-nowrap">
                    AI 추천
                    <div
                      className="
                        absolute left-1/2 -bottom-1 -translate-x-1/2
                        w-0 h-0
                        border-l-[4px] border-r-[4px] border-t-[4px]
                        border-l-transparent border-r-transparent border-t-[#7864F9]
                      "
                    />
                  </div>
                </div>
              )}

              {/* 스타일 버튼 */}
              <button
                type="button"
                onClick={() => {
                  setSelectedStyle(option.key);
                  setSelectedImage(null);
                }}
                className={
                  "w-full h-8 rounded-xl flex items-center justify-center text-center text-sm font-semibold transition " +
                  (isSelected
                    ? "bg-white text-[#654AEE] border border-[#654AEE]"
                    : "bg-white text-gray-300 border border-gray-300")
                }
              >
                {option.label}
              </button>
            </div>
          );
        })}
      </div>

      {/* 이미지 선택 */}
      <div className="grid grid-cols-2 gap-4 py-2 max-h-[260px] overflow-y-auto pb-2">
        {filteredImages.map((img, idx) => (
          <img
            key={idx}
            src={img.path}
            alt={`스타일 이미지 ${idx + 1}`}
            onClick={() => {
              setSelectedImage(img);
            }}
            className={
              "rounded-lg w-full object-cover cursor-pointer border-4 transition " +
              (selectedImage?.path === img.path
                ? "border-[#654AEE]"
                : "border-transparent")
            }
          />
        ))}
      </div>

      {/* 선택 완료 버튼 */}
      <button
        type="button"
        disabled={!isValid}
        onClick={handleSubmit}
        className={
          "mt-3 w-full py-3 rounded-lg text-white text-b1 font-semibold transition " +
          (isValid ? "bg-[#654AEE]" : "bg-gray-300")
        }
      >
        선택 완료
      </button>
    </div>
  );
};

export default AIStyleOptionSheet;
