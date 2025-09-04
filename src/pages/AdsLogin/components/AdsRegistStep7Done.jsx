import React from "react";
import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component
import { RiCheckboxBlankCircleFill } from "react-icons/ri";

const AdsRegistStep7Done = ({ onNext, goToMain }) => {

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                {/* 단계 표시 */}
                <StepIndicator currentStep={3} totalSteps={3} />
                {/* 타이틀 및 설명 */}


                <div className="pt-48 flex flex-col items-center justify-center text-center">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-10">
                        업로드 완료
                    </p>
                    <ul className="space-y-1.5">
                        <li className="flex items-start gap-2">
                            <RiCheckboxBlankCircleFill className="mt-2" size={7} />
                            <span>관리자가 매장 정보 일치 여부를 확인합니다.</span>
                        </li>

                        <li className="pl-4 flex items-start gap-2">
                            <RiCheckboxBlankCircleFill className="mt-2" size={7} />
                            <span>확인은 약 1~2일 정도 소요됩니다.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <RiCheckboxBlankCircleFill className="mt-2" size={7} />
                            <span>확인 완료 후 결과를 푸시알림 혹은 등록된</span>
                        </li>

                        <li className="pl-4 flex items-start gap-2">
                            전화번호, 카카오톡으로 보내드립니다.
                        </li>
                    </ul>

                    <p className="font-pretendard text-md leading-none tracking-tight pb-2.5">
                        
                    </p>
                    <p className="font-pretendard text-md leading-none tracking-tight pb-2.5">
                        
                    </p>
                </div>

            </div>
            <div className="pt-8">
                <button
                    onClick={goToMain}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white`}
                >
                    홈화면으로 이동
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep7Done;
