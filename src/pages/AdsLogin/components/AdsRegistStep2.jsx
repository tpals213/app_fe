import React, { useState, useEffect } from "react";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component
import BottomSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import DetailPolicy from "./detailComponents/DetailPolicy"; // Component to show detailed policy

const AdsRegistStep2 = ({ setIsNextEnabled, onNext, goToStep, targetSelf4 }) => {
    const [agreeAll, setAgreeAll] = useState(false);
    const [policyOpen, setPolicyOpen] = useState(false);
    const [policyType, setPolicyType] = useState("tos"); // 'tos' | 'privacy' | 확장 가능

    const handleAgreeAll = (e) => {
        setAgreeAll(e.target.checked);
    };

    const terms = [
        "(필수) 서비스 이용약관 동의",
        "(필수) 개인정보 수집 및 이용 동의",
        "(필수) 만 18세 이상입니다.",
        "(필수) 마케팅 정보 수신 동의",
    ];

    useEffect(() => {
        setIsNextEnabled(agreeAll);
    }, [setIsNextEnabled, agreeAll]);

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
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
                    {terms.map((label, i) => (
                        <div
                            key={i}
                            className="flex items-center justify-between w-full"
                        >
                            {/* 좌측: 아이콘 + 텍스트 */}
                            <div className="flex items-center space-x-4">
                                {agreeAll ? (
                                    <FaCheckCircle size={16} color="#7864F9" />
                                ) : (
                                    <FaRegCircle size={16} color="#D1D5DB" />
                                )}
                                <p
                                    className={`text-xs whitespace-nowrap ${agreeAll ? "text-gray-800" : "text-gray-400"
                                        }`}
                                >
                                    {label}
                                </p>
                            </div>

                            {/* 우측: 자세히 버튼 (앞의 2개 항목만 표시) */}
                            {i < 2 && (
                                <button
                                    className="text-xs text-[#7864F9] font-semibold hover:underline pl-4"
                                    onClick={() => {
                                        setPolicyType(i === 0 ? "tos" : "privacy");
                                        setPolicyOpen(true);
                                    }}
                                >
                                    자세히
                                </button>
                            )}
                        </div>
                    ))}
                </div>

            </div>

            <div className="pt-8">
                <button
                    onClick={() => goToStep(targetSelf4)}
                    disabled={!agreeAll}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
                    ${agreeAll ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"}
                    `}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>

            <BottomSheet
                isOpen={policyOpen}
                onClose={() => setPolicyOpen(false)}
                height="h-[80%]"
            >
                {/* 약관 내용 */}
                <div className="mt-2">
                    <DetailPolicy type={policyType} />
                </div>
            </BottomSheet>

        </div>
    );
};

export default AdsRegistStep2;
