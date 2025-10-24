import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import useTokenInfo from "../../../../hooks/useTokenInfo";
import FlipNumbers from "react-flip-numbers";
import useStrictBackBlock from "../../../../bridges/useStrictBackBlock";

const AutoMarketingRegenLoading = () => {
    const navigate = useNavigate();
    const { state } = useLocation();

    const {
        tokenInfo,
        fetchTokenInfo,
        deductToken,
    } = useTokenInfo();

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
        custom_menu,
        // register_tag,
        road_name,
        district_name,
        store_business_number,
        ad_text,
        ad_text_theme,
        ad_text_override,
    } = state || {};
    const storeBusinessNumber = store_business_number

    const [stepStates, setStepStates] = useState(["idle", "idle", "idle"]);

    useEffect(() => {
        const timers = [];

        const sendReGenerateRequest = async (timers, token) => {
            // 단계별로 순차적으로 상태 설정
            setStepStates(["loading", "idle", "idle"]);

            timers.push(
                setTimeout(
                    () => setStepStates(["done", "loading", "idle"]),
                    1200
                )
            );
            timers.push(
                setTimeout(
                    () => setStepStates(["done", "done", "loading"]),
                    2200
                )
            );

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
                ...(localStorage.getItem("registerTag") ? { register_tag: localStorage.getItem("registerTag") } : {}),
                custom_menu,
                road_name,
                district_name,
                // ad_text,
                ad_text: (ad_text_override ?? ad_text ?? ""),
                ad_text_theme: ad_text_theme ?? null,
                use_override: true,
                ad_text_override: (ad_text_override ?? ad_text ?? ""),
            };

            const start = Date.now();
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/app/regen`,
                    payload,
                    { headers: { "Content-Type": "application/json" } }
                );
                const end = Date.now();

                const elapsed = end - start;
                const MIN_DISPLAY_TIME = 3000;
                const remaining =
                    elapsed < MIN_DISPLAY_TIME ? MIN_DISPLAY_TIME - elapsed : 0;

                // token 차감
                if (response.status === 200) {
                    try {
                        await deductToken(token);
                    } catch (err) {
                        console.error("토큰 차감 실패: ", err)
                    }
                }

                // ✅ 스타일 분석 완료 문구는 API 응답 직전에 맞춤
                timers.push(
                    setTimeout(() => {
                        setStepStates(["done", "done", "done"]);
                    }, remaining)
                );

                // ✅ 결과 페이지 이동은 0.8초 정도 후
                timers.push(
                    setTimeout(() => {
                        navigate(`/auto/marketing/result`, {
                            state: response.data,
                        });
                    }, remaining + 800)
                );
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("이미지 생성에 실패하였습니다.");
                navigate(-1);
            }
        };

        const init = async () => {
            try {
                const token = await fetchTokenInfo();
                if (!Number.isFinite(token) || token <= 0) {
                    alert("이용 가능한 토큰이 없습니다. 결제 페이지로 이동합니다.");
                    return navigate("/myticket", { state: { storeBusinessNumber } });
                }

                await sendReGenerateRequest(timers, token);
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
    // }, [
    //     store_business_number,
    //     style,
    //     title,
    //     channel,
    //     age,
    //     prompt,
    //     main,
    //     temp,
    //     store_name,
    //     detail_category_name,
    //     road_name,
    //     navigate,
    //     ad_text,
    // ]);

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
                <svg
                    className="w-16 h-16"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0z" />
                </svg>
            </div>
            <p className="text-center font-bold text-lg pb-2">
                토큰 1개가 소모됩니다.
            </p>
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
            <p className="text-center font-semibold pb-4">
                조금만 기다려주세요...
            </p>
            <p className="text-center font-bold text-lg pb-2">
                내 가게에 딱! 맞는
            </p>
            <div className="text-center font-bold text-lg space-y-1">
                {renderStep(stepStates[0], "홍보메뉴")}
                {renderStep(stepStates[1], "맞춤광고")}
                {renderStep(stepStates[2], "스타일")}
            </div>
        </div>
    );
};

export default AutoMarketingRegenLoading;
