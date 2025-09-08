import React, { useEffect, useMemo, useState } from "react";
import StepIndicator from "./detailComponents/StepIndicator";
import axios from "axios";

const COUNTDOWN_SEC = 180; // 3분

const AdsRegistSelf2 = ({ onBack, onNext, onResend, initInfo, goToStep }) => {
    const [verifyNumber, setVerifyNumber] = useState("");
    const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SEC);
    const [resending, setResending] = useState(false);
    const { name, birth } = initInfo || {};

    // 타이머
    useEffect(() => {
        if (timeLeft <= 0) return;
        const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
        return () => clearInterval(t);
    }, [timeLeft]);

    const isExpired = timeLeft <= 0;
    const isValid = verifyNumber.length > 1 && !isExpired;

    const mmss = useMemo(() => {
        const m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
        const s = String(timeLeft % 60).padStart(2, "0");
        return `${m}:${s}`;
    }, [timeLeft]);

    const handleResend = async () => {
        if (resending) return;
        try {
            setResending(true);
            if (onResend) {
                await onResend(); // API 호출
            }
            setTimeLeft(COUNTDOWN_SEC); // 타이머 리셋
            setVerifyNumber("");
        } finally {
            setResending(false);
        }
    };

    // initInfo 없으면 이전 단계로
    if (!initInfo) {
        goToStep?.(3);
        return null;
    }

    const handleInfo = async () => {

        const infoData = {
            user_id: localStorage.getItem("user_id") || 96,
            name,
            birth,
        }

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/update/init/info`,
                infoData,
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            if (response.data.success) {
                onNext()
            } else {
                alert("인증에 실패했습니다. 다시 입력해 주세요.");
                goToStep?.(3);                 // 실패 → 3번으로
            }
        } catch (error) {
            console.error("요청 실패:", error);
            alert("저장 오류")
        }
    }

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                {/* 단계 표시 */}
                <StepIndicator currentStep={2} totalSteps={3} />
                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                        휴대폰 번호 본인 인증
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                        위즈마켓을 이용하기 위해서는 본인인증이 필요합니다.
                    </p>
                    <p className="text-lg pt-8 leading-snug">
                        발송된 인증번호를 입력해주세요.
                    </p>
                </div>

                {/* 인증번호 + 재전송 버튼 */}
                <label className="block pt-4 w-full">
                    <span className="text-[#7864F9] text-sm">인증번호</span>
                    <div className="pt-2 flex items-center gap-2">
                        <input
                            value={verifyNumber}
                            onChange={(e) =>
                                setVerifyNumber(e.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            inputMode="numeric"
                            maxLength={6}
                            className="flex-1 rounded-md border-2 border-[#7864F9] px-4 py-2 outline-none tracking-widest"
                            placeholder=""
                        />
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resending}
                            className={`shrink-0 h-full rounded-md border-2 text-sm px-4 py-2 transition ${resending
                                ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                : "bg-white text-[#7864F9] border-[#7864F9] hover:bg-[#7864F9] hover:text-white"
                                }`}
                        >
                            {resending ? "재전송 중" : "인증 재전송"}
                        </button>
                    </div>
                </label>


                {/* 안내 + 유효시간 */}
                <div className="flex items-center justify-between pt-4">
                    <p className="text-sm text-gray-500">
                        {isExpired
                            ? "인증번호 유효시간이 만료되었습니다."
                            : "인증번호가 발송되었습니다."}
                    </p>
                    <span
                        className={`text-sm ${isExpired ? "text-red-500" : "text-gray-500"
                            }`}
                    >
                        유효시간 {mmss}
                    </span>
                </div>
            </div>

            {/* 하단 버튼 */}
            <div className="pt-8">
                <button
                    onClick={handleInfo}
                    disabled={!isValid}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${isValid
                            ? "bg-[#7864F9] text-white"
                            : "bg-gray-200 text-white cursor-not-allowed"
                        }
          `}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistSelf2;
