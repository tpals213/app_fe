// src/pages/ManualMarketing/ManualMarketingGallery/components/AIStyleOptionSheet.jsx

import React, { useState, useRef, useEffect } from "react";
import useImageListStore from "../../../../stores/imageList";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Chip } from "../../../../assets/components/Chip";

const styleOptions = [
    { key: "1", label: "3D 이미지" },
    { key: "2", label: "실사 이미지" },
    { key: "3", label: "캐릭터/만화" },
    { key: "4", label: "레트로" },
    { key: "5", label: "AI모델" },
    { key: "6", label: "예술" },
];

/**
 * 실시간 반영용 AI 스타일 시트
 *
 * props:
 * - exData?: { store_business_number }
 * - aiStyle?: "1" | "2" | ...
 * - updateData: (patch) => void  // { style, prompt } 등에 바로 반영
 * - onClose?: () => void         // 이미지 선택 완료 시 시트 닫기
 */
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

    // 매장 번호 기준으로 이미지 리스트 가져오기
    const storeBusinessNumber =
        exData?.store_business_number ||
        (typeof localStorage !== "undefined"
            ? localStorage.store_business_number
            : null);

    const imageManualList = storeBusinessNumber
        ? getImageList(storeBusinessNumber) || []
        : [];

    // 로컬스토리지에서 aiStyle도 시도 (키 이름은 실제 사용하는 키로 바꿔주세요)
    const aiStyleFromLS =
        typeof localStorage !== "undefined"
            ? localStorage.getItem("aiStyle")
            : null;

    // 최초 렌더에 고정: 추천값은 사용자가 클릭해도 바뀌지 않도록 ref에 저장
    const recommendedKeyRef = useRef(String(aiStyle ?? aiStyleFromLS ?? ""));
    const RECO = recommendedKeyRef.current;

    // 스타일 선택 상태 (초기값: 추천키)
    const [selectedStyle, setSelectedStyle] = useState(RECO || "");

    // 스타일 선택 상태 (초기값: ai 추천 스타일)
    // const [selectedStyle, setSelectedStyle] = useState(normalizedAiStyle || "");
    // 시각적 하이라이트 용 이미지 선택 상태
    const [selectedImage, setSelectedImage] = useState(null);

    // 시트가 열릴 때 매번 초기화(확정값 = aiStyle 또는 RECO)
    useEffect(() => {
        if (isOpen) {
            setSelectedStyle(String(aiStyle || RECO || ""));
            setSelectedImage(null);
        }
    }, [isOpen, aiStyle, RECO]);

    // 선택된 스타일에 맞는 이미지들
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

    // ── 액션: 스타일 선택 (실시간 반영) ─────────────────
    const handleSelectStyle = (styleKey) => {
        const s = String(styleKey);
        setSelectedStyle(s);
        setSelectedImage(null);
        // updateData?.({ style: s }); // ✅ 즉시 상위 상태 반영
    };

    // ── 액션: 이미지 선택 (실시간 반영    시트 닫기) ───────
    const handleSelectImage = (img) => {
        setSelectedImage(img);

        updateData?.({
            style: String(img.design_id),
            prompt: img.prompt || "",
        }); // ✅ 즉시 반영

        // onClose?.(); // ✅ 선택과 동시에 시트 닫기
    };

    const handleSave = () => {
        const payload = {
            style: String(selectedStyle || RECO || ""),
            prompt: selectedImage?.prompt || "",
            selectedImage: selectedImage || null,
        };
        updateData?.(payload);
        onConfirm?.(payload);
        onClose?.();
    };

    const handleClose = () => {
        // 닫을 때는 선택 취소 or 유지 여부는 정책에 따라.
        // 지금은 그냥 닫기만.
        onClose && onClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={handleClose}
            // BottomSheet 자체 title은 비워두고 안쪽 커스텀 헤더 사용해도 되고,
            // 일단 명시적으로 설정
            title="이미지 스타일"
        >
            {/* 타이틀 */}
            <h2 className="text-t2 text-text-default pb-[8px]">
                이미지 스타일
            </h2>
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
                    const isSelected =
                        String(selectedStyle) === String(option.key);
                    const isRecommended = RECO === String(option.key);

                    return (
                        <div key={option.key} className="flex-shrink-0">
                            <Chip
                                onClick={() => handleSelectStyle(option.key)}
                                chip="a"
                                status={isSelected ? "selected" : "default"}
                                label={option.label}
                                allowBadge={true}
                                badgeLabel={
                                    isRecommended ? "AI 추천" : undefined
                                }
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

            {/* 하단 버튼 영역 */}
            <div className="fixed bottom-0 left-0 right-0">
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
