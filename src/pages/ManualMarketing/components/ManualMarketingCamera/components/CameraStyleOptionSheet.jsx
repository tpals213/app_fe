import React from "react";

const styleOptions = ["원본 사용", "배경만 제거", "배경 AI변경", "필터"];

const CameraStyleOptionSheet = ({ selected, aiRecommended, onSelect }) => {

    return (
        <div>
            <h2 className="text-xl font-bold">스타일 선택</h2>
            <p className="text-sm text-gray-600 pb-10">
                어떤 스타일로 업로드한 이미지를 변경하시겠습니까?
            </p>
            <div className="flex flex-wrap gap-2">
                {styleOptions.map((style) => {
                    const isSelected = selected === style;
                    const isAI = aiRecommended === style;

                    return (
                        <button
                            key={style}
                            onClick={() => onSelect(style)}
                            className={`relative text-sm px-4 py-2 rounded-lg text-white 
                                ${isSelected ? "bg-[#7864F9]" : "bg-[#55555580]"}`}
                        >
                            {style}
                            {isAI && (
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
                                    <div className="bg-[#7864F9] text-white text-2xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                                        AI추천
                                        <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                                            border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                    </div>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default CameraStyleOptionSheet;
