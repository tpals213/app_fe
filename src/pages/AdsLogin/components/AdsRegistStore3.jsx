import React, { useState } from "react";
import ShopIndicator from "./detailComponents/ShopIndicator";
import ShopCard from "./detailComponents/ShopCard";

const AdsRegistStore3 = ({
    onNext,
    canGoNext,
}) => {
    const [selectedShop, setSelectedShop] = useState(true);

    const sampleShop = {
        name: "일차 3.5 숙성고기",
        address: "서울 영등포구 국회대로53길 30 102호 드림시드아파트 상가",
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                <ShopIndicator currentStep={2} totalSteps={4} />

                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-4">
                        사업자 인증
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                        위즈마켓을 이용하기 위해서는 사업자 인증이 필요합니다.
                    </p>
                </div>

                <div className="pt-6">
                    <p className="font-pretendard text-md pb-6">
                        귀하의 사업장 인증을 확인해주세요.
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight pb-2">
                        관리자가 확인 후 매장을 등록해드립니다.
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight pb-2">
                        확인에는 약 1~2일 정도 소요됩니다.
                    </p>
                    <p className="font-pretendard text-sm text-gray-400 py-2">
                        본인과 관계 없는 사업장을 등록하는 경우 이용 제한과 법적 제재를 받으실 수 있습니다.
                    </p>
                </div>

                {/* 가게 선택 카드 */}
                <ShopCard
                    selected={selectedShop}
                    onToggle={() => setSelectedShop((v) => !v)}
                    name={sampleShop.name}
                    address={sampleShop.address}
                />

            </div>

            {/* 하단 다음 버튼 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition ${canGoNext ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"
                        }`}
                >
                    다음
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStore3;
