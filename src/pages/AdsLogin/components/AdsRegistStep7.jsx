import React, { useMemo, useState } from "react";
import clsx from "clsx";
import ShopIndicator from "./detailComponents/ShopIndicator";
import { useCategories } from "../../../hooks/useCategories";
import CategorySelect from "../../../assets/components/CategorySelect";

const cardBase =
    "w-full text-left rounded-2xl border px-4 py-4 mt-6 transition";
const checkDotBase =
    "w-6 h-6 mt-0.5 rounded-full flex items-center justify-center";
const legendCls = "text-xs text-[#7864F9] px-1";
const labelCls = "block text-sm text-[#7864F9] mb-2";

function ShopCard({ selected, onToggle, name, address }) {
    return (
        <button
            type="button"
            onClick={onToggle}
            className={clsx(
                cardBase,
                selected ? "bg-[#F3EEFF] border-[#B6A7FF]" : "bg-white border-gray-200"
            )}
        >
            <div className="flex items-start gap-3">
                <div
                    className={clsx(
                        checkDotBase,
                        selected ? "bg-[#7864F9] text-white" : "bg-gray-200 text-gray-400"
                    )}
                >
                    ✓
                </div>
                <div>
                    <p className="font-semibold">{name}</p>
                    <p className="text-sm text-gray-600">{address}</p>
                </div>
            </div>
        </button>
    );
}

const AdsRegistStep7 = ({ onNext, registerTag, setRegisterTag }) => {
    const sampleShop = {
        name: "일차 3.5 숙성고기",
        address: "서울 영등포구 국회대로53길 30 102호 드림시드아파트 상가",
    };

    const [selectedShop, setSelectedShop] = useState(true);
    const bizNo = "1234567890"; // 보기 전용

    const formattedBizNo = useMemo(() => {
        const onlyNum = (bizNo || "").replace(/\D/g, "").slice(0, 10);
        const p1 = onlyNum.slice(0, 3);
        const p2 = onlyNum.slice(3, 5);
        const p3 = onlyNum.slice(5, 10);
        return [p1, p2, p3].filter(Boolean).join("-");
    }, [bizNo]);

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
                {/* 단계 표시 */}
                <ShopIndicator currentStep={2} totalSteps={4} />

                {/* 타이틀 */}
                <h1 className="text-xl pt-8">귀하의 사업장 인증이 완료 되었습니다.</h1>
                <div>
                    <p className="pt-4 text-lg font-bold">등록된 가게를 확인해주세요</p>
                    <p className="pt-1 text-gray-500">
                        본인과 관계 없는 사업장을 등록하는 경우 이용이 제한될 수 있습니다.
                    </p>
                </div>

                {/* 가게 선택 카드 */}
                <ShopCard
                    selected={selectedShop}
                    onToggle={() => setSelectedShop((v) => !v)}
                    name={sampleShop.name}
                    address={sampleShop.address}
                />

                {/* 사업자등록번호 (보기 전용) */}
                <div className="mt-6">
                    <label className={labelCls}>사업자등록번호</label>
                    <div className="rounded-2xl border-2 border-[#7864F9] px-4 py-3">
                        <p className="tracking-widest text-black">{formattedBizNo}</p>
                    </div>
                </div>

                {/* 업종 입력 */}
                <div className="pb-4 pt-8">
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

export default AdsRegistStep7;
