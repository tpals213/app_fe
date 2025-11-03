// AdsRegistSelf6.jsx
import React, { useState } from "react";
import axios from 'axios';
import StepIndicator from "./detailComponents/StepIndicator";
// import CategorySelect from "../../../assets/components/CategorySelect";
// import { useCategories } from "../../../hooks/useCategories";

const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistSelf6 = ({
    shop,
    registerTag,
    setRegisterTag,
    goToStep,
    targetStep8,
    targetSelf4,
    setStoreBusinessNumber,
}) => {

    const [bsName, setBsName] = useState("");
    const [bsNum, setBsNum] = useState("");
    const [loading, setLoading] = useState(false);

    // const {
    //     mainCategory, setMainCategory, mainCategories,
    //     subCategory, setSubCategory, subCategories,
    //     detailCategory, setDetailCategory, detailCategories,
    // } = useCategories();

    const enabled = !bsName || !bsNum || !registerTag

    // 초기값 주입
    // useEffect(() => {
    //     const toStr = (v) => (v == null ? "0" : String(v));
    //     setMainCategory(toStr(shop?.BIZ_MAIN_CATEGORY_ID));
    //     setSubCategory(toStr(shop?.BIZ_SUB_CATEGORY_ID));
    //     setDetailCategory(shop?.BIZ_DETAIL_CATEGORY_REP_NAME || "0");
    // }, [shop, setMainCategory, setSubCategory, setDetailCategory]);

    const onSubmit = async () => {
        // ✅ 입력 검증은 loading 세팅 전에
        if (!bsName || !bsNum || !registerTag) {
            window.alert("반드시 모든 항목을 입력해주세요.");
            return;
        }
        if (loading) return;
        setLoading(true);

        const DUP_MSG =
            "이미 등록된 매장입니다.\n매장명과 주소가 맞는지 확인해주세요.\n매장은 한 개의 아이디만 등록 가능합니다.\n재검색 해주세요";

        const isDuplicateError = (err, data) => {
            // 서버가 409 반환
            if (err?.response?.status === 409) return true;

            // 메시지 기반 탐지(1062 Duplicate)
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                data?.detail ||
                data?.message ||
                "";
            if (/1062|duplicate|중복/i.test(String(msg))) return true;

            // { available:false, reason:'duplicate' } 형태
            if (data?.available === false && /duplicate|중복/i.test(String(data?.reason || data?.message || ""))) {
                return true;
            }
            return false;
        };

        try {
            const payload = {
                user_id: Number(localStorage.getItem("user_id")),
                business_name: bsName,
                business_number: bsNum,
                register_tag: registerTag,
                store_business_number: shop?.STORE_BUSINESS_NUMBER,
                road_name: shop?.ROAD_NAME_ADDRESS || "",
                status: "store_ok",
            };

            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/store/register`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            // ✅ 성공
            if (res?.data === true || res?.data?.available === true) {
                setStoreBusinessNumber(shop?.STORE_BUSINESS_NUMBER);
                if (typeof targetStep8 === "number") goToStep(targetStep8);
                return;
            }

            // ❗ 실패(200이지만 중복 신호)
            if (res?.data?.available === false || isDuplicateError(null, res?.data)) {
                window.confirm(DUP_MSG);
                return;
            }

            // 그 외 일반 실패 → 기존 플로우
            if (typeof targetSelf4 === "number") goToStep(targetSelf4);

        } catch (err) {
            console.error("매장 정보 등록 오류:", err);

            // ❗ 서버 에러 중 중복
            if (isDuplicateError(err)) {
                window.confirm(DUP_MSG);
                goToStep(targetSelf4);
            } else {
                window.alert(`매장 정보 등록 중 오류:\n${err?.response?.data?.detail || err.message}`);
                if (typeof targetSelf4 === "number") goToStep(targetSelf4);
            }
        } finally {
            setLoading(false);
        }
    };




    return (
        <div className="flex flex-col h-dvh">
            <div className="flex-grow min-h-0 overflow-y-auto overscroll-contain px-6 pb-24">
                <StepIndicator currentStep={4} totalSteps={4} />

                {/* 상단 설명 */}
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

                {/* 선택 매장 카드 */}
                <div className="w-full text-left rounded-2xl border px-4 py-4 mt-6 bg-[#F3EEFF] border-[#B6A7FF]">
                    <p className="font-semibold">{shop?.STORE_NAME}</p>
                    <p className="text-sm text-gray-600">
                        {`${shop?.ROAD_NAME_ADDRESS || ""} ${shop?.FLOOR_INFO ? shop.FLOOR_INFO + "층" : ""}`}
                    </p>
                </div>

                {/* 대표자 이름 */}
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

                {/* 사업자등록번호(숫자 10자리) */}
                <div className="pb-4">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 rounded-md">
                        <legend className={legendCls}>사업자등록번호</legend>
                        <input
                            className="w-full text-black outline-none"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={10}
                            value={bsNum}
                            onChange={(e) => setBsNum(e.target.value.replace(/[^0-9]/g, ""))}
                            autoComplete="off"
                            placeholder="1234567890"
                        />
                    </fieldset>
                </div>

                {/* 업종 선택 */}
                {/* <div className="pb-4">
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
                </div> */}

                {/* 세부업종/태그 */}
                <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full rounded-md">
                    <legend className="text-xs text-[#7864F9] px-1">세부업종/주요 판매상품</legend>
                    <input
                        className="w-full text-black outline-none"
                        placeholder="예) 숙성 고기"
                        value={registerTag}
                        onChange={(e) => setRegisterTag(e.target.value)}
                    />
                </fieldset>
            </div>

            {/* 하단 버튼 */}
            <div className="sticky bottom-0 left-0 right-0 bg-white/90 backdrop-blur px-6 py-4 border-t">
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

export default AdsRegistSelf6;
