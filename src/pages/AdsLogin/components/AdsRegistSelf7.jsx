import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
import StepIndicator from "./detailComponents/StepIndicator";
import CategorySelect from "../../../assets/components/CategorySelect";
import { useCategories } from "../../../hooks/useCategories";
import axios from 'axios';
// import { bs, ro } from "date-fns/locale";

const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistSelf7 = ({ setStoreBusinessNumber, seed, goToStep, targetStep8 }) => {
    // const navigate = useNavigate();
    const [storeName] = useState(seed.storeName);
    const [registerTag, setRegisterTag] = useState("")
    const [zonecode] = useState(seed.zonecode);
    const [roadName] = useState(seed.roadAddress);
    const [detailAddress] = useState(seed.detailAddress);
    const [loading, setLoading] = useState(false);
    const [bsName, setBsName] = useState("");
    const [bsNum, setBsNum] = useState("");

    const enabled = !bsName || !bsNum

    const {
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories
    } = useCategories();

    const onSubmit = async () => {
        if (loading) return;
        setLoading(true);

        try {
            if (enabled) {
                alert("반드시 모든 항목을 입력해주세요.");
                return;
            }

            const payload = {
                user_id: Number(localStorage.getItem("user_id")),
                store_name: storeName,
                road_name: roadName,
                business_name: bsName,
                business_number: bsNum, // 숫자만 10자리
                register_tag: registerTag,
                large_category_code: mainCategory !== "0" ? mainCategory : null,
                medium_category_code: subCategory !== "0" ? subCategory : null,
                small_category_code: detailCategory !== "0" ? detailCategory : null,
                status: "store_ok",
            };

            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/new/store/register`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            if (res?.data.success === true) {
                // 성공 → Step4로
                setStoreBusinessNumber(res.data.store_business_number)
                // sns 입력 창으로 이동
                goToStep(targetStep8);
                // navigate("/ads/register?step=7", { replace: true });
                // if (typeof targetStep8 === "number") goToStep(targetStep8);
            } else {
                // 실패 : 현재 페이지에
                alert("실패")
            }
        } catch (err) {
            console.error("매장 정보 등록 오류:", err);
            alert(`매장 정보 등록 중 오류:\n${err?.response?.data?.detail || err.message}`);

        } finally {
            setLoading(false);
        }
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
                    <fieldset className="border px-2 py-1 bg-gray-50 rounded-md">
                        <legend className="text-xs text-gray-400 px-1">가게 이름</legend>
                        <input
                            className="w-full outline-none text-gray-600 cursor-not-allowed"
                            placeholder="예) 서울커피 대치점"
                            value={storeName}
                            readOnly
                            tabIndex={-1}
                        />
                    </fieldset>
                </div>

                {/* 주소 섹션 */}
                <div className="space-y-3">
                    {/* 도로명 주소 */}
                    <div className="relative">
                        <input
                            className="w-full border rounded-md p-2 text-sm bg-gray-50 text-gray-600 cursor-not-allowed"
                            placeholder="도로명 주소를 선택해 주세요."
                            value={roadName}
                            readOnly
                            tabIndex={-1}
                        />
                        <span className="absolute -top-2 left-3 text-xs text-gray-400 bg-white px-1">
                            주소
                        </span>
                    </div>

                    {/* 우편번호 + 버튼 한 줄 */}
                    <div className="flex gap-2">
                        <input
                            className="flex-1 border p-2 rounded-md text-sm bg-gray-50 text-gray-600 cursor-not-allowed"
                            placeholder="우편번호를 입력해 주세요."
                            value={zonecode}
                            readOnly
                            tabIndex={-1}
                        />
                    </div>

                    {/* 세부 주소 */}
                    <input
                        className="border p-2 w-full rounded-md text-sm bg-gray-50 text-gray-600 cursor-not-allowed"
                        placeholder="세부 주소를 입력해 주세요."
                        value={detailAddress}
                        readOnly
                        tabIndex={-1}
                    />
                </div>

                <div className="py-4">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 rounded-md">
                        <legend className={legendCls}>대표자 이름</legend>
                        <input
                            className="w-full text-black outline-none"
                            value={bsName}
                            onChange={(e) => setBsName(e.target.value)}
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
                            className="w-full text-black outline-none"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={10} // 국내 사업자번호 10자리
                            value={bsNum}
                            onChange={(e) => setBsNum(e.target.value.replace(/[^0-9]/g, ""))}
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
                    onClick={onSubmit}
                    disabled={loading}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition ${loading || enabled ? "bg-gray-200 text-white cursor-not-allowed" : "bg-[#7864F9] text-white"
                        }`}
                >
                    {loading ? "처리 중…" : "다음"}
                </button>
            </div>
        </div>
    );
};

export default AdsRegistSelf7;
