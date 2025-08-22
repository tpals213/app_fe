import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import useTokenInfo from "../../../hooks/useTokenInfo";
import { loadKakaoSdk } from "../../../hooks/loadKakaoSdk";
import FlipNumbers from "react-flip-numbers";

const KatalkMarketingCameraLoading = () => {
    const location = useLocation();
    const data = location.state;
    const navigate = useNavigate();
    const storeBusinessNumber = data.data.store_business_number
    const style = data.style
    // const [isTokenLoading, setIsTokenLoading] = useState(style !== "배경 AI변경");
    const [stepStates, setStepStates] = useState(["idle", "idle", "idle"]);
    const {
        tokenInfo,
        fetchTokenInfo,
        deductToken,
    } = useTokenInfo();

    useEffect(() => {
        localStorage.setItem("customMenu", data.customMenu)

        const timers = [];
        const isBgAI = data.style === "배경 AI변경";

        const fetchData = async (timers, token) => {
            setStepStates(["loading", "idle", "idle"]);
            timers.push(setTimeout(() => setStepStates(["done", "loading", "idle"]), 1200));
            timers.push(setTimeout(() => setStepStates(["done", "done", "loading"]), 2200));

            const formData = new FormData();

            // 업로드 함수: URL을 반환
            const uploadToKakao = async (file) => {
                const Kakao = await loadKakaoSdk();
                const res = await Kakao.Share.uploadImage({ file: [file] });
                return res?.infos?.original?.url ?? null;
            };

            let uploadedImageUrl = null;

            if (isBgAI) {
                try {
                    uploadedImageUrl = await uploadToKakao(data.imageFile); // 업로드 완료 대기
                    formData.append("image_url", uploadedImageUrl);
                } catch (e) {
                    console.error("카카오 업로드 실패:", e);
                    alert(e.message || "업로드 중 오류가 발생했습니다.");
                    navigate(-1);
                    return;
                }
            }

            if (data.imageFile) {
                formData.append("image", data.imageFile);
            } else {
                alert("이미지 정보가 없습니다.");
                navigate(-1);
                return;
            }

            formData.append("channel", data.channel);
            formData.append("title", data.title);
            formData.append("age", data.age);
            formData.append("style", style);
            formData.append("customMenu", data.customMenu)
            formData.append("category", data.category);
            formData.append("customText", data.customText || "");
            formData.append("store_name", data.store_name);
            formData.append("store_business_number", storeBusinessNumber)
            formData.append("road_name", data.road_name);
            formData.append("district_name", data.district_name);
            formData.append("main", data.main);
            formData.append("temp", data.temp);

            try {
                const start = Date.now();
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/app/camera`,
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );
                const end = Date.now();

                const elapsed = end - start;
                const MIN_DISPLAY_TIME = 3000;
                const remaining = elapsed < MIN_DISPLAY_TIME ? MIN_DISPLAY_TIME - elapsed : 0;

                // token 차감
                if (style === "배경 AI변경" && response.status === 200) {
                    try {
                        await deductToken(token);
                    } catch (err) {
                        console.error("토큰 차감 실패: ", err)
                    }
                }

                // ✅ 스타일 완료 표시
                timers.push(setTimeout(() => {
                    setStepStates(["done", "done", "done"]);
                }, remaining));

                // ✅ 결과 페이지로 이동
                timers.push(setTimeout(() => {
                    navigate("/manual/marketing/camera/result", {
                        state: {
                            state: response.data,
                            data: data.data,
                            origin: data.imageFile,
                        },
                    });
                }, remaining + 800)); // 0.8초 보여주고 이동

            } catch (error) {
                console.error("요청 실패:", error);
                alert("이미지 생성에 실패하였습니다.");
                navigate(-2);
            }
        };

        const tokenRun = async () => {
            if (isBgAI) {
                try {
                    const token = await fetchTokenInfo();
                    if (!Number.isFinite(token) || token <= 0) {
                        alert("이용 가능한 토큰이 없습니다. 결제 페이지로 이동합니다.");
                        return navigate("/myticket", { state: { storeBusinessNumber } });
                    }

                    await fetchData(timers, token);
                } catch (e) {
                    console.error(e);
                    alert("토큰 정보를 불러오는 중 오류가 발생했습니다.");
                    navigate("/myticket", { state: { storeBusinessNumber } });
                }
            } else {
                fetchTokenInfo()

                await fetchData(timers, null);
            }
        };

        void tokenRun();
        return () => timers.forEach(clearTimeout);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps





    // ✅ JSX 밖에 renderStep 함수 선언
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

    // ✅ 정상적인 return JSX
    return (
        <div className="fixed inset-0 bg-white z-50 flex flex-col justify-center items-center">
            <div className="text-5xl text-purple-500 pb-8 animate-bounce">
                <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0z" />
                </svg>
            </div>
            {style === "배경 AI변경" ? (
                <p className="text-center font-bold text-lg pb-2">토큰 1개가 소모됩니다.</p>
            ) : (
                <p className="text-center font-bold text-lg pb-2">{style}에는 토큰이 소모되지 않습니다.</p>

            )}
            <div className="text-center text-sm text-gray-500 pb-4">
                {(style === "배경 AI변경") && (
                    <>
                        잔여 토큰
                        <div className="pt-2">
                            <FlipNumbers
                                height={16}
                                width={12}
                                color="#6B21A8"
                                background="transparent"
                                numbers={String(tokenInfo.total)}
                                play
                                duration={1.3}
                                perspective={80}
                            />
                        </div>
                    </>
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

export default KatalkMarketingCameraLoading;
