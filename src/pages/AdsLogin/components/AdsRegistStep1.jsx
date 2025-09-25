import React, { useEffect, useState } from "react";
import Icon from "../../../assets/image/icon/wizMarket_icon.png";
import kakao from "../../../assets/image/login/kakao_icon.png";
import google from "../../../assets/image/login/google_icon.png";
// import naver from "../../../assets/image/login/naver_icon.png";
// import apple from "../../../assets/image/login/apple_icon.png";
import { postToApp, sendToApp } from "../../../bridges/appBridge";
import useNativeAuthBridge from "../../../hooks/Regist/useNativeAuthBridge";

const AdsRegistStep1 = ({ onNext }) => {
    const { isOK } = useNativeAuthBridge({ resumeAndRoute: () => { } });

    // ✅ 화면에 결과를 보여줄 로컬 상태
    const [lastResult, setLastResult] = useState(null);     // SIGNIN_RESULT / SIGNOUT_RESULT
    const [debugSends, setDebugSends] = useState([]);       // SEND_DEBUG 로그(최근 10개)

    // ✅ App → Web 메시지 수신 (SIGNIN_RESULT / SIGNOUT_RESULT / SEND_DEBUG)
    useEffect(() => {
        const onMsg = (e) => {
            let data = e.data;
            try {
                if (typeof data === "string") data = JSON.parse(data);
            } catch {
                // 문자열이 JSON이 아닐 수도 있음 → 무시
            }
            if (!data || typeof data !== "object") return;

            const { type, payload } = data;

            if (type === "SIGNIN_RESULT" || type === "SIGNOUT_RESULT") {
                setLastResult({ type, payload, at: Date.now() });
            } else if (type === "SEND_DEBUG") {
                setDebugSends((prev) => {
                    const next = [{ at: Date.now(), payload }, ...prev];
                    return next.slice(0, 10);
                });
            }
        };

        window.addEventListener("message", onMsg);
        return () => window.removeEventListener("message", onMsg);
    }, []);

    // ✅ 공통 전송 함수: provider로 START_SIGNIN 보냄
    const startSignin = (provider) => {
        const message = { type: "START_SIGNIN", payload: { provider } };

        // 디버그 이벤트(화면에 표시용)
        window.dispatchEvent(
            new MessageEvent("message", {
                data: JSON.stringify({ type: "SEND_DEBUG", payload: message }),
            })
        );

        // 실제 앱으로 전송
        sendToApp(message);

        // WebView 환경이 아닐 때는 화면에 경고를 남김(알림창 X)
        if (
            !window.ReactNativeWebView?.postMessage &&
            !window.webkit?.messageHandlers?.appBridge?.postMessage
        ) {
            setLastResult({
                type: "WARN",
                payload: { message: `${provider} 로그인 기능을 사용할 수 없는 환경입니다.` },
                at: Date.now(),
            });
        }
    };

    const handleGoogleLogin = () => startSignin("google");
    const handleKakaoLogin = () => startSignin("kakao");
    // const handleNaverLogin = () => startSignin("naver");

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="h-[60vh]">
                <div className="py-6">
                    <img src={Icon} alt="아이콘" />
                </div>

                <div className="pb-12">
                    <h1 className="text-3xl font-bold pb-8">Log In</h1>
                    <h1 className="text-gray-400">
                        로그인을 하시면 wizAD 서비스를 모두 이용하실 수 있습니다.
                    </h1>
                </div>

                {/* SNS 로그인 버튼들 */}
                <div className="space-y-4 pb-8">
                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleKakaoLogin}
                    >
                        <img src={kakao} alt="kakao Logo" className="absolute left-4" />
                        <span className="mx-auto text-gray-400">카카오 아이디로 시작하기</span>
                    </button>

                    {/* <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleNaverLogin}
                    >
                        <img src={naver} alt="naver Logo" className="absolute left-4" />
                        <span className="mx-auto text-gray-400">네이버 아이디로 시작하기</span>
                    </button> */}

                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleGoogleLogin}
                    >
                        <img src={google} alt="google Logo" className="absolute left-4" />
                        <span className="mx-auto text-gray-400">구글 아이디로 시작하기</span>
                    </button>

                    {/* <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleNoRoute}
                    >
                        <img src={apple} alt="google Logo" className="absolute left-4" />
                        <span className="mx-auto text-gray-400">애플 아이디로 시작하기</span>
                    </button> */}
                </div>
            </div>

            {/* 다음(로컬 이동) — 필요 시 유지 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    disabled={!isOK}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${isOK ? "bg-[#7864F9] text-white hover:bg-[#6750e0]" : "bg-gray-300 text-white cursor-not-allowed"}`}
                >
                    {isOK ? "다음" : "로그인 후 진행"}
                </button>
            </div>

            {/* ✅ 하단 디버그 패널: 결과/로그를 alert 대신 화면에 표시 */}
            <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">브리지 결과창</div>
                    <div className="text-[11px] px-2 py-[3px] rounded-full bg-gray-100 text-gray-600">
                        {isOK ? "브리지 연결 OK" : "브리지 연결 대기"}
                    </div>
                </div>

                {/* 마지막 결과 */}
                <div>
                    <div className="text-xs text-gray-500 mb-1">Last Result</div>
                    <pre className="text-xs bg-[#0f172a] text-gray-200 rounded-lg p-3 overflow-x-auto max-h-48">
                        {lastResult ? JSON.stringify({
                            type: lastResult.type,
                            payload: lastResult.payload,
                            at: new Date(lastResult.at).toLocaleString(),
                        }, null, 2) : "// 아직 결과가 없습니다"}
                    </pre>
                </div>

                {/* 최근 전송(SEND_DEBUG) */}
                <div>
                    <div className="text-xs text-gray-500 mb-1">Recent Sends (max 10)</div>
                    <pre className="text-xs bg-[#111827] text-gray-200 rounded-lg p-3 overflow-x-auto max-h-40">
                        {debugSends.length
                            ? JSON.stringify(debugSends.map(i => ({
                                at: new Date(i.at).toLocaleTimeString(),
                                payload: i.payload,
                            })), null, 2)
                            : "// 보낸 메시지 로그가 없습니다"}
                    </pre>
                </div>
            </div>
        </div>
    );
};

export default AdsRegistStep1;
