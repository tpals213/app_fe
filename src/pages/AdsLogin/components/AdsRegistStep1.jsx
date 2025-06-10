import React, { useState, useEffect } from "react";
import StepIndicator from "./detailComponents/StepIndicator";
import NonCheckIcon from "../../../assets/login/non_check_icon.png";
import CheckIcon from "../../../assets/login/check_icon.png";

const AdsRegistStep1 = ({ setIsNextEnabled, onNext }) => {
    const [agreeAll, setAgreeAll] = useState(false);

    const handleAgreeAll = (e) => {
        setAgreeAll(e.target.checked);
    };

    const terms = [
        "(필수) 서비스 이용약관 동의",
        "(필수) 개인정보 수집 및 이용 동의",
        "(필수) 만 14세 이상입니다.",
        "(필수) 마케팅 정보 수신 동의",
    ];

    useEffect(() => {
        setIsNextEnabled(agreeAll);
    }, [setIsNextEnabled, agreeAll]);

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                {/* 단계 표시 */}
                <div className="pb-12">
                    <StepIndicator currentStep={1} />
                </div>

                {/* 타이틀 및 설명 */}

                <div>
                    <p className="font-pretendard font-bold text-[24px] leading-[100%] tracking-[-0.15px] pb-6">
                        위즈마켓 회원가입하기
                    </p>
                    <p className="font-pretendard text-[16px] leading-[100%] tracking-[-0.15px] pb-16 text-gray-400">
                        회원가입을 위하여 아래 필수 약관에 동의해주세요.
                    </p>
                </div>

                {/* 전체 동의 */}
                <div className="flex items-center space-x-4 pb-12 pl-1">
                    <input
                        type="checkbox"
                        id="agreeAll"
                        className="w-6 h-6 accent-[#7864F9]"
                        checked={agreeAll}
                        onChange={handleAgreeAll}
                    />
                    <label htmlFor="agreeAll" className="text-[16px] text-gray-800">
                        전체 동의
                    </label>
                </div>

                {/* 약관 항목 리스트 */}
                <div className="flex flex-col space-y-8">
                    {terms.map((label, i) => (
                        <div
                            key={i}
                            className={`flex items-center ${i < 2 ? "justify-between w-full" : "space-x-4"
                                }`}
                        >
                            {/* 좌측: 아이콘 + 텍스트 */}
                            <div className="flex items-center space-x-4">
                                <img
                                    src={agreeAll ? CheckIcon : NonCheckIcon}
                                    alt="체크 아이콘"
                                    className="w-5 h-5"
                                />
                                <p
                                    className={`text-sm ${agreeAll ? "text-gray-800" : "text-gray-400"
                                        }`}
                                >
                                    {label}
                                </p>
                            </div>

                            {/* 우측: 자세히 버튼 (앞의 2개 항목만 표시) */}
                            {i < 2 && (
                                <button className="text-base text-[#7864F9] font-semibold hover:underline px-20">
                                    자세히
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <div className="pt-8">
                <button
                    onClick={onNext}
                    disabled={!agreeAll}
                    className={`w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
                    ${agreeAll ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"}
                    `}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep1;
