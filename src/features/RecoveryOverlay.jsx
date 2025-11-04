// src/features/RecoveryOverlay.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { postToApp } from "../bridges/appBridge";

// 카운트다운 기본값 (초)
const DEFAULT_CD = 3;

export default function RecoveryOverlay() {
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState("recover"); // 'recover' | 'offline' | 'error'
    const [countdown, setCountdown] = useState(DEFAULT_CD);
    const timerRef = useRef(null);

    const navigate = useNavigate();
    const location = useLocation();

    // 오버레이 열기(모드 선택)
    const show = (m = "recover", cd = DEFAULT_CD) => {
        clearTimer();
        setMode(m);
        setCountdown(cd);
        setOpen(true);

        if (m === "recover") {
            timerRef.current = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        clearTimer();
                        // 자동 새로고침
                        try { window.location.reload(); } catch { }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
    };

    const clearTimer = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    };

    const hide = () => {
        clearTimer();
        setOpen(false);
    };

    const handleReloadNow = () => {
        clearTimer();
        try { window.location.reload(); } catch { }
    };

    const handleGoHome = () => {
        clearTimer();
        // 메인으로 강제 이동
        navigate("/ads/main", { replace: true, state: { from: location.pathname } });
        // 이동 직후 잠깐 오버레이 유지 후 닫기
        setTimeout(() => setOpen(false), 400);
    };

    const handleRetryOnline = () => {
        // 오프라인일 때는 새로고침 대신 온라인 체크
        if (navigator.onLine) {
            // 다시 복구 플로우
            show("recover", 2);
        } else {
            // 그대로 유지
        }
    };

    // 라이프사이클 유틸에서 쏘는 소프트 복구 이벤트 구독
    useEffect(() => {
        const onSoftRecover = (e) => {
            const reason = e?.detail?.reason || "unknown";
            if (reason === "offline") {
                show("offline", 0);
            } else {
                // 일반 복귀: 카운트다운 후 자동 새로고침
                show("recover", DEFAULT_CD);
            }
        };

        window.addEventListener("APP_SOFT_RECOVER", onSoftRecover);
        return () => window.removeEventListener("APP_SOFT_RECOVER", onSoftRecover);
    }, []);

    // 온라인/오프라인 이벤트에 반응 (오프라인 진입 시 안내)
    useEffect(() => {
        const onOffline = () => show("offline", 0);
        const onOnline = () => {
            if (open && mode === "offline") {
                // 온라인이 되면 2초 카운트다운으로 전환
                show("recover", 2);
            }
        };
        window.addEventListener("offline", onOffline);
        window.addEventListener("online", onOnline);
        return () => {
            window.removeEventListener("offline", onOffline);
            window.removeEventListener("online", onOnline);
        };
    }, [open, mode]);

    if (!open) return null;

    const hasBridge =
        typeof window !== "undefined" && !!window.ReactNativeWebView;

    const handleExitApp = () => {
        if (!hasBridge) {
            alert("앱 환경에서만 종료할 수 있어요.");
            return;
        }
        // 필요시 confirm 추가 가능
        // if (!window.confirm("앱을 종료하시겠습니까?")) return;
        try {
            postToApp({ type: "EXIT_APP" });
        } catch (e) {
            console.log("EXIT_APP bridge failed", e);
        }
    };

    // 간단한 스타일 (Tailwind 사용 중이므로 유틸 클래스 위주)
    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="mx-4 w-full max-w-sm rounded-2xl bg-white shadow-xl">
                <div className="px-5 pt-5">
                    {mode === "recover" && (
                        <>
                            <h3 className="text-lg font-semibold">앱 복구 중입니다</h3>
                            <p className="mt-2 text-sm text-gray-600">
                                잠시만 기다려 주세요. {countdown}초 후 자동으로 새로고침합니다.
                            </p>
                        </>
                    )}
                    {mode === "offline" && (
                        <>
                            <h3 className="text-lg font-semibold">네트워크 연결이 필요합니다</h3>
                            <p className="mt-2 text-sm text-gray-600">
                                인터넷 연결을 확인한 뒤 다시 시도해 주세요.
                            </p>
                        </>
                    )}
                    {mode === "error" && (
                        <>
                            <h3 className="text-lg font-semibold">일시적인 오류가 발생했습니다</h3>
                            <p className="mt-2 text-sm text-gray-600">
                                다시 시도하거나 메인으로 이동해 주세요.
                            </p>
                        </>
                    )}
                </div>

                <div className="mt-5 space-y-2 px-5 pb-5">
                    {mode === "recover" && (
                        <>
                            <button
                                onClick={handleReloadNow}
                                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-white hover:bg-blue-700 active:bg-blue-800"
                            >
                                지금 새로고침
                            </button>
                            <button
                                onClick={handleGoHome}
                                className="w-full rounded-xl bg-gray-100 px-4 py-3 text-gray-800 hover:bg-gray-200 active:bg-gray-300"
                            >
                                메인으로 이동
                            </button>
                            {hasBridge && (
                                <button
                                    onClick={handleExitApp}
                                    className="w-full rounded-xl bg-red-50 px-4 py-3 text-red-600 hover:bg-red-100 active:bg-red-200"
                                >
                                    앱 종료
                                </button>
                            )}
                        </>
                    )}

                    {mode === "offline" && (
                        <>
                            <button
                                onClick={handleRetryOnline}
                                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-white hover:bg-blue-700 active:bg-blue-800"
                            >
                                연결 확인 후 다시 시도
                            </button>
                            <button
                                onClick={handleGoHome}
                                className="w-full rounded-xl bg-gray-100 px-4 py-3 text-gray-800 hover:bg-gray-200 active:bg-gray-300"
                            >
                                메인으로 이동
                            </button>
                        </>
                    )}

                    {mode === "error" && (
                        <>
                            <button
                                onClick={handleReloadNow}
                                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-white hover:bg-blue-700 active:bg-blue-800"
                            >
                                다시 시도
                            </button>
                            <button
                                onClick={handleGoHome}
                                className="w-full rounded-xl bg-gray-100 px-4 py-3 text-gray-800 hover:bg-gray-200 active:bg-gray-300"
                            >
                                메인으로 이동
                            </button>
                            <button
                                onClick={hide}
                                className="w-full rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-50"
                            >
                                닫기
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
