import React from "react";
import vintage from "../../../../../../assets/image/filter/0s.jpg";
import two_d from "../../../../../../assets/image/filter/2s.jpg";
import refresh from "../../../../../../assets/image/filter/3s.jpg";
import BgPrompts from "./bgPrompts";

// 예시 이미지 + 필터 인덱스 매핑
const fiOptions = [
    { key: 0, label: "레트로", image: vintage },
    { key: 2, label: "2D", image: two_d},
    { key: 3, label: "상쾌", image: refresh },
];

const CameraFilterImageSheet = ({ selected, onSelect }) => {
    return (
        <div className="p-2">
            <h2 className="text-2xl font-bold pb-4">배경 예시 선택</h2>
            <div className="pb-8 text-sm text-gray-700 leading-tight">
                <p>아래 예시 중 하나를 선택하면, 해당 배경 스타일이 적용됩니다.</p>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-6">
                {fiOptions.map((option) => (
                    
                    <div key={option.key} className="relative flex flex-col items-center">
                        <button
                            onClick={() => onSelect(option.key)}
                            className={`w-full rounded-lg overflow-hidden border-2 ${selected === BgPrompts[option.key]
                                    ? "border-[#7864F9]"
                                    : "border-transparent"
                                }`}
                        >
                            <img
                                src={option.image}
                                alt={option.label}
                                className="w-full h-32 object-cover"
                            />
                        </button>
                        <span className="mt-2 text-sm text-gray-800">{option.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CameraFilterImageSheet;
