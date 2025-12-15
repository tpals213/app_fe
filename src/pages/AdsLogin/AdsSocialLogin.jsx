import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import kakao from "../../assets/image/login/Kakaotalk.svg";
import google from "../../assets/image/login/google_icon.svg";
import apple from "../../assets/image/login/apple_icon.svg";
import test from "../../assets/image/login/test_icon.svg"
import { postToApp, notifyWebLoadingDone } from "../../bridges/appBridge";
import SectionTitle from "../../assets/components/TitleGroup";
import { HeaderIconL } from "../../assets/components/HeaderGroup";
import back from "../../assets/icons/Arrow/left.svg"
import useNativeAuthBridge from "../../hooks/Regist/useNativeAuthBridge";
import Tooltip from "../../assets/components/Tooltip";

const API = process.env.REACT_APP_FASTAPI_ADS_URL;

const AdsSocialLogin = ({ isAuthed }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const jumpedRef = useRef(false);
    const platform = localStorage.getItem("platform");
    const installationId =
        location.installId || localStorage.getItem("install_id") || null

    const { isOK } = useNativeAuthBridge({ installationId });

    const [recentProvider, setRecentProvider] = useState(null);
    const [pageLoading, setPageLoading] = useState(true);


    // 페이지 진입 시 /ads/recent/login 호출
    useEffect(() => {
        const fetchRecentLoginProvider = async () => {
            if (!installationId) {
                setPageLoading(false);
                return
            };

            try {
                const { data } = await axios.get(
                    `${API}/ads/recent/login`,
                    {
                        params: { install_id: installationId },
                    }
                );

                // data.login_provider 가 없으면 null 저장
                setRecentProvider(data?.login_provider ?? null);
                console.log("최근 로그인 provider:", data?.login_provider);
            } catch (e) {
                console.error("최근 로그인 provider 조회 실패:", e);
            } finally {
                setPageLoading(false);
            }
        };

        fetchRecentLoginProvider();
    }, [installationId]);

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

    useEffect(() => {
        if (!pageLoading) {
            notifyWebLoadingDone("AdsSocialLogin");
        }
    }, [pageLoading]);

    useEffect(() => {
        if (isAuthed) {
            navigate("/ads/main", { replace: true });
            return;
        }

        if (!jumpedRef.current && isOK) {
            jumpedRef.current = true;
        }
    }, [isAuthed, isOK, navigate]);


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
        <div>
            <HeaderIconL
                title=""
                icon={back}
                onIconClick={() => navigate("/ads/register?step=0")}
            />
            <SectionTitle
                title={"위즈마켓 로그인하기"}
                subTitle={"서비스 이용에 사용할 소셜 계정을 선택해 주세요."}
                className="p-[16px]"
            />

            {/* SNS 로그인 버튼들 */}
            <div className="space-y-[16px] fixed left-[16px] right-[16px] bottom-[40px]">

                {/* 카카오 버튼 + 최근 로그인 툴팁 */}
                <div className="relative">
                    {recentProvider === "kakao" && (
                        <Tooltip
                            text="최근 로그인"
                            selectable={false}
                        />
                    )}

                    <button
                        type="button"
                        onClick={handleKakaoLogin}
                        className="w-full h-[48px] rounded-[16px] bg-[#FFE812] py-[12px]"
                    >
                        <div className="flex items-center justify-center gap-[8px] ">
                            <img src={kakao} alt="Kakao" className="w-[24px] h-[24px]" />
                            <span className="text-b1 text-text-default break-keep">
                                카카오톡 계정으로 로그인
                            </span>
                        </div>
                    </button>
                </div>

                {/* <button
                                        type="button"
                                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                                        onClick={handleNaverLogin}
                                    >
                                        <img src={naver} alt="naver Logo" className="absolute left-4" />
                                        <span className="mx-auto text-gray-400">네이버 아이디로 시작하기</span>
                                    </button> */}

                {/* 구글 버튼 + 최근 로그인 툴팁 */}
                <div className="relative">
                    {recentProvider === "google" && (
                        <Tooltip text="최근 로그인" selectable={false} />
                    )}

                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        className="w-full h-[48px] border border-border-default rounded-[16px] py-[12px]"
                    >
                        <div className="flex items-center justify-center gap-[8px]">
                            <img src={google} alt="Google" className="w-[24px] h-[24px]" />
                            <span className="text-b1 text-text-default break-keep">
                                구글 계정으로 로그인
                            </span>
                        </div>
                    </button>
                </div>

                {/* 애플 버튼 + 최근 로그인 툴팁 (iOS 한정) */}
                {platform === "ios" && (
                    <div className="relative">
                        {recentProvider === "apple" && (
                            <Tooltip text="최근 로그인" selectable={false} />
                        )}

                        <button
                            type="button"
                            onClick={handleAppleLogin}
                            className="w-full h-[48px] border border-border-default rounded-[16px] py-[12px]"
                        >
                            <div className="flex items-center justify-center gap-[8px]">
                                <img src={apple} alt="Apple" className="w-[24px] h-[24px]" />
                                <span className="text-b1 text-text-default break-keep">
                                    애플 계정으로 로그인
                                </span>
                            </div>
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => navigate(`/ads/login/MA010120220808570604`)}
                    className="w-full h-[48px] border border-border-default rounded-[16px] py-[12px]"
                >
                    <div className="flex items-center justify-center gap-[8px]">
                        <img src={test} alt="Kakao" className="w-[24px] h-[24px]" />
                        <span className="text-b1 text-text-default break-keep">
                            위즈마켓 계정으로 로그인
                        </span>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default AdsSocialLogin;
