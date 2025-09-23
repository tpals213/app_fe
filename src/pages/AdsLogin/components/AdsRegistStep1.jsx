import React from "react";
import Icon from "../../../assets/image/icon/wizMarket_icon.png";
import kakao from "../../../assets/image/login/kakao_icon.png";
import google from "../../../assets/image/login/google_icon.png";
// import naver from "../../../assets/image/login/naver_icon.png";
// import apple from "../../../assets/image/login/apple_icon.png";
import { postToApp } from "../../../bridges/appBridge";
// import { secureState } from "../../../hooks/secureState"
import useNativeAuthBridge from "../../../hooks/Regist/useNativeAuthBridge";

const AdsRegistStep1 = ({ onNext }) => {
    const { isGoogleOK } = useNativeAuthBridge({ resumeAndRoute: () => { } });


    // const handleSend = (preview) => {

    //     // 👉 보낸 메시지를 로그에도 남기기
    //     window.dispatchEvent(
    //         new MessageEvent("message", {
    //             data: JSON.stringify({
    //                 type: "SEND_DEBUG",
    //                 payload: preview,
    //             }),
    //         })
    //     );

    //     // 실제 앱으로 전송
    //     postToApp(preview);
    // };

    // 네이티브 SNS 시작 트리거만 담당 (완료 콜백은 부모가 받음)
    // const handleKakaoLogin = () => {
    //     // 1) 보낼 메시지 규격(당신 코드 프리뷰 구조와 동일)
    //     const message = { type: "START_SIGNIN", payload: { provider: "kakao" } };

    //     // 2) (선택) 디버그 로그 이벤트 남기기 — 기존 패턴 재사용
    //     window.dispatchEvent(
    //         new MessageEvent("message", {
    //             data: JSON.stringify({ type: "SEND_DEBUG", payload: message }),
    //         })
    //     );

    //     // 3) 실제 앱(안드로이드/아이오에스 브리지)로 전송
    //     postToApp(message);

    //     // 4) WebView 환경이 아닐 때 안내
    //     if (
    //         !window.ReactNativeWebView?.postMessage &&
    //         !window.webkit?.messageHandlers?.appBridge?.postMessage
    //     ) {
    //         alert("Kakao 로그인 기능을 사용할 수 없습니다.");
    //     }
    // };

    // const handleNaverLogin = () => {
    //     const state = secureState();                 // CSRF 방지
    //     sessionStorage.setItem("naver_oauth_state", state);
    //     const redirectUri = "http://10.0.2.2:3003/ads/register/";
    //     sessionStorage.setItem('naver_redirect_uri', redirectUri);

    //     const message = {
    //         type: "START_SIGNIN",
    //         payload: {
    //             provider: "naver",
    //             redirectUri,
    //             state
    //         }
    //     };
    //     handleSend(message);

    //     if (
    //         !window.ReactNativeWebView?.postMessage &&
    //         !window.webkit?.messageHandlers?.appBridge?.postMessage
    //     ) {
    //         alert("네이버 로그인 기능을 사용할 수 없습니다.");
    //     }
    // }

    const handleGoogleLogin = () => {
        // 1) 보낼 메시지 규격(당신 코드 프리뷰 구조와 동일)
        const message = { type: "START_SIGNIN", payload: { provider: "google" } };

        // 2) (선택) 디버그 로그 이벤트 남기기 — 기존 패턴 재사용
        window.dispatchEvent(
            new MessageEvent("message", {
                data: JSON.stringify({ type: "SEND_DEBUG", payload: message }),
            })
        );

        // 3) 실제 앱(안드로이드/아이오에스 브리지)로 전송
        postToApp(message);

        // 4) WebView 환경이 아닐 때 안내
        if (
            !window.ReactNativeWebView?.postMessage &&
            !window.webkit?.messageHandlers?.appBridge?.postMessage
        ) {
            alert("Google 로그인 기능을 사용할 수 없습니다.");
        }
    };

    const handleKakaoLogin = () => {
        // 1) 보낼 메시지 규격(당신 코드 프리뷰 구조와 동일)
        const message = { type: "START_SIGNIN", payload: { provider: "kakao" } };

        // 2) (선택) 디버그 로그 이벤트 남기기 — 기존 패턴 재사용
        window.dispatchEvent(
            new MessageEvent("message", {
                data: JSON.stringify({ type: "SEND_DEBUG", payload: message }),
            })
        );

        // 3) 실제 앱(안드로이드/아이오에스 브리지)로 전송
        postToApp(message);

        // 4) WebView 환경이 아닐 때 안내
        if (
            !window.ReactNativeWebView?.postMessage &&
            !window.webkit?.messageHandlers?.appBridge?.postMessage
        ) {
            alert("Google 로그인 기능을 사용할 수 없습니다.");
        }
    };

    // const handleNoRoute = () => {
    //     console.log(1);
    // }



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
                        <img src={naver} alt="kakao Logo" className="absolute left-4" />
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
                    // disabled={!isGoogleOK}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${isGoogleOK ? "bg-[#7864F9] text-white hover:bg-[#6750e0]" : "bg-gray-300 text-white cursor-not-allowed"}`}
                >
                    {isGoogleOK ? "다음" : "구글 로그인 후 진행"}
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep1;
