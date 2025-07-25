import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Icon from "../../assets/icon/wizMarket_icon.png";
// import appleLogo from "../../assets/login/apple_icon.png";
// import googleLogo from "../../assets/login/google_icon.png";
// import naverLogo from "../../assets/login/naver_icon.png";
import kakao from "../../assets/login/kakao_icon.png";

const AdsLogin = () => {

    const navigate = useNavigate();


    useEffect(() => {
        const autoLogin = async () => {
            if (window.Android?.getToken) {
                const token = window.Android.getToken(); // ✅ 네이티브 → JS로 access_token 가져오기

                if (token) {
                    console.log("🟡 자동 로그인 시도 중...");

                    try {
                        const response = await axios.post(
                            `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
                            { access_token: token },
                            { headers: { "Content-Type": "application/json" } }
                        );

                        const result = response.data;
                        console.log("🟢 자동 로그인 성공:", result);

                        // ✅ 사용자 정보 저장
                        const { user_id, store_business_number } = result || {};

                        localStorage.setItem("user_id", user_id);
                        localStorage.setItem("store_business_number", store_business_number);
                        localStorage.setItem("access_token", token);

                        // ✅ 메인 페이지 이동
                        if (store_business_number) {
                            navigate("/ads/main", {
                                state: { storeBusinessNumber: store_business_number },
                            });
                        } else {
                            navigate("/ads/register");
                        }

                    } catch (error) {
                        console.error("🔴 자동 로그인 실패:", error);
                        // lert("🔴 자동 로그인 실패");
                    }
                }
            }
        };

        autoLogin();
    }, [navigate]);




    const handleKakaoLogin = () => {
        if (window.Android?.startKakaoLogin) {
            window.Android.startKakaoLogin(); // ✅ 네이티브 호출
        } else {
            alert("카카오 로그인 기능을 사용할 수 없습니다.");
        }
    };

    // 이후 콜백으로 받을 함수
    window.kakaoLoginComplete = async function (token) {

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
            const { user_id, type, store_business_number } = result.user || {};

            localStorage.setItem("user_id", user_id);
            localStorage.setItem("store_business_number", store_business_number);

            window.Android.saveToken(result.access_token, result.refresh_token);

            if (type === "admin") {
                navigate("/ads/admin", { state: { type: type } });
            }
            if (store_business_number) {
                navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
            } else {
                navigate("/ads/register");
            }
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
                        onClick={handleKakaoLogin}
                    >
                        <img
                            src={kakao}
                            alt="kakao Logo"
                            className="absolute left-4"
                        />
                        <span className="mx-auto text-gray-400">카카오 아이디로 시작하기</span>
                    </button>

                </div>
            </div>
        </div>
    );
};

export default AdsLogin;
