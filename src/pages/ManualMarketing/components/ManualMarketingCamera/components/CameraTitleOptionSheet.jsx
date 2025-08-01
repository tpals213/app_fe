import React from "react";

const titleOptions = ["매장홍보", "상품소개", "이벤트"];
// , "명함", "감사인사"

const CameraTitleOptionSheet = ({ selected, aiRecommended, onSelect }) => {

    return (
        <div>
            <h2 className="text-xl font-bold">맞춤 주제 선택</h2>
            <p className="text-sm text-gray-600 pb-10">
                무엇을 홍보할지 결정해주세요. 사용하고 싶으신 문구가 있다면 작성해주세요.
            </p>
            <div className="flex flex-wrap gap-2">
                {titleOptions.map((title) => {
                    const isSelected = selected === title;
                    const isAI = aiRecommended === title;

                    return (
                        <button
                            key={title}
                            onClick={() => onSelect(title)}
                            className={`relative text-sm px-4 py-2 rounded-lg text-white 
                                ${isSelected ? "bg-[#7864F9]" : "bg-[#55555580]"}`}
                        >
                            {title}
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

export default CameraTitleOptionSheet;
