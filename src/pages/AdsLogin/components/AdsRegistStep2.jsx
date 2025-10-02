import React, { useState, useEffect } from "react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import StepIndicator from "./detailComponents/StepIndicator";
import BottomSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import DetailPolicy from "./detailComponents/DetailPolicy";

const AdsRegistStep2 = ({ setIsNextEnabled, onNext, goToStep, targetSelf4 }) => {
    const terms = [
        { id: "tos", label: "(필수) 서비스 이용약관 동의", required: true, showDetail: true },
        { id: "privacy", label: "(필수) 개인정보 수집 및 이용 동의", required: true, showDetail: true },
        { id: "age", label: "(필수) 만 18세 이상입니다.", required: true, showDetail: false },
        { id: "marketing", label: "(선택) 마케팅 정보 수신 동의", required: false, showDetail: false },
    ];

    // 개별 동의 상태
    const [checks, setChecks] = useState(() =>
        Object.fromEntries(terms.map((t) => [t.id, false]))
    );

    // 전체 동의 상태(표시/토글 용)
    const [agreeAll, setAgreeAll] = useState(false);

    // 정책 보기 모달 상태
    const [policyOpen, setPolicyOpen] = useState(false);
    const [policyType, setPolicyType] = useState("tos"); // 'tos' | 'privacy'

    // 개별 토글
    const toggleOne = (id) => {
        setChecks((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    // 전체 동의 토글
    const handleAgreeAll = (e) => {
        const next = e.target.checked;
        setAgreeAll(next);
        setChecks(() => Object.fromEntries(terms.map((t) => [t.id, next])));
    };

    // 개별 상태 변화 시, 전체 동의/다음 버튼 활성화 동기화
    useEffect(() => {
        const all = terms.every((t) => checks[t.id]);
        const requiredOk = terms.filter((t) => t.required).every((t) => checks[t.id]);
        if (agreeAll !== all) setAgreeAll(all); // 표시 상태만 동기화
        setIsNextEnabled(requiredOk);
    }, [checks]); // eslint-disable-line react-hooks/exhaustive-deps

    const canProceed = terms.filter((t) => t.required).every((t) => checks[t.id]);

    return (
        <div className="flex flex-col h-dvh">
            <div className="flex-grow min-h-0 overflow-y-auto overscroll-contain px-6 pb-24">
                {/* 단계 표시 */}
                <StepIndicator currentStep={1} totalSteps={4} />

                {/* 타이틀 및 설명 */}
                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                        위즈마켓 회원가입하기
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight pb-16 text-gray-400">
                        회원가입을 위하여 아래 필수 약관에 동의해주세요.
                    </p>
                </div>

                {/* 전체 동의 */}
                <div className="flex items-center space-x-4 pb-12">
                    <input
                        type="checkbox"
                        id="agreeAll"
                        className="w-6 h-6 accent-[#7864F9]"
                        checked={agreeAll}
                        onChange={handleAgreeAll}
                    />
                    <label htmlFor="agreeAll" className="text-base text-gray-800">
                        전체 동의
                    </label>
                </div>

                {/* 약관 항목 리스트 */}
                <div className="flex flex-col space-y-8">
                    {terms.map((t) => {
                        const checked = checks[t.id];
                        return (
                            <div key={t.id} className="flex items-center justify-between w-full gap-3">
                                {/* 좌측: 아이콘 + 텍스트(행 전체 클릭 시 토글) */}
                                <button
                                    type="button"
                                    className="flex items-start space-x-3 flex-1 min-w-0 text-left"
                                    onClick={() => toggleOne(t.id)}
                                >
                                    {checked ? (
                                        <FaCheckCircle size={16} color="#7864F9" />
                                    ) : (
                                        <FaRegCircle size={16} color="#D1D5DB" />
                                    )}
                                    <p className={`text-sm leading-5 break-keep ${checked ? "text-gray-800" : "text-gray-400"}`}>
                                        {t.label}
                                    </p>
                                </button>

                                {/* 우측: 자세히 (필요한 항목만) */}
                                {t.showDetail && (
                                    <button
                                        className="text-xs text-[#7864F9] font-semibold hover:underline pl-4"
                                        onClick={() => {
                                            setPolicyType(t.id); // 'tos' 또는 'privacy'
                                            setPolicyOpen(true);
                                        }}
                                    >
                                        자세히
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="sticky bottom-0 left-0 right-0 bg-white/90 backdrop-blur border-t px-6 py-4">
                <button
                    onClick={() => goToStep(targetSelf4)}
                    disabled={!canProceed}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${canProceed ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"}
          `}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>

            <BottomSheet isOpen={policyOpen} onClose={() => setPolicyOpen(false)} height="h-[90%]">
                <div className="mt-2 h-full  px-4 pb-6">
                    <DetailPolicy type={policyType} />
                </div>
            </BottomSheet>
        </div>
    );
};

export default AdsRegistStep2;
