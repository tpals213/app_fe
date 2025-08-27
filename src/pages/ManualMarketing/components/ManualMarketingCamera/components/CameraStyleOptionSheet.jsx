// CameraStyleOptionSheet.jsx
import React, { useState } from "react";
import BottomSheet from "../../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import CameraAiBgExImageSheet from "./detailComponents/CameraAiBgExImageSheet";

const styleOptions = ["원본 사용", "배경만 제거", "배경 AI변경", "필터", "흑백 -> 컬러"];

const CameraStyleOptionSheet = ({ selected, onSelect }) => {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [selectedBgPrompt, setSelectedBgPrompt] = useState("");

    const handleSelect = (style) => {
        if (style === "배경 AI변경") {
            setIsSheetOpen(true);
        } else {
            onSelect(style, null); // ✅ 프롬프트 없음
        }
    };

    // 2차 바텀시트에서 프롬프트 선택 후 최종 반영
    const handleBgPromptSelect = (prompt) => {
        setSelectedBgPrompt(prompt);
        onSelect("배경 AI변경", prompt); // ✅ 두 인자 방식으로 전달
        setIsSheetOpen(false);
    };

    return (
        <div>
            <h2 className="text-xl font-bold">스타일 선택</h2>
            <p className="text-sm text-gray-600 pb-10">
                어떤 스타일로 업로드한 이미지를 변경하시겠습니까?
            </p>

            <div className="flex flex-wrap gap-2">
                {styleOptions.map((style) => {
                    const isSelected = selected === style; // ✅ selected는 문자열
                    return (
                        <button
                            key={style}
                            onClick={() => handleSelect(style)}
                            className={`relative text-sm px-4 py-2 rounded-lg text-white ${isSelected ? "bg-[#7864F9]" : "bg-[#55555580]"
                                }`}
                        >
                            {style}
                        </button>
                    );
                })}
            </div>

            <BottomSheet
                isOpen={isSheetOpen}
                onClose={() => setIsSheetOpen(false)}
                height="h-[60%]"
            >
                <CameraAiBgExImageSheet
                    selected={selectedBgPrompt}     
                    onSelect={handleBgPromptSelect}   
                />
            </BottomSheet>
        </div>
    );
};

export default CameraStyleOptionSheet;
