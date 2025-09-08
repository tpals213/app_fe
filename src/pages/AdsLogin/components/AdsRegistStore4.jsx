import React, { useState } from "react";
import ShopIndicator from "./detailComponents/ShopIndicator";
import { useCategories } from "../../../hooks/useCategories";
import CategorySelect from "../../../assets/components/CategorySelect";
import ShopCard from "./detailComponents/ShopCard";

const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistStore4 = ({ onNext, registerTag, setRegisterTag }) => {
    const sampleShop = {
        name: "일차 3.5 숙성고기",
        address: "서울 영등포구 국회대로53길 30 102호 드림시드아파트 상가",
    };

    const [selectedShop, setSelectedShop] = useState(true);

    const {
        mainCategory,
        setMainCategory,
        mainCategories,
        subCategory,
        setSubCategory,
        subCategories,
        detailCategory,
        setDetailCategory,
        detailCategories,
    } = useCategories();

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                <ShopIndicator currentStep={3} totalSteps={4} />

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
                    <p className="font-pretendard text-sm text-gray-400 pt-2">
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

                {/* 업종 입력 */}
                <div className="pb-4 pt-6">
                    <p className="text-gray-400">업종입력</p>
                </div>
                <div className="w-full flex gap-4 pb-4">
                    <CategorySelect
                        mainCategory={mainCategory}
                        setMainCategory={setMainCategory}
                        mainCategories={mainCategories}
                        subCategory={subCategory}
                        setSubCategory={setSubCategory}
                        subCategories={subCategories}
                        detailCategory={detailCategory}
                        setDetailCategory={setDetailCategory}
                        detailCategories={detailCategories}
                    />
                </div>

                {/* 세부업종/주요 판매상품 */}
                <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full rounded-md">
                    <legend className={legendCls}>세부업종/주요 판매상품</legend>
                    <input
                        className="w-full text-black outline-none"
                        placeholder="예) 숙성 고기"
                        value={registerTag}
                        onChange={(e) => setRegisterTag(e.target.value)}
                    />
                </fieldset>
                <div className="py-4 max-w-[25vh]">
                    <div className="inline-block bg-black text-white text-sm px-4 py-2 rounded-lg">
                        세부업종 직접입력은 AI가 이미지를 더 구체적으로 생성하기 위해 필요합니다.
                    </div>
                </div>
            </div>

            {/* 버튼 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className="w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"
                >
                    추가정보 입력
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStore4;
