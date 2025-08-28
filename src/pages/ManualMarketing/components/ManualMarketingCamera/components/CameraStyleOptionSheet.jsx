// CameraStyleOptionSheet.jsx
import React, { useState } from "react";
import BottomSheet from "../../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import CameraAiBgExImageSheet from "./detailComponents/CameraAiBgExImageSheet";
import CameraFilterImageSheet from "./detailComponents/CameraFilterImageSheet";

const styleOptions = ["원본 사용", "배경만 제거", "배경 AI변경", "필터", "흑백 -> 컬러"];

const CameraStyleOptionSheet = ({ selected, onSelect }) => {
    const [activeSheet, setActiveSheet] = useState(null);
    const [selectedBgPrompt, setSelectedBgPrompt] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("");

    const handleSelect = (style) => {
        if (style === "배경 AI변경") {
            setActiveSheet("bg");
        } else if (style === "필터") {
            setActiveSheet("filter");
        } else {
            onSelect(style, null, null);
            setActiveSheet(null);
        }
    };

    // 2차 바텀시트에서 상세 선택
    const handleBgPromptSelect = (prompt) => {
        setSelectedBgPrompt(prompt);
        onSelect("배경 AI변경", prompt, null);
        setActiveSheet(null);
    };

    const handleFilterSelect = (filter) => {
        setSelectedFilter(filter);
        onSelect("필터", null, filter);
        setActiveSheet(null);
    };

    return (
        <div>
            <h2 className="text-xl font-bold">스타일 선택</h2>
            <p className="text-sm text-gray-600 pb-10">
                어떤 스타일로 업로드한 이미지를 변경하시겠습니까?
            </p>

            <div className="flex flex-wrap gap-2">
                {styleOptions.map((style) => {
                    const isSelected = selected === style;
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
                isOpen={activeSheet !== null}
                onClose={() => setActiveSheet(null)}
                height="h-[60%]"
            >
                {activeSheet === "bg" && (
                    <CameraAiBgExImageSheet
                        selected={selectedBgPrompt}
                        onSelect={handleBgPromptSelect}
                    />
                )}
                {activeSheet === "filter" && (
                    <CameraFilterImageSheet
                        selected={selectedFilter}
                        onSelect={handleFilterSelect}
                    />
                )}
            </BottomSheet>
        </div>
    );
};

export default CameraStyleOptionSheet;
