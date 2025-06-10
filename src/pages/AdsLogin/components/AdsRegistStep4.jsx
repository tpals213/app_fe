import React from "react";
import StepIndicator from "./detailComponents/StepIndicator";
import appleLogo from "../../../assets/login/apple_icon.png";
import googleLogo from "../../../assets/login/google_icon.png";
import naverLogo from "../../../assets/login/naver_icon.png";

const AdsRegistStep4 = ({ onNext }) => {



    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <div className="pb-12">
                    <StepIndicator currentStep={3} />
                </div>
                <div className="pb-64">
                    <p className="font-pretendard text-[20px] leading-[100%] tracking-[-0.15px] pb-6">
                        로그인에 사용할 소셜계정을 선택해주세요.
                    </p>
                </div>
                <div className="space-y-4 pb-8">
                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                    >
                        {/* Apple 로고: 왼쪽에 고정 */}
                        <img
                            src={googleLogo}
                            alt="Apple Logo"
                            className="absolute left-4"
                        />
                        {/* 텍스트: 가운데 정렬 */}
                        <span className="mx-auto text-gray-400">구글 아이디로 회원가입</span>
                    </button>
                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                    >
                        {/* Apple 로고: 왼쪽에 고정 */}
                        <img
                            src={appleLogo}
                            alt="Apple Logo"
                            className="absolute left-4"
                        />
                        {/* 텍스트: 가운데 정렬 */}
                        <span className="mx-auto text-gray-400">애플 아이디로 회원가입</span>
                    </button>
                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                    >
                        {/* Apple 로고: 왼쪽에 고정 */}
                        <img
                            src={naverLogo}
                            alt="Apple Logo"
                            className="absolute left-4"
                        />
                        {/* 텍스트: 가운데 정렬 */}
                        <span className="mx-auto text-gray-400">네이버 아이디로 회원가입</span>
                    </button>
                </div>
            </div>

            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={"w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep4;
