import React, { useState, useEffect } from "react";
import StepIndicator from "./detailComponents/StepIndicator";

const AdsRegistStep3 = ({ setIsNextEnabled, onNext }) => {
    const [code, setCode] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [remainingTime, setRemainingTime] = useState(180); // 3분 = 180초

    const isValidLength = code.length === 6;
    const isCorrectCode = code === "123456";

    useEffect(() => {
        if (setIsNextEnabled) setIsNextEnabled(isValidLength);
    }, [setIsNextEnabled, isValidLength, code]);

    // 타이머 감소
    useEffect(() => {
        const timer = setInterval(() => {
            setRemainingTime((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds) => {
        const m = String(Math.floor(seconds / 60)).padStart(1, "0");
        const s = String(seconds % 60).padStart(2, "0");
        return `${m}:${s}`;
    };

    const handleNext = () => {
        if (isCorrectCode) {
            setErrorMessage("");
            onNext();
        } else {
            setErrorMessage("인증번호가 올바르지 않습니다.");
        }
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <div className="pb-12">
                    <StepIndicator currentStep={2} />
                </div>

                <p className="font-pretendard text-[20px] leading-[100%] tracking-[-0.15px] pb-6">
                    발송된 인증번호를 입력해주세요.
                </p>

                <div className="flex items-end gap-2 w-full">
                    <div className="relative w-full">
                        <label className="absolute -top-2 left-3 px-1 text-sm bg-white text-[#7864F9] font-medium rounded-md">
                            인증번호
                        </label>
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                            placeholder="인증번호 입력"
                            className="w-full border border-[#7864F9] rounded-lg px-4 py-4 text-base focus:outline-none focus:ring-2 focus:ring-[#7864F9]"
                        />
                    </div>

                    <button
                        className="whitespace-nowrap bg-[#7864F9] text-white font-semibold px-4 py-4 rounded-lg text-base"
                    >
                        인증 재선송
                    </button>
                </div>

                {/* 안내 메시지 + 타이머 */}
                <div className="pt-2 px-1 flex justify-between items-center">
                    <span>인증번호가 발송되었습니다.</span>
                    <span className="text-red-500 font-medium">
                        유효시간 {formatTime(remainingTime)}
                    </span>
                </div>

                {/* 에러 메시지 */}
                {errorMessage && (
                    <p className="text-sm text-red-500 pt-1 px-1">{errorMessage}</p>
                )}

                <div className="pt-8 items-center justify-center flex flex-col text-gray-400">
                    <p>* 인증번호가 오지 않을 경우</p>
                    <p>수신차단 메시지 또는 스팸함을 확인해 주세요.</p>
                </div>
            </div>

            <div className="pt-8">
                <button
                    onClick={handleNext}
                    disabled={!isValidLength}
                    className={`w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${isValidLength ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"}`}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep3;
