import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Icon from "../../assets/icon/wizMarket_icon.png";
// import appleLogo from "../../assets/login/apple_icon.png";
import googleLogo from "../../assets/login/google_icon.png";
import naverLogo from "../../assets/login/naver_icon.png";
import kakao from "../../assets/login/kakao_icon.png";

const AdsLogin = () => {

    const navigate = useNavigate();


    useEffect(() => {
        // 안드로이드 SharedPreferences에 저장된 토큰 불러오기 요청
        if (window.Android?.getToken) {
            const token = window.Android.getToken(); // ✅ 네이티브 → JS로 access_token 가져오기
            if (token) {
                console.log("🟡 자동 로그인 시도 중...");

                // FastAPI에 자동 로그인 요청
                axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/kakao`, {
                    kakao_access_token: token,
                }, {
                    headers: {
                        "Content-Type": "application/json",
                    }
                }).then((response) => {
                    const result = response.data;
                    console.log("🟢 자동 로그인 성공:", result);

                    localStorage.setItem("access_token", result.access_token);
                    window.location.href = "/main";
                }).catch((err) => {
                    console.error("🔴 자동 로그인 실패", err);
                });
            }
        }
    }, []);



    const handleKakaoLogin = () => {
        if (window.Android?.startKakaoLogin) {
            window.Android.startKakaoLogin(); // ✅ 네이티브 호출
        } else {
            alert("카카오 로그인 기능을 사용할 수 없습니다.");
        }
    };

    // 이후 콜백으로 받을 함수
    window.kakaoLoginComplete = async function (token) {
        alert(`카카오 로그인 토큰: ${token}`);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/kakao`,
                {
                    kakao_access_token: token,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    }
                }
            );
            const result = response.data;
            console.log("🔐 로그인 성공:", result);
            const {
                id,
                nickname,
                email,
                name,
                birthday,
                birthyear,
                phone_number,
            } = result.user || {};

            // ✅ 알림 표시
            alert(
                `아이디: ${id}\n` +
                `닉네임: ${nickname}\n` +
                `이메일: ${email}\n` +
                `이름: ${name}\n` +
                `생일: ${birthday}\n` +
                `출생년도: ${birthyear}\n` +
                `전화번호: ${phone_number}`
            );

            localStorage.setItem("access_token", result.access_token);
            window.location.href = "/main"; // 혹은 원하는 경로로 이동
            window.Android.saveToken(result.access_token, result.refresh_token);
        } catch (error) {
            console.error("로그인 오류:", error);
        }
    };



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
                    >
                        {/* Apple 로고: 왼쪽에 고정 */}
                        <img
                            src={googleLogo}
                            alt="Apple Logo"
                            className="absolute left-4"
                        />
                        {/* 텍스트: 가운데 정렬 */}
                        <span className="mx-auto text-gray-400">구글 아이디로 로그인</span>
                    </button>
                    {/* <button
                            type="button"
                            className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        >

                            <img
                                src={appleLogo}
                                alt="Apple Logo"
                                className="absolute left-4"
                            />
                            <span className="mx-auto text-gray-400">애플 아이디로 로그인</span>
                        </button> */}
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
                        <span className="mx-auto text-gray-400">카카오 아이디로 로그인</span>
                    </button>
                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                    >
                        {/* Apple 로고: 왼쪽에 고정 */}
                        <img
                            src={naverLogo}
                            alt="Apple Logo"
                            className="absolute left-4"
                        />
                        {/* 텍스트: 가운데 정렬 */}
                        <span className="mx-auto text-gray-400">네이버 아이디로 로그인</span>
                    </button>
                </div>

                {/* <div className="">
                        <p className="text-center text-gray-800">
                            아직 계정이 없으신가요?{' '}
                            <button
                                type="button"
                                onClick={handleSignup}
                                className="text-[#7864F9] font-semibold hover:underline"
                            >
                                회원가입하기
                            </button>
                        </p>
                    </div>

                    <div className="flex items-center justify-center pb-8">
                        <button
                            type="submit"
                            id="auto-login-btn"
                            className="w-1/2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            로그인
                        </button>
                    </div> */}

            </div>
        </div>
    );
};

export default AdsLogin;
