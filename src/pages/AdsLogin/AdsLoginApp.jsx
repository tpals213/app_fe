import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Icon from "../../assets/icon/wizMarket_icon.png";
// import appleLogo from "../../assets/login/apple_icon.png";
// import googleLogo from "../../assets/login/google_icon.png";
// import naverLogo from "../../assets/login/naver_icon.png";
import kakao from "../../assets/login/kakao_icon.png";
// import naver from "../../assets/login/naver_icon.png";
import google from "../../assets/login/google_icon.png";

const AdsLogin = () => {

    const navigate = useNavigate();
    const [deviceToken, setDeviceToken] = useState("")
    const tokenReadyRef = useRef(false);
    const startedRef = useRef(false); // ✅ 중복 호출 가드
    const deviceTokenRef = useRef("");            // ✅ 최신 토큰 보관
    useEffect(() => { deviceTokenRef.current = deviceToken; }, [deviceToken]);

    const handleLogin = () => {


        // 간단한 localStorage 저장 후 이동
        localStorage.setItem("user_id", 123);

        navigate("/ads/register");
    };


    useEffect(() => {
        if (window.__adsLoginBound) return;         // ✅ StrictMode 이중마운트 가드
        window.__adsLoginBound = true;

        window.receiveFcmToken = (token) => {
            setDeviceToken(token);
            tokenReadyRef.current = true;
        };
        window.Android?.requestFcmToken?.();

        window.kakaoLoginComplete = async (token) => {
            try {
                const { data } = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/kakao`,
                    { kakao_access_token: token, device_token: deviceTokenRef.current }, // ✅ ref 사용
                    { headers: { "Content-Type": "application/json" } }
                );
                const { user_id, provider, type, store_business_number } = data.user || {};
                localStorage.setItem("user_id", user_id);
                localStorage.setItem("store_business_number", store_business_number);
                localStorage.setItem("provider", provider);
                window.Android.saveToken(data.access_token, data.refresh_token);
                if (type === "admin") navigate("/ads/admin", { state: { type } });
                else if (store_business_number) navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
                else navigate("/ads/register");
            } catch (e) {
                console.error("카카오 로그인 오류:", e);
            }
        };

        window.googleLoginComplete = async (idToken) => {
            try {
                const { data } = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/google`,
                    { google_access_token: idToken, device_token: deviceTokenRef.current }, // ✅ ref 사용
                    { headers: { "Content-Type": "application/json" } }
                );
                const { user_id, provider, type, store_business_number } = data.user || {};
                localStorage.setItem("user_id", user_id);
                localStorage.setItem("store_business_number", store_business_number);
                localStorage.setItem("provider", provider);
                window.Android.saveToken(data.access_token, data.refresh_token);
                if (type === "admin") navigate("/ads/admin", { state: { type } });
                else if (store_business_number) navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
                else navigate("/ads/register");
            } catch (e) {
                console.error("구글 로그인 오류:", e);
            }
        };
    }, [navigate]); // ✅ deviceToken 제거
    // ✅ 자동 로그인: 1회만 실행, 내부에서 토큰 최대 1.5s 대기
    useEffect(() => {
        if (startedRef.current) return;      // StrictMode 2회 방지
        startedRef.current = true;

        const autoLogin = async () => {
            if (!window.Android?.getToken) return;

            // 토큰 최대 1500ms 대기 (도착하면 즉시 진행)
            await new Promise((resolve) => {
                if (tokenReadyRef.current) return resolve();
                const iv = setInterval(() => {
                    if (tokenReadyRef.current) { clearInterval(iv); resolve(); }
                }, 50);
                setTimeout(() => { clearInterval(iv); resolve(); }, 1500);
            });

            const accessToken = window.Android.getToken();
            if (!accessToken) return;

            const payload = {
                access_token: accessToken,
                device_token: deviceTokenRef.current || null, // ← ref 사용
            };

            try {
                const { data } = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
                    payload,
                    { headers: { "Content-Type": "application/json" } }
                );

                const { user_id, store_business_number } = data || {};
                localStorage.setItem("user_id", user_id);
                localStorage.setItem("store_business_number", store_business_number);
                localStorage.setItem("access_token", accessToken);

                if (store_business_number) {
                    navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
                } else {
                    navigate("/ads/register");
                }
            } catch (error) {
                console.warn("🔴 자동 로그인 실패:", error);
                if (error?.response?.status === 401 && window.Android?.getRefreshToken) {
                    const refreshToken = window.Android.getRefreshToken();
                    if (refreshToken) {
                        try {
                            const { data: r } = await axios.post(
                                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/token/refresh`,
                                { refresh_token: refreshToken },
                                { headers: { "Content-Type": "application/json" } }
                            );
                            window.Android.saveToken(r.access_token, r.refresh_token);
                            // 재시도(여기선 device_token 포함)
                            const { data: retried } = await axios.post(
                                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
                                { access_token: r.access_token, device_token: deviceTokenRef || null },
                                { headers: { "Content-Type": "application/json" } }
                            );
                            const { user_id, store_business_number } = retried || {};
                            localStorage.setItem("user_id", user_id);
                            localStorage.setItem("store_business_number", store_business_number);
                            localStorage.setItem("access_token", r.access_token);
                            if (store_business_number) {
                                navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
                            } else {
                                navigate("/ads/register");
                            }
                        } catch (e2) {
                            console.error("🔴 리프레시 실패:", e2);
                        }
                    }
                }
            }
        };

        autoLogin();
    }, [navigate]); // ✅ deviceToken 의존성 제거


    // window.receiveFcmToken = function (token) {
    //     // 서버 전송 등
    //     setDeviceToken(token)
    // }




    // 카톡 로그인
    const handleKakaoLogin = () => {
        if (window.Android?.startKakaoLogin) {
            window.Android.startKakaoLogin(); // ✅ 네이티브 호출
        } else {
            alert("카카오 로그인 기능을 사용할 수 없습니다.");
        }
    };

    // 이후 콜백으로 받을 함수
    // window.kakaoLoginComplete = async function (token) {

    //     const payload = {
    //         kakao_access_token: token,
    //         device_token: deviceToken
    //     }
    //     try {
    //         const response = await axios.post(
    //             `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/kakao`,
    //             payload,
    //             {
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                 }
    //             }
    //         );
    //         const result = response.data;
    //         const { user_id, provider, type, store_business_number } = result.user || {};

    //         localStorage.setItem("user_id", user_id);
    //         localStorage.setItem("store_business_number", store_business_number);
    //         localStorage.setItem("provider", provider);

    //         window.Android.saveToken(result.access_token, result.refresh_token);

    //         if (type === "admin") {
    //             navigate("/ads/admin", { state: { type: type } });
    //         }
    //         if (store_business_number) {
    //             navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
    //         } else {
    //             navigate("/ads/register");
    //         }
    //     } catch (error) {
    //         console.error("로그인 오류:", error);
    //     }
    // };

    // 구글 로그인
    const handleGoogleLogin = () => {
        if (window.Android?.startGoogleLogin) {
            window.Android.startGoogleLogin();  // 네이티브 호출
        } else {
            alert("Google 로그인 기능을 사용할 수 없습니다.");
        }
    };
    // window.googleLoginComplete = async function (idToken) {
    //     const payload = {
    //         google_access_token: idToken,
    //         device_token: deviceToken
    //     }
    //     try {
    //         const response = await axios.post(
    //             `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/google`,
    //             payload,
    //             {
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                 }
    //             }
    //         );
    //         const result = response.data;
    //         const { user_id, provider, type, store_business_number } = result.user || {};

    //         localStorage.setItem("user_id", user_id);
    //         localStorage.setItem("store_business_number", store_business_number);
    //         localStorage.setItem("provider", provider);

    //         window.Android.saveToken(result.access_token, result.refresh_token);

    //         if (type === "admin") {
    //             navigate("/ads/admin", { state: { type: type } });
    //         }
    //         if (store_business_number) {
    //             navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
    //         } else {
    //             navigate("/ads/register");
    //         }
    //     } catch (error) {
    //         console.error("로그인 오류:", error);
    //     }
    // };


    // // 네이버 로그인
    // const handleNaverLogin = () => {
    //     if (window.Android?.startNaverLogin) {
    //         window.Android.startNaverLogin(); // ✅ 네이티브 호출
    //     } else {
    //         alert("네이버 로그인 기능을 사용할 수 없습니다.");
    //     }
    // };
    // window.naverLoginComplete = async function (token) {
    //     const payload = {
    //         naver_access_token : token,
    //         device_token : deviceToken
    //     }
    //     try {
    //         const response = await axios.post(
    //             `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/naver`,
    //             payload,
    //             {
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                 }
    //             }
    //         );
    //         const result = response.data;
    //         const { user_id, provider, type, store_business_number } = result.user || {};

    //         localStorage.setItem("user_id", user_id);
    //         localStorage.setItem("store_business_number", store_business_number);
    //         localStorage.setItem("provider", provider);

    //         window.Android.saveToken(result.access_token, result.refresh_token);

    //         if (type === "admin") {
    //             navigate("/ads/admin", { state: { type: type } });
    //         }
    //         if (store_business_number) {
    //             navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
    //         } else {
    //             navigate("/ads/register");
    //         }
    //     } catch (error) {
    //         console.error("로그인 오류:", error);
    //     }
    // };



    return (
        <div className="p-8">
            <div className="w-full bg-white ">
                <div className="py-6">
                    <img
                        src={Icon}
                        alt="아이콘"
                        className=""
                    />
                </div>
                <div className="pb-12">
                    <h1 className="text-3xl font-bold pb-8">Log In</h1>
                    <h1 className="text-gray-400">로그인을 하시면 wizAD 서비스를 모두 이용하실 수 있습니다.</h1>
                </div>



                <div className="space-y-4 pb-8">


                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleKakaoLogin}
                    >
                        <img
                            src={kakao}
                            alt="kakao Logo"
                            className="absolute left-4"
                        />
                        <span className="mx-auto text-gray-400">카카오 아이디로 시작하기</span>
                    </button>

                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleGoogleLogin}
                    >
                        <img
                            src={google}
                            alt="google Logo"
                            className="absolute left-4"
                        />
                        <span className="mx-auto text-gray-400">구글 아이디로 시작하기</span>
                    </button>
                    {/* <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        onClick={handleNaverLogin}
                    >
                        <img
                            src={naver}
                            alt="naver Logo"
                            className="absolute left-4"
                        />
                        <span className="mx-auto text-gray-400">네이버 아이디로 시작하기</span>
                    </button> */}
                    <button
                        onClick={handleLogin}
                        className="w-full bg-[#7864F9] text-white py-2 rounded hover:bg-[#6b59e3] transition"
                    >
                        로그인
                    </button>

                </div>
            </div>
        </div>
    );
};

export default AdsLogin;
