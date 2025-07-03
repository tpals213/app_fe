import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const AutoMarketingPromptLoading = () => {
    const location = useLocation();
    const data = location.state.data;
    const prompt = location.state.prompt;
    const designId = location.state.design_id
    const { store_business_number } = useParams();
    const navigate = useNavigate();
    console.log(prompt)
    const [stepStates, setStepStates] = useState(["idle", "idle", "idle"]);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStepStates(["loading", "idle", "idle"]), 300),
            setTimeout(() => setStepStates(["done", "loading", "idle"]), 1500),
            setTimeout(() => setStepStates(["done", "done", "loading"]), 2500),
            setTimeout(() => setStepStates(["done", "done", "done"]), 3500),
        ];

        const sendGenerateRequest = async () => {
            const start = Date.now();
            const mainData = {
                ...data,   
                prompt : prompt,
                designId : designId
            }
            console.log(mainData)

            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/prompt/app`,
                    mainData,
                    {
                        headers: { "Content-Type": "application/json" },
                    }
                );

                const end = Date.now();
                const MIN_DELAY_AFTER_DONE = 1500;
                const elapsedSinceLastStep = end - (start + 3500);
                const delay = elapsedSinceLastStep < MIN_DELAY_AFTER_DONE
                    ? MIN_DELAY_AFTER_DONE - elapsedSinceLastStep
                    : 0;

                setTimeout(() => {
                    const storeNum = response.data.store_business_number;
                    navigate(`/auto/marketing/result/${storeNum}`, {
                        state: response.data,
                    });
                }, delay);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
                navigate(-1);
            }
        };

        sendGenerateRequest();
        return () => timers.forEach(clearTimeout);
    }, [data, navigate, store_business_number]);

    const renderStep = (status, label) => {
        if (status === "loading") {
            return (
                <div className="flex items-center space-x-2 text-gray-400 text-sm">
                    <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
                    <span>{label}를 분석중이에요</span>
                </div>
            );
        } else if (status === "done") {
            return (
                <div className="flex items-center space-x-2 text-purple-600 text-sm font-semibold">
                    <div className="w-4 h-4 rounded-full bg-purple-500" />
                    <span>{label} 분석 완료했어요!</span>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="fixed inset-0 bg-white z-50 flex flex-col justify-center items-center">
            <div className="text-5xl text-purple-500 pb-8 animate-bounce">
                <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0z" />
                </svg>
            </div>
            <p className="text-center font-bold text-lg pb-2">토큰 1개가 소모됩니다.</p>
            <p className="text-center text-sm text-gray-500 pb-4">(잔여토큰 14/50)</p>
            <p className="text-center font-semibold pb-4">조금만 기다려주세요...</p>
            <p className="text-center font-bold text-lg pb-2">내 가게에 딱! 맞는</p>

            <div className="text-center font-bold text-lg space-y-1">
                {renderStep(stepStates[0], "홍보메뉴")}
                {renderStep(stepStates[1], "맞춤광고")}
                {renderStep(stepStates[2], "스타일")}
            </div>
        </div>
    );
};

export default AutoMarketingPromptLoading;
