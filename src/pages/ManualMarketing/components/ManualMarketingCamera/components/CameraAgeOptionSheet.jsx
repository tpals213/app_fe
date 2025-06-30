import React from "react";

const ageOptions = ["20대", "30대", "40대", "50대", "60대 이상"];

const CameraAgeOptionSheet = ({ selected, aiRecommended, onSelect }) => {
    console.log(aiRecommended)
    return (
        <div>
            <h2 className="text-xl font-bold">대상고객 선택</h2>
            <p className="text-sm text-gray-600 pb-10">
                누구에게 홍보할지 선택해주세요. 연령대를 선택하시면 선택하신 연령대가 가장 선호하는 홍보문구와 이미지 스타일로 정해드립니다.
            </p>
            <div className="flex flex-wrap gap-2">
                {ageOptions.map((age) => {
                    const isSelected = selected === age;
                    const isAI = aiRecommended === age;

                    return (
                        <button
                            key={age}
                            onClick={() => onSelect(age)}
                            className={`relative text-sm px-4 py-2 rounded-lg text-white ${isSelected ? "bg-[#7864F9]" : "bg-[#55555580]"
                                }`}
                        >
                            {age}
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


export default CameraAgeOptionSheet;
