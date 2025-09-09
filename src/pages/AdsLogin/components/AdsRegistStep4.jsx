import React from "react";
import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component
import { RiCheckboxBlankCircleFill } from "react-icons/ri";
import image from "../../../assets/image/login/upload.png"

const AdsRegistStep4 = ({ onNext, goToMain }) => {

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                {/* 단계 표시 */}
                <StepIndicator currentStep={4} totalSteps={4} />
                {/* 타이틀 및 설명 */}


                <div className="pt-16 flex flex-col items-center justify-center text-center">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight">
                        업로드 완료
                    </p>

                    {/* 일러스트 */}
                    <img
                        src={image}
                        alt="업로드 완료 일러스트"
                        className="mt-6 w-[65vw] h-auto object-contain select-none pointer-events-none"
                        draggable={false}
                    />

                    {/* 안내 문구 */}
                    <ul className="mt-8 space-y-1.5 text-left">
                        <li className="flex items-start gap-2">
                            <RiCheckboxBlankCircleFill className="mt-2 shrink-0" size={7} />
                            <span>관리자가 매장 정보 일치 여부를 확인합니다.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <RiCheckboxBlankCircleFill className="mt-2" size={7} />
                            <span>확인은 약 1~2일 정도 소요됩니다.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <RiCheckboxBlankCircleFill className="mt-2 shrink-0" size={7} />
                            <span>확인 완료 후 결과를 푸시알림 혹은 등록된 전화번호, 카카오톡으로 보내드립니다.</span>
                        </li>
                    </ul>
                </div>
            </div>
            <div className="pt-12">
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

export default AdsRegistStep4;
