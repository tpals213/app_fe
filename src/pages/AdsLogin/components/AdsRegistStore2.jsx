import React, { useEffect, useRef, useState } from "react";
// import axios from "axios";
import ShopIndicator from "./detailComponents/ShopIndicator";

const legendCls = "text-xs text-[#7864F9] px-1";

export default function AdsRegistSelf4({
    onNext,
    ocrResult,
    inputRef,
    file,
    previewUrl,
    error,
    uploading,
    verified,
    progress,
    verificationStatus,
    onFileInputChange,
    onDrop,
    onDragOver,
    onClearFile,
    onUpload,
    openPicker,
}) {
    const [storeName, setStoreName] = useState("");
    const [zonecode, setZonecode] = useState("");       // 우편번호
    const [roadAddress, setRoadAddress] = useState(""); // 도로명 주소
    const [detailAddress, setDetailAddress] = useState("");
    // const [loading, setLoading] = useState(false);

    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const postcodeRef = useRef(null);
    const detailRef = useRef(null);

    // 모달이 열리면 도로명 위젯 임베드
    useEffect(() => {
        if (!isPostcodeOpen || !postcodeRef.current) return;
        if (!(window && window.daum && window.daum.Postcode)) return;

        const pc = new window.daum.Postcode({
            oncomplete: (data) => {
                const fullRoadAddr = data.roadAddress || data.jibunAddress || "";
                setZonecode(data.zonecode || "");
                setRoadAddress(fullRoadAddr);
                setIsPostcodeOpen(false);
                setTimeout(() => detailRef.current && detailRef.current.focus(), 0);
            },
        });
        pc.embed(postcodeRef.current);
    }, [isPostcodeOpen]);

    // 유효성
    // const isValid =
    //     storeName.trim().length > 0 &&
    //     zonecode.trim().length > 0 &&
    //     roadAddress.trim().length > 0;

    // // “검색/다음” 클릭
    // const submit = async () => {
    //     if (!isValid) {
    //         alert("가게 이름과 주소를 입력해 주세요.");
    //         return;
    //     }
    //     setLoading(true);

    //     const road_name = `${roadAddress} ${detailAddress}`.trim();
    //     const payload = { store_name: storeName.trim(), road_name };

    //     try {
    //         const res = await axios.post(
    //             `${process.env.REACT_APP_FASTAPI_BASE_URL}/loc/store/search`,
    //             payload,
    //             { headers: { "Content-Type": "application/json" } }
    //         );
    //         const result = res.data;

    //         // 분기 처리 : DB에 없으면 신규 매장 등록
    //         if (result === null) {
    //             // 도로명 -> 행정동 변환 API 
    //             // payload에 행정동 추가
    //             onNext(payload);
    //         } else {
    //             onNext()
    //         }
    //     } catch (err) {
    //         console.error("Search error:", err);
    //         alert(`매장 검색 중 오류:\n${err?.response?.data?.detail || err?.message}`);
    //     } finally {
    //         setLoading(false);
    //     }
    // };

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

                {/* 가게 이름 */}
                <div className="pb-4">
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
                    >
                        <input
                            className="w-full border rounded-md p-2 text-sm bg-white focus:outline-none focus:border-[#7864F9]"
                            placeholder="도로명 주소를 선택해 주세요."
                            value={roadAddress}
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
                            readOnly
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
                <div >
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
            </div>

            {/* 하단 버튼 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className="w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center bg-[#7864F9] text-white"
                >
                    검색
                </button>
                {/* <button
                    onClick={submit}
                    disabled={loading || !isValid}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${loading || !isValid ? "bg-gray-200 text-white cursor-not-allowed" : "bg-[#7864F9] text-white"}`}
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        "확인"
                    )}
                </button> */}
            </div>

            {/* 주소 검색 모달 */}
            {isPostcodeOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                    onClick={() => setIsPostcodeOpen(false)}  // ← 오버레이 클릭 시 닫기
                >
                    <div
                        className="bg-white w-[90vw] max-w-md h-[70vh] rounded-lg shadow-lg relative overflow-hidden"
                        onClick={(e) => e.stopPropagation()}     // ← 내부 클릭은 닫기 막기
                        role="dialog" aria-modal="true"
                    >
                        <button
                            onClick={() => setIsPostcodeOpen(false)}
                            className="absolute top-2 right-3 text-gray-500 hover:text-black"
                        >
                            닫기 ✕
                        </button>
                        <div ref={postcodeRef} className="w-full h-full p-2" />
                    </div>
                </div>
            )}
        </div>
    );
}
