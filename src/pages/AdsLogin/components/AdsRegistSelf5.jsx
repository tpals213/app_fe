import React, { useState } from "react";
import StepIndicator from "./detailComponents/StepIndicator";
import ShopCard from "./detailComponents/ShopCard";

const AdsRegistSelf5 = ({ items = [], goToStep, setStep6Shop, targetSelf6 }) => {
    const [selectedShop, setSelectedShop] = useState(null);
    const enabled = selectedShop !== null && items.length > 0;

    return (
        <div className="flex flex-col h-dvh">
            <div className="flex-grow min-h-0 overflow-y-auto overscroll-contain px-6 pb-24">
                <StepIndicator currentStep={4} totalSteps={4} />

                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-4">
                        매장 정보 등록
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                        위즈마켓을 이용하기 위해서는 매장정보가 필요합니다.
                    </p>
                    <p className="font-pretendard text-md pt-6 ">
                        본인과 관계 없는 사업장을 등록하는 경우 이용 제한과 법적 제재를 받으실 수 있습니다
                    </p>
                </div>

                {items.length === 0 ? (
                    <div className="text-sm text-gray-500">로딩 중...</div>
                ) : (
                    items.map((r, idx) => (
                        <ShopCard
                            key={`${r.STORE_NAME}-${[r.ROAD_NAME_ADDRESS, r.FLOOR_INFO && `${r.FLOOR_INFO}층`].filter(Boolean).join(' ')}-${idx}`}
                            selected={selectedShop === idx}
                            onToggle={() => setSelectedShop(prev => (prev === idx ? null : idx))}
                            name={r.STORE_NAME}
                            address={[r.ROAD_NAME_ADDRESS, r.FLOOR_INFO && `${r.FLOOR_INFO}층`].filter(Boolean).join(' ')}
                            category={r.SMALL_CATEGORY_NAME}
                        />
                    ))
                )}

            </div>

            {/* 하단 다음 버튼 */}
            <div className="sticky bottom-0 left-0 right-0 bg-white/90 backdrop-blur px-6 py-4 border-t">
                <button
                    onClick={() => {
                        if (!enabled) return;
                        const picked = items[selectedShop];
                        setStep6Shop(picked);
                        goToStep(targetSelf6);
                    }}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition 
                        ${enabled ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"
                        }`}
                >
                    다음
                </button>
            </div>
        </div>
    );
};

export default AdsRegistSelf5;
