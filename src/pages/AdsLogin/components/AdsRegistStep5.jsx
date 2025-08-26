import React from "react";
import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component

const AdsRegistStep5 = ({ onNext }) => {

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                {/* 단계 표시 */}
                <StepIndicator currentStep={3} totalSteps={3} />
                {/* 타이틀 및 설명 */}


                <div className="pt-48 flex flex-col items-center justify-center text-center">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                        회원가입 완료
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight pb-1 text-gray-400">
                        홍길동님 반갑습니다.
                    </p><p className="font-pretendard text-sm leading-none tracking-tight pb-16 text-gray-400">
                        위즈마켓에 오신 것을 환영합니다.
                    </p>

                </div>

            </div>
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white`}
                >
                    추가정보 입력
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep5;
