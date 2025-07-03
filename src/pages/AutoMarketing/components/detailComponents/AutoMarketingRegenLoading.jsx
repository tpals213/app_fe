import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const AutoMarketingRegenLoading = () => {
    const navigate = useNavigate();
    const { state } = useLocation();

    const {
        style,
        title,
        channel,
        age,
        prompt,
        main,
        temp,
        store_name,
        detail_category_name,
        road_name,
        store_business_number
    } = state || {};

    const [stepStates, setStepStates] = useState(["idle", "idle", "idle"]);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStepStates(["loading", "idle", "idle"]), 300),
            setTimeout(() => setStepStates(["done", "loading", "idle"]), 1500),
            setTimeout(() => setStepStates(["done", "done", "loading"]), 2500),
            setTimeout(() => setStepStates(["done", "done", "done"]), 3500),
        ];

        const sendReGenerateRequest = async () => {
            const payload = {
                store_business_number,
                style,
                title,
                channel,
                age,
                prompt,
                main,
                temp,
                store_name,
                detail_category_name,
                road_name,
            };

            const start = Date.now();
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/app/regen`,
                    payload,
                    { headers: { "Content-Type": "application/json" } }
                );

                const end = Date.now();
                const MIN_DELAY_AFTER_DONE = 1500;
                const elapsedSinceLastStep = end - (start + 3500);
                const delay = elapsedSinceLastStep < MIN_DELAY_AFTER_DONE
                    ? MIN_DELAY_AFTER_DONE - elapsedSinceLastStep
                    : 0;

                setTimeout(() => {
                    navigate(`/auto/marketing/result/${store_business_number}`, {
                        state: response.data,
                    });
                }, delay);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
                navigate(-1);
            }
        };

        sendReGenerateRequest();
        return () => timers.forEach(clearTimeout);
    }, [
        store_business_number,
        style,
        title,
        channel,
        age,
        prompt,
        main,
        temp,
        store_name,
        detail_category_name,
        road_name,
        navigate,
    ]);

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

export default AutoMarketingRegenLoading;
