import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../../../assets/image/icon/wizMarket_icon.png";
import kakao from "../../../assets/image/login/kakao_icon.svg";
import google from "../../../assets/image/login/google_icon.svg";
// import naver from "../../../assets/image/login/naver_icon.svg";
import apple from "../../../assets/image/login/apple_icon.svg";
import test from "../../../assets/image/login/test_icon.svg"
import { postToApp } from "../../../bridges/appBridge";
// import useNativeAuthBridge from "../../../hooks/Regist/useNativeAuthBridge";
import AuthDebugPanelInline from "./detailComponents/AuthDebugPanelInline";


const AdsRegistStep1 = ({ isOK, onNext, session, isAuthed, loading, error }) => {
    const navigate = useNavigate();
    const platform = localStorage.getItem("platform")

    // ✅ 화면에 결과를 보여줄 로컬 상태
    // const [lastResult, setLastResult] = useState(null);     // SIGNIN_RESULT / SIGNOUT_RESULT
    // const [debugSends, setDebugSends] = useState([]);       // SEND_DEBUG 로그(최근 10개)

    // const jumpedRef = useRef(false);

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

            // const { type, payload } = data;

            // if (type === "SIGNIN_RESULT" || type === "SIGNOUT_RESULT") {
            //     setLastResult({ type, payload, at: Date.now() });
            // } else if (type === "SEND_DEBUG") {
            //     setDebugSends((prev) => {
            //         const next = [{ at: Date.now(), payload }, ...prev];
            //         return next.slice(0, 10);
            //     });
            // }
        };

        window.addEventListener("message", onMsg);
        return () => window.removeEventListener("message", onMsg);
    }, []);



    // ✅ SNS 로그인 성공 시 자동으로 다음 단계로 이동
    // useEffect(() => {
    //     // isAuthed(이미 로그인됨) 또는 이번 스텝에서 로그인 성공(isOK)
    //     if (!jumpedRef.current && (isAuthed || isOK)) {
    //         jumpedRef.current = true;
    //         onNext?.();
    //     }
    // }, [isAuthed, isOK, onNext]);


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
        postToApp(message);

        // // WebView 환경이 아닐 때는 화면에 경고를 남김(알림창 X)
        // if (
        //     !window.ReactNativeWebView?.postMessage &&
        //     !window.webkit?.messageHandlers?.appBridge?.postMessage
        // ) {
        //     setLastResult({
        //         type: "WARN",
        //         payload: { message: `${provider} 로그인 기능을 사용할 수 없는 환경입니다.` },
        //         at: Date.now(),
        //     });
        // }
    };

    const handleGoogleLogin = () => startSignin("google");
    const handleKakaoLogin = () => startSignin("kakao");
    // const handleNaverLogin = () => startSignin("naver");
    const handleAppleLogin = () => startSignin("apple");

    return (
        <div className="flex flex-col h-dvh">
            <div className="flex-grow min-h-0 overflow-y-auto overscroll-contain px-6 pb-24">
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
                <div className="space-y-3 pt-6 pb-8">
                    <button
                        type="button"
                        onClick={handleKakaoLogin}
                        className="w-full border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition py-3"
                    >
                        <div className="flex items-center gap-3 px-4">
                            <img src={kakao} alt="Kakao" className=" shrink-0" />
                            <span className="text-[clamp(16px,4.8vw,18px)] leading-6 text-gray-400 break-keep flex-1 min-w-0">
                                카카오 아이디로 시작하기
                            </span>
                        </div>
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
                        onClick={handleGoogleLogin}
                        className="w-full border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition py-3"
                    >
                        <div className="flex items-center gap-3 px-4">
                            <img src={google} alt="Kakao" className=" shrink-0" />
                            <span className="text-[clamp(16px,4.8vw,18px)] leading-6 text-gray-400 break-keep flex-1 min-w-0">
                                구글 아이디로 시작하기
                            </span>
                        </div>
                    </button>

                    {platform === "ios" && (
                        <button
                            type="button"
                            onClick={handleAppleLogin}
                            className="w-full border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition py-3"
                        >
                            <div className="flex items-center gap-3 px-4">
                                <img src={apple} alt="Kakao" className=" shrink-0" />
                                <span className="text-[clamp(16px,4.8vw,18px)] leading-6 text-gray-400 break-keep flex-1 min-w-0">
                                    애플 아이디로 시작하기
                                </span>
                            </div>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => navigate(`/ads/login/MA010120220808570604`)}
                        className="w-full border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition py-3"
                    >
                        <div className="flex items-center gap-3 px-4">
                            <img src={test} alt="Kakao" className=" shrink-0" />
                            <span className="text-[clamp(16px,4.8vw,18px)] leading-6 text-gray-400 break-keep flex-1 min-w-0">
                                위즈마켓 계정으로 로그인
                            </span>
                        </div>
                    </button>
                </div>
            </div>
            <AuthDebugPanelInline session={session} isAuthed={isAuthed} loading={loading} error={error} />

            {/* 다음(로컬 이동) — 필요 시 유지 */}
            <div className="sticky bottom-0 left-0 right-0 bg-white/90 backdrop-blur px-6 py-4 border-t">
                <button
                    onClick={onNext}
                    // disabled={!isOK}
                    className={`w-full py-3 rounded-lg text-[clamp(14px,4.2vw,16px)] font-semibold
         ${isOK ? "bg-[#7864F9] text-white hover:bg-[#6750e0]" : "bg-gray-300 text-white cursor-not-allowed"}`}
                >
                    {isOK ? "다음" : "로그인 후 진행"}
                </button>
            </div>


        </div>
    );
};

export default AdsRegistStep1;
