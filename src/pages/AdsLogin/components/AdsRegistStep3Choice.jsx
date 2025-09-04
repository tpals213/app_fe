import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component


const AdsRegistStep3Choice = ({ onNext, goToStep, targetStep6 }) => {


    return (
        <div className="flex flex-col min-h-screen px-6">
            <div className="min-h-[49vh]">
                {/* 단계 표시 */}
                <StepIndicator currentStep={2} totalSteps={4} />
                {/* 타이틀 및 설명 */}

                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                        위즈마켓 회원가입하기
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                        위즈마켓을 이용하기 위해서는 본인인증 혹은 매장의 사업자 인증이 필요합니다. 
                    </p>

                </div>

            </div>

            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white `}
                >
                    휴대폰 번호 본인인증
                </button>
                <div>
                    <p className="text-center p-3">-혹은-</p>
                </div>
                <button
                    onClick={() => goToStep(targetStep6)}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white `}
                >
                    사업자등록증 인증
                </button>
            </div>

        </div>
    );
};

export default AdsRegistStep3Choice;
