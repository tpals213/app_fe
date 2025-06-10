import React from "react";
import StepIndicator from "./detailComponents/StepIndicator";
import { useNavigate } from "react-router-dom";
import Gif from "../../../assets/login/firework_icon.gif"

const AdsRegistStep5 = ({ onNext, storeBusinessNumber }) => {

    const navigate = useNavigate();

    const goHome = () => {
        navigate(`/ads/temp2/${storeBusinessNumber}`);
    }

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <div className="pb-8">
                    <StepIndicator currentStep={4} />
                </div>
                <div className="pb-24">
                    <img src={Gif} alt="축하" className="" />
                </div>
                <div className="flex flex-col items-center justify-center">
                    <p className="font-pretendard text-[20px] leading-[100%] tracking-[-0.15px] pb-6 font-extrabold">
                        회원가입 완료
                    </p>
                    <p className="text-gray-500">
                        홍길동님 반값습니다.
                    </p>
                    <p className="text-gray-500">
                        위즈마켓에 오신것을 환영합니다.
                    </p>
                </div>


            </div>

            <div className="pt-8 flex flex-row gap-4 relative">
                {/* 매장정보 입력 버튼 위 말풍선 */}
                <div className="text-center absolute -top-10 right-10 w-[220px] bg-[#E7DEFF] text-[#7864F9] text-sm font-medium px-4 py-3 rounded-lg">
                    광고 이미지 생성을 위해 <br />
                    나의 가게 정보를 입력해볼까요?
                    {/* 말풍선 꼬리 */}
                    <div className="absolute -bottom-2 right-6 w-0 h-0 border-t-[10px] border-t-[#E7DEFF] border-x-[10px] border-x-transparent"></div>
                </div>

                {/* 왼쪽: 홈으로 버튼 */}
                <button
                    onClick={goHome}
                    className="w-[30%] py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition border border-[#7864F9]"
                >
                    홈으로
                </button>

                {/* 오른쪽: 매장정보 입력 버튼 */}
                <button
                    onClick={onNext}
                    className="w-[60%] py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"
                >
                    매장정보 입력
                </button>
            </div>

        </div>
    );
};

export default AdsRegistStep5;
