// src/pages/ManualMarketing/ManualMarketingGallery/components/AIStyleOptionSheet.jsx

import React, { useState, useRef, useEffect } from "react";
import useImageListStore from "../../../../stores/imageList";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Chip } from "../../../../assets/components/Chip";
import { useFixedLayout } from "../../../../hooks/useFixedLayout";

const styleOptions = [
  { key: "1", label: "3D 이미지" },
  { key: "2", label: "실사 이미지" },
  { key: "3", label: "캐릭터/만화" },
  { key: "4", label: "레트로" },
  { key: "5", label: "AI모델" },
  { key: "6", label: "예술" },
];

const STYLE_KEYS = styleOptions.map((o) => o.key);

const AIStyleOptionSheet = ({
  exData,
  aiStyle,
  value,
  updateData,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const { getImageList } = useImageListStore();

  const { footerRef, bottomSpace } = useFixedLayout();

  // 매장 번호 기준으로 이미지 리스트 가져오기
  const storeBusinessNumber =
    exData?.store_business_number ||
    (typeof localStorage !== "undefined"
      ? localStorage.store_business_number
      : null);

  const imageManualList = storeBusinessNumber
    ? getImageList(storeBusinessNumber) || []
    : [];

  // 로컬스토리지에서 aiStyle도 시도
  const aiStyleFromLS =
    typeof localStorage !== "undefined"
      ? localStorage.getItem("aiStyle")
      : null;

  // 1차: 추천 스타일 키 (aiStyle prop > localStorage.aiStyle)
  const recommendedKeyRef = useRef(String(aiStyle ?? aiStyleFromLS ?? ""));
  const RECO = recommendedKeyRef.current;

  // 2차: 추천값 없을 때 랜덤 스타일 키
  const randomStyleKeyRef = useRef(
    RECO || STYLE_KEYS[Math.floor(Math.random() * STYLE_KEYS.length)]
  );

  const [selectedStyle, setSelectedStyle] = useState(
    RECO || randomStyleKeyRef.current || ""
  );
  const [selectedImage, setSelectedImage] = useState(null);

  // ── 시트 열릴 때: "보기용" 선택 상태만 세팅 (부모로는 아무것도 안 보냄) ──
  useEffect(() => {
    if (!isOpen) return;

    // 1) 사용할 스타일 키: 이미 저장된 value > aiStyle > RECO > 랜덤
    const baseKey = String(
      value || aiStyle || RECO || randomStyleKeyRef.current || ""
    );

    // 2) 먼저, exData.aiThumnail 과 일치하는 이미지 있는지 찾기 (AI 자동 선택 반영)
    let initialImg = null;

    if (exData?.aiThumnail) {
      initialImg = imageManualList.find(
        (img) => String(img.path) === String(exData.aiThumnail)
      );
    }

    // 3) 썸네일이 없거나 못 찾았으면, 해당 스타일의 이미지 중 하나 선택 (로컬 상태만)
    if (!initialImg && baseKey) {
      const candidates = imageManualList.filter(
        (img) => String(img.design_id) === baseKey
      );
      if (candidates.length > 0) {
        initialImg =
          candidates[Math.floor(Math.random() * candidates.length)];
      }
    }

    setSelectedStyle(baseKey);
    setSelectedImage(initialImg || null);
  }, [isOpen, value, aiStyle, RECO, imageManualList, exData]);

  // 현재 선택된 스타일 기준 이미지 리스트
  const filteredImages = imageManualList.filter(
    (img) => String(img.design_id) === String(selectedStyle || "")
  );

  // ── 드래그 스크롤 ────────────────────────────────
  const containerRef = useRef(null);
  const drag = useRef({ isDragging: false, startX: 0, scrollLeft: 0 });

  const handleMouseDown = (e) => {
    if (!containerRef.current) return;
    drag.current.isDragging = true;
    drag.current.startX = e.pageX - containerRef.current.offsetLeft;
    drag.current.scrollLeft = containerRef.current.scrollLeft;
  };

  const handleMouseLeave = () => {
    drag.current.isDragging = false;
  };

  const handleMouseUp = () => {
    drag.current.isDragging = false;
  };

  const handleMouseMove = (e) => {
    if (!drag.current.isDragging || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = x - drag.current.startX;
    containerRef.current.scrollLeft = drag.current.scrollLeft - walk;
  };

  // ── 스타일 칩 선택 ───────────────────────────────
  const handleSelectStyle = (styleKey) => {
    const s = String(styleKey);
    setSelectedStyle(s);
    setSelectedImage(null);
    // 여기서는 "미리보기용" 상태만 바뀜. 저장은 handleSave에서.
  };

  // ── 이미지 선택 ─────────────────────────────────
  const handleSelectImage = (img) => {
    setSelectedImage(img);

    // 여기서는 "실시간 반영"이 필요하면 놔두고,
    // 부모에 바로 저장하기 싫으면 이 줄을 지워도 됨.
    updateData?.({
      style: String(img.design_id),
      prompt: img.prompt || "",
      selectedImage: img,
      aiThumnail: img.path,
    });
  };

  const handleSave = () => {
    const payload = {
      style: String(selectedStyle || RECO || ""),
      prompt: selectedImage?.prompt || "",
      selectedImage: selectedImage || null,
      aiThumnail: selectedImage?.path || null,
    };
    updateData?.(payload);
    onConfirm?.(payload);
    onClose?.();
  };

  const handleClose = () => {
    // ❗ 닫기 = 아무것도 저장하지 않음
    onClose && onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title="이미지 스타일"
      height="h-[95vh]"
    >
      <div style={{ paddingBottom: bottomSpace }}>
        {/* 타이틀 */}
        <h2 className="text-t2 text-text-default pb-[8px]">이미지 스타일</h2>
        <h2 className="text-b1 text-text-subtler">
          어떤 스타일로 변경하고 싶나요? (이미지 선택 1개)
        </h2>

        {/* 스타일 Chip 리스트 */}
        <div
          ref={containerRef}
          className="flex overflow-x-auto space-x-[8px] no-scrollbar cursor-grab active:cursor-grabbing py-[24px]"
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
        >
          {styleOptions.map((option) => {
            const isSelected = String(selectedStyle) === String(option.key);
            const isRecommended = RECO === String(option.key);

            return (
              <div key={option.key} className="flex-shrink-0">
                <Chip
                  onClick={() => handleSelectStyle(option.key)}
                  chip="a"
                  status={isSelected ? "selected" : "default"}
                  label={option.label}
                  allowBadge
                  badgeLabel={isRecommended ? "AI 추천" : undefined}
                />
              </div>
            );
          })}
        </div>

        {/* 이미지 리스트 */}
        <div className="grid grid-cols-2 overflow-y-auto gap-[8px]">
          {filteredImages.map((img, idx) => (
            <img
              key={idx}
              src={img.path}
              alt={`스타일 이미지 ${idx + 1}`}
              onClick={() => handleSelectImage(img)}
              className={
                "rounded-[12px] w-full object-cover cursor-pointer border-2 transition " +
                (selectedImage?.path === img.path
                  ? "border-border-primary"
                  : "border-transparent")
              }
            />
          ))}
        </div>
      </div>

      {/* 하단 버튼 영역 */}
      <div ref={footerRef} className="fixed bottom-0 left-0 right-0 z-10">
        <SplitRowQuarter
          leftText="닫기"
          onLeft={handleClose}
          rightType="fill"
          rightText="저장"
          onRight={handleSave}
        />
      </div>
    </BottomSheet>
  );
};

export default AIStyleOptionSheet;
