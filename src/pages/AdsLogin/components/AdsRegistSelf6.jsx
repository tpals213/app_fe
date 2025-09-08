import React, { useEffect, useState } from "react";
import StepIndicator from "./detailComponents/StepIndicator";
// import ShopCard from "./detailComponents/ShopCard";
import CategorySelect from "../../../assets/components/CategorySelect";
import { useCategories } from "../../../hooks/useCategories";

const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistSelf6 = ({
    onNext,
    canGoNext,
    shop
}) => {
    const [registerTag, setRegisterTag] = useState("")
    // ✅ 훅의 상태/세터 전부 사용 (훅 내부에서 이 값들로 API 체인 동작)
    const {
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories,
    } = useCategories();

    // ✅ shop에서 초기값 주입 (ID/코드 기준으로 맞춰주세요)
    useEffect(() => {
        const toStr = (v) => (v == null ? '0' : String(v));

        // ✅ 반드시 ID(코드)로 세팅, 문자열로 통일
        setMainCategory(toStr(shop?.BIZ_MAIN_CATEGORY_ID));
        setSubCategory(toStr(shop?.BIZ_SUB_CATEGORY_ID));
        // setDetailCategory(shop.BIZ_DETAIL_CATEGORY_REP_NAME || 0);
    }, [shop, setMainCategory, setSubCategory, setDetailCategory]);

    // 입력한 정보를 DB에 업데이트
    // 업데이트 성공시 step4로 이동


    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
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

                {/* 가게 선택 카드 */}

                <div className="w-full text-left rounded-2xl border px-4 py-4 mt-6 bg-[#F3EEFF] border-[#B6A7FF]">
                    <p className="font-semibold">{shop.STORE_NAME}</p>
                    <p className="text-sm text-gray-600">{shop.ROAD_NAME}</p>
                </div>
                <div className="py-4">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 rounded-md">
                        <legend className={legendCls}>대표자 이름</legend>
                        <input
                            className="w-full text-black outline-none"
                            // value={bsName}
                            // onChange={(e) => setBsName(e.target.value)}
                            autoComplete="name"
                            placeholder="실명으로 작성해주세요."
                        />
                    </fieldset>
                </div>
                <div className="pb-6">
                    <fieldset className="flex-1 border border-[#7864F9] px-2 pt-2 pb-4 rounded-md">
                        <legend className={legendCls}>사업자등록번호</legend>
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={10} // 국내 사업자번호 10자리
                            // value={bsNum}
                            // onChange={(e) => setBsNum(e.target.value.replace(/[^0-9]/g, ""))}
                            autoComplete="off"
                            placeholder="123-45-67890"
                        />
                    </fieldset>
                </div>

                <div className="pb-4">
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
                <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full rounded-md">
                    <legend className="text-xs text-[#7864F9] px-1">
                        세부업종/주요 판매상품
                    </legend>
                    <input
                        className="w-full text-black outline-none"
                        placeholder="예) 숙성 고기"
                        value={registerTag}
                        onChange={(e) => setRegisterTag(e.target.value)}
                    />
                </fieldset>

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

export default AdsRegistSelf6;
