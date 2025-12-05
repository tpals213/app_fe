import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import kakao from "../../../assets/image/login/Kakaotalk.svg";
import google from "../../../assets/image/login/google_icon.svg";
import apple from "../../../assets/image/login/apple_icon.svg";
import test from "../../../assets/image/login/test_icon.svg"
import { postToApp } from "../../../bridges/appBridge";
// import AuthDebugPanelInline from "./detailComponents/AuthDebugPanelInline";
import SectionTitle from "../../../assets/components/TitleGroup";


const AdsRegistStep1 = ({ isOK, onNext, session, isAuthed, loading, error }) => {
    const navigate = useNavigate();
    const platform = localStorage.getItem("platform");
    const jumpedRef = useRef(false);

    // App → Web 메시지 수신 (SIGNIN_RESULT / SIGNOUT_RESULT / SEND_DEBUG)
    useEffect(() => {
        const onMsg = (e) => {
            let data = e.data;
            try {
                if (typeof data === "string") data = JSON.parse(data);
            } catch {
                // 문자열이 JSON이 아닐 수도 있음 → 무시
            }
            if (!data || typeof data !== "object") return;
        };

        window.addEventListener("message", onMsg);
        return () => window.removeEventListener("message", onMsg);
    }, []);



    // // SNS 로그인 성공 시 자동으로 다음 단계로 이동
    useEffect(() => {
        // isAuthed(이미 로그인됨) 또는 이번 스텝에서 로그인 성공(isOK)
        if (!jumpedRef.current && isOK) {
            jumpedRef.current = true;
            onNext?.();
        }
    }, [isAuthed, isOK, onNext]);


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
    };

    const handleGoogleLogin = () => startSignin("google");
    const handleKakaoLogin = () => startSignin("kakao");
    // const handleNaverLogin = () => startSignin("naver");
    const handleAppleLogin = () => startSignin("apple");

    return (
        <div className="p-[16px]">
            <SectionTitle
                title={"위즈마켓 회원가입하기"}
                subTitle={"서비스 이용에 사용할 소셜 계정을 선택해 주세요."}
            />

            {/* SNS 로그인 버튼들 */}
            <div className="space-y-[16px] fixed left-[16px] right-[16px] bottom-[40px]">
                <button
                    type="button"
                    onClick={handleKakaoLogin}
                    className="w-full rounded-[8px] bg-[#FFE812] py-[12px]"
                >
                    <div className="flex items-center justify-center gap-[8px] ">
                        <img src={kakao} alt="Kakao" className="w-[24px] h-[24px]" />
                        <span className="text-b1 text-text-default break-keep">
                            카카오톡 계정으로 회원가입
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
                    className="w-full h-[48px] border border-border-default rounded-[8px] py-[12px]"
                >
                    <div className="flex items-center justify-center gap-[8px]">
                        <img src={google} alt="Google" className="w-[24px] h-[24px]" />
                        <span className="text-b1 text-text-default break-keep">
                            구글 계정으로 회원가입
                        </span>
                    </div>
                </button>

                {platform === "ios" && (
                    <button
                        type="button"
                        onClick={handleAppleLogin}
                        className="w-full h-[48px] border border-border-default rounded-[8px] py-[12px]"
                    >
                        <div className="flex items-center justify-center gap-[8px]">
                            <img src={apple} alt="Apple" className="w-[24px] h-[24px]" />
                            <span className="text-b1 text-text-default break-keep">
                                애플 계정으로 회원가입
                            </span>
                        </div>
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => navigate(`/ads/login/MA010120220808570604`)}
                    className="w-full h-[48px] border border-border-default rounded-[8px] py-[12px]"
                >
                    <div className="flex items-center justify-center gap-[8px]">
                        <img src={test} alt="Kakao" className="w-[24px] h-[24px]" />
                        <span className="text-b1 text-text-default break-keep">
                            위즈마켓 계정으로 로그인
                        </span>
                    </div>
                </button>
            </div>
            {/* <AuthDebugPanelInline session={session} isAuthed={isAuthed} loading={loading} error={error} /> */}
        </div>
    );
};

export default AdsRegistStep1;
