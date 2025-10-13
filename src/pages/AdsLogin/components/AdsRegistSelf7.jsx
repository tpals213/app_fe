import React, { useState, useRef, useEffect } from "react";
import StepIndicator from "./detailComponents/StepIndicator";
import CategorySelect from "../../../assets/components/CategorySelect";
import { useCategories } from "../../../hooks/useCategories";

const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistSelf7 = ({ onNext, canGoNext, seed}) => {

    const [storeName, setStoreName] = useState(seed.storeName);
    const [registerTag, setRegisterTag] = useState("")
    const [zonecode, setZonecode] = useState(seed.zonecode);
    const [roadName, setRoadName] = useState(seed.roadAddress);
    const [detailAddress, setDetailAddress] = useState(seed.detailAddress);
    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const detailRef = useRef(null);
    const postcodeRef = useRef(null);

    // 모달이 열리면 도로명 위젯 임베드
    useEffect(() => {
        if (!isPostcodeOpen || !postcodeRef.current) return;
        if (!(window && window.daum && window.daum.Postcode)) return;

        const pc = new window.daum.Postcode({
            oncomplete: (data) => {
                const fullRoadAddr = data.roadName || data.jibunAddress || "";
                setZonecode(data.zonecode || "");
                setRoadName(fullRoadAddr);
                setIsPostcodeOpen(false);
                setTimeout(() => detailRef.current && detailRef.current.focus(), 0);
            },
        });
        pc.embed(postcodeRef.current);
    }, [isPostcodeOpen]);

    const {
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories
    } = useCategories();

    const submit = () => {
        onNext?.({
            store_name: storeName,
            road_name: roadName,
        });
    };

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
                        wizMarket 매장DB에 일치하는 정보가 없습니다.
                    </p>
                    <p className="font-pretendard text-md pt-2 ">
                        다시 검색 혹은 신규로 등록해주세요.
                    </p>
                </div>
                {/* 가게 이름 */}
                <div className="py-4">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 rounded-md">
                        <legend className={legendCls}>가게 이름</legend>
                        <input
                            className="w-full text-black outline-none"
                            placeholder="예) 서울커피 대치점"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            autoComplete="name"
                        />
                    </fieldset>
                </div>

                {/* 주소 섹션 */}
                <div className="space-y-3">
                    {/* 도로명 주소 */}
                    <div
                        className="relative"
                        onClick={() => setIsPostcodeOpen(true)}  // 라벨/칸 어디 눌러도 검색 모달
                    >
                        <input
                            className="w-full border rounded-md p-2 text-sm bg-white cursor-pointer focus:outline-none focus:border-[#7864F9]"
                            placeholder="도로명 주소를 선택해 주세요."
                            value={roadName}
                            onChange={(e) => setRoadName(e.target.value)}
                            readOnly
                        />
                        <span className="absolute -top-2 left-3 text-xs text-gray-400 bg-white px-1">
                            주소
                        </span>
                    </div>

                    {/* 우편번호 + 버튼 한 줄 */}
                    <div className="flex gap-2">
                        <input
                            className="flex-1 border p-2 rounded-md text-sm bg-white"
                            placeholder="우편번호를 입력해 주세요."
                            value={zonecode}
                            onChange={(e) => setZonecode(e.target.value)}
                            readOnly
                            onClick={() => setIsPostcodeOpen(true)}
                        />
                        <button
                            type="button"
                            onClick={() => setIsPostcodeOpen(true)}
                            className="w-28 rounded-md bg-blue-500 text-white text-sm font-semibold"
                        >
                            주소 검색
                        </button>
                    </div>

                    {/* 세부 주소 */}
                    <input
                        ref={detailRef}
                        className="border p-2 w-full rounded-md text-sm bg-white"
                        placeholder="세부 주소를 입력해 주세요."
                        value={detailAddress}
                        onChange={(e) => setDetailAddress(e.target.value)}
                        autoComplete="street-address"
                    />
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
            <div className="pt-4">
                <button
                    onClick={submit}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition ${canGoNext ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"
                        }`}
                >
                    다음
                </button>
            </div>
        </div>
    );
};

export default AdsRegistSelf7;
