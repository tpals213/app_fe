import React from "react";
import Cafe from "../../../../../../assets/image/bgExImage/cafe.png";
import Clothes from "../../../../../../assets/image/bgExImage/clothes.png";
import Hair from "../../../../../../assets/image/bgExImage/hair.png";
import Meat from "../../../../../../assets/image/bgExImage/meat.png";
import BgPrompts from "./bgPrompts";

// 예시 이미지 + 프롬프트 매핑
const bgOptions = [
    { key: "cafe", label: "카페", image: Cafe },
    { key: "clothes", label: "의류 매장", image: Clothes},
    { key: "hair", label: "헤어샵", image: Hair },
    { key: "meat", label: "고깃집", image: Meat },
];

const CameraAiBgExImageSheet = ({ selected, onSelect }) => {
    return (
        <div className="p-2">
            <h2 className="text-2xl font-bold pb-4">배경 예시 선택</h2>
            <div className="pb-8 text-sm text-gray-700 leading-tight">
                <p>아래 예시 중 하나를 선택하면, 해당 배경 스타일이 적용됩니다.</p>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-6">
                {bgOptions.map((option) => (
                    <div key={option.key} className="relative flex flex-col items-center">
                        <button
                            onClick={() => onSelect(BgPrompts[option.key])}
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

export default CameraAiBgExImageSheet;
