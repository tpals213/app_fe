// import React, { useRef, useState } from "react";
// import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component

const AdsRegistSelf0 = ({ onBack, onNext }) => {

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <form autoComplete="off" noValidate>
                <div className="min-h-[60vh]">

                    {/* 단계 표시 */}
                    {/* <StepIndicator currentStep={2} totalSteps={4} /> */}
                    <div className="pt-8">
                        <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                            본인 인증
                        </p>
                        <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                            위즈마켓을 이용하기 위해서는 본인인증이 필요합니다.
                        </p>
                        <p className="text-lg pt-8 leading-snug">
                            본인인증을 위해 아래 인증정보를 입력해 주세요.
                        </p>
                    </div>

                </div>

                {/* 하단 고정 버튼 */}
                <div className="pt-8">
                    <button
                        type="button"
                        onClick={onNext}
                        className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white`}
                    >
                        다음 <span className="text-lg">→</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdsRegistSelf0;
