import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import useTokenInfo from "../../../hooks/useTokenInfo";
import FlipNumbers from "react-flip-numbers";
import useStrictBackBlock from "../../../bridges/useStrictBackBlock";

const EventMarketingAILoading = () => {
    const location = useLocation();
    const manualData = location.state;
    // const aiRec = manualData.aiRec;
    const storeBusinessNumber = manualData.store_business_number
    const navigate = useNavigate();
    const [stepStates, setStepStates] = useState(["idle", "idle", "idle"]);
    const {
        tokenInfo,
        fetchTokenInfo,
        deductToken,
    } = useTokenInfo();

    const didRun = useRef(false);

    useEffect(() => {
        localStorage.setItem("customMenu", manualData.customMenu)

        if (didRun.current) return;
        didRun.current = true;

        let timers = [];

        const sendGenerateRequest = async (timers, token) => {
            setStepStates(["loading", "idle", "idle"]);

            timers.push(setTimeout(() => setStepStates(["done", "loading", "idle"]), 1200));
            timers.push(setTimeout(() => setStepStates(["done", "done", "loading"]), 2200));

            const start = Date.now();
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/app`,
                    manualData,
                    {
                        headers: { "Content-Type": "application/json" },
                    }
                );
                const end = Date.now();
                const elapsed = end - start;
                const minVisible = 3000; // 최소 전체 로딩 시간
                const remaining = elapsed < minVisible ? minVisible - elapsed : 0;

                if (response.status === 200) {
                    try {
                        await deductToken(token);
                    } catch (err) {
                        console.error("토큰 차감 실패: ", err)
                    }
                }

                timers.push(setTimeout(() => {
                    setStepStates(["done", "done", "done"]);
                }, remaining)); // ✅ 마지막 문구도 응답 직전 타이밍에 맞춰 띄움

                const data = [response.data]

                timers.push(setTimeout(() => {
                    navigate(`/manual/marketing/ai/result/`, {
                        state: data,
                    });
                }, remaining + 800)); // ✅ 마지막 문구 잠깐 보여주고 이동

            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("이미지 생성에 실패하였습니다.");
                navigate(-2);
            }
        };

        const init = async () => {
            try {
                const token = await fetchTokenInfo();
                if (!Number.isFinite(token) || token <= 0) {
                    alert("이용 가능한 토큰이 없습니다. 결제 페이지로 이동합니다.");
                    return navigate("/myticket", { state: { storeBusinessNumber } });
                }

                await sendGenerateRequest(timers, token);
            } catch (err) {
                console.error("토큰 검사 중 오류:", err);
                alert("토큰 정보를 불러오는 중 오류가 발생했습니다.");
                navigate("/myticket", { state: { storeBusinessNumber } });
            }
        };

        init();
        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);



    const renderStep = (status, label) => {
        if (status === "loading") {
            return (
                <div className="flex items-center space-x-2 text-gray-400 text-sm">
                    <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
                    <span>{label} 분석 중이에요</span>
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

    useStrictBackBlock(true);

    return (
        <div className="fixed inset-0 bg-white z-50 flex flex-col justify-center items-center">
            <div className="text-5xl text-purple-500 pb-8 animate-bounce">
                <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0z" />
                </svg>
            </div>
            <p className="text-center font-bold text-lg pb-2">토큰 1개가 소모됩니다.</p>
            <div className="text-center text-sm text-gray-500 pb-4">
                {Number.isFinite(tokenInfo.total) ? (
                    <>
                        잔여 토큰{" "}
                        <div className="pt-2">
                            <FlipNumbers
                                height={16}
                                width={12}
                                color="#6B21A8"
                                background="transparent"
                                numbers={tokenInfo.total.toString()}
                                play
                                duration={1.3}
                                perspective={80}
                            />
                        </div>
                    </>
                ) : (
                    `(잔여 토큰 로딩중...)`
                )}
            </div>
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

export default EventMarketingAILoading;
