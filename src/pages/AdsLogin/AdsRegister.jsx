import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import Step0 from "./components/AdsRegistStep0";
import Step1 from "./components/AdsRegistStep1";
import Step2 from "./components/AdsRegistStep2";
import Step3 from "./components/AdsRegistStep3";
import Step4 from "./components/AdsRegistStep4";
import Step5 from "./components/AdsRegistStep5";
import Step6 from "./components/AdsRegistStep6";
import Step7 from "./components/AdsRegistStep7";
import Step8 from "./components/AdsRegistStep8";
import Step9 from "./components/AdsRegistStep9";

const API = process.env.REACT_APP_FASTAPI_ADS_URL;

// ✅ Step7이 아직 없다면 승인 후 임시로 6단계에 붙잡아두기
// Step7 추가 시 7로 변경
const APPROVED_STEP_INDEX = 7; // TODO: Step7 추가되면 7로 바꾸세요.

const AdsRegister = () => {
    const navigate = useNavigate();
    const [stepIndex, setStepIndex] = useState(0);
    const [registerTag, setRegisterTag] = useState("");
    const [booting, setBooting] = useState(true);

    const [deviceToken, setDeviceToken] = useState("");
    const [installationId, setInstallationId] = useState("");

    const [, setIsNextEnabled] = useState(false);

    // === 공통 분기 함수 ===
    const routeByStatus = useCallback((resume) => {
        const { status, last_step, store_business_number } = resume || {};

        if (status === "ACTIVE") {
            navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
            return;
        }
        if (status === "APPROVED") {
            setStepIndex(APPROVED_STEP_INDEX);
            return;
        }
        if (status === "PENDING_APPROVAL") {
            setStepIndex(6);
            return;
        }
        if (status === "IN_PROGRESS") {
            setStepIndex(Math.min(last_step ?? 0, 7));
            return;
        }
        setStepIndex(0);
    }, [navigate]);

    const resumeAndRoute = useCallback(async () => {
        const { data } = await axios.get(`${API}/ads/auth/resume`);
        routeByStatus(data);
    }, [routeByStatus]);

    // === 앱 시작 부트스트랩 (자동로그인 토큰 적용 + /resume) ===
    useEffect(() => {
        const bootstrap = async () => {
            try {
                const jwtFromNative = window.Android?.getToken?.();
                const jwtFromWeb = localStorage.getItem("access_token");
                const jwt = jwtFromNative || jwtFromWeb;

                if (jwt) {
                    axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
                }
                await resumeAndRoute();
            } catch (e) {
                setStepIndex(0);
            } finally {
                setBooting(false);
            }
        };
        bootstrap();
    }, [resumeAndRoute]);


    // === 네이티브 콜백 수신 (FCM/설치ID + SNS 로그인 완료) ===
    useEffect(() => {
        // FCM/설치ID
        window.receiveFcmToken = (token, installId) => {
            setDeviceToken(token);
            setInstallationId(installId);
        };
        window.Android?.requestFcmToken?.();

        // 카카오 로그인 완료
        window.kakaoLoginComplete = async (kakaoAccessToken) => {
            try {
                const { data } = await axios.post(
                    `${API}/ads/login/kakao`,
                    {
                        kakao_access_token: kakaoAccessToken,
                        device_token: deviceToken,
                        installation_id: installationId,
                    },
                    { headers: { "Content-Type": "application/json" } }
                );
                // 네이티브 저장 (가능하면)
                window.Android?.saveToken?.(data.access_token, data.refresh_token);
                axios.defaults.headers.common["Authorization"] = `Bearer ${data.access_token}`;
                await resumeAndRoute();
            } catch (err) {
                console.error("카카오 로그인 처리 실패:", err);
                alert("카카오 로그인에 실패했습니다. 다시 시도해 주세요.");
            }
        };

        // 구글 로그인 완료
        window.googleLoginComplete = async (googleIdToken) => {
            try {
                const { data } = await axios.post(
                    `${API}/ads/login/google`,
                    {
                        google_access_token: googleIdToken,
                        device_token: deviceToken,
                        installation_id: installationId,
                    },
                    { headers: { "Content-Type": "application/json" } }
                );
                window.Android?.saveToken?.(data.access_token, data.refresh_token);
                axios.defaults.headers.common["Authorization"] = `Bearer ${data.access_token}`;
                await resumeAndRoute();
            } catch (err) {
                console.error("구글 로그인 처리 실패:", err);
                alert("구글 로그인에 실패했습니다. 다시 시도해 주세요.");
            }
        };

        return () => {
            delete window.receiveFcmToken;
            delete window.kakaoLoginComplete;
            delete window.googleLoginComplete;
        };
    }, [deviceToken, installationId, resumeAndRoute]);// 토큰 준비 후 콜백 재바인딩

    // === (선택) 메인 저장 함수 (기존 코드 유지 가능) ===
    const goToMain = async () => {
        console.log(1)
    };

    // === 다음 스텝 기본 이동(로컬) ===
    const goNext = () => {
        if (stepIndex < steps.length - 1) setStepIndex((prev) => prev + 1);
    };

    const steps = [
        { Component: Step0 },
        { Component: Step1, },
        { Component: Step2, props: { setIsNextEnabled } },
        { Component: Step3 },
        { Component: Step4 },
        { Component: Step5 },
        { Component: Step6 },
        { Component: Step7, props: { registerTag, setRegisterTag } }, // Step7이 준비되면 활성화
        { Component: Step8 },
        { Component: Step9, props: { goToMain } },
    ];

    const CurrentStep = steps[stepIndex].Component;
    const { props = {} } = steps[stepIndex];



    if (booting) {
        return <div className="h-screen flex items-center justify-center">로딩…</div>;
    }

    let storeBusinessNumberLocal = ""; // 뒤로가기 시 사용 (기존 코드 유지용)

    return (
        <div className="flex flex-col h-screen">
            {/* 상단 고정 아이콘 */}
            <div>
                {stepIndex > 0 && (
                    <button
                        className="shrink-0 px-7 pt-6 pb-4"
                        onClick={() => {
                            if (stepIndex === 0) {
                                navigate("/ads/login/", { state: { storeBusinessNumber: storeBusinessNumberLocal } });
                            } else {
                                setStepIndex((prev) => prev - 1);
                            }
                        }}
                    >
                        <FiArrowLeft className="w-6 h-6 text-gray-600" style={{ transform: "translateY(-5px)" }} />
                    </button>
                )}
            </div>

            {/* 가운데: 슬라이드 전환 영역 */}
            <div className="flex-grow relative overflow-hidden px-6">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={stepIndex}
                        initial={{ x: 100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -100, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="w-full h-full"
                    >
                        <CurrentStep {...props} onNext={goNext} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AdsRegister;
