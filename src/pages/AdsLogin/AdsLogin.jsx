import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Icon from "../../assets/icon/wizMarket_icon.png";
import appleLogo from "../../assets/login/apple_icon.png";
import googleLogo from "../../assets/login/google_icon.png";
import naverLogo from "../../assets/login/naver_icon.png";

const AdsLogin = ({ isOpen, onClose, storeBusinessNumber }) => {
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState(""); // 오류 메시지 상태 추가
    const navigate = useNavigate();

    useEffect(() => {
        setUserId("jyes");
        setPassword("0622");

        // ⚠️ 비동기 처리 위해 nextTick처럼 setTimeout 사용
        setTimeout(() => {
            document.getElementById("auto-login-btn")?.click();
        }, 100); // input에 값이 들어간 후 submit 버튼 클릭
    }, []);



    const handleSubmit = async (e) => {
        e.preventDefault();
        // 로그인 요청
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login`,
                {
                    email: userId,
                    temp_pw: password,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    }
                }
            );

            if (response.data.success) {
                localStorage.setItem("user_id", response.data.user_id); // ✅ 사용자 ID 저장
                // 로그인 성공 시, 페이지 이동
                if (userId === "admin") {
                    navigate("/ads/admin", { state: { type: "A" } });
                } else if (userId === "jyes") {
                    navigate(`/ads/temp2/${storeBusinessNumber}`, { state: { type: "N" } });
                } else {
                    navigate("/ads/dashboard"); // 다른 사용자 로그인 후 대시보드로
                }
            } else {
                setErrorMessage("아이디 또는 비밀번호가 올바르지 않습니다.");
            }
        } catch (error) {
            console.error("로그인 오류:", error);
            setErrorMessage("서버 오류가 발생했습니다.");
        }
    };

    const handleSignup = () => {
        navigate(`/ads/register/${storeBusinessNumber}`);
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

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="이메일을 입력해주세요."
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-100 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <input
                        type="password"
                        placeholder="비밀번호를 입력해주세요."
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-100 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    {errorMessage && (
                        <p className="text-red-500 text-sm">{errorMessage}</p>
                    )}

                    <div className="flex items-center py-6">
                        <div className="flex-grow h-px bg-gray-300"></div>
                        <span className="px-4 text-sm text-gray-400">혹은</span>
                        <div className="flex-grow h-px bg-gray-300"></div>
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
                        <button
                            type="button"
                            className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        >
                            {/* Apple 로고: 왼쪽에 고정 */}
                            <img
                                src={appleLogo}
                                alt="Apple Logo"
                                className="absolute left-4"
                            />
                            {/* 텍스트: 가운데 정렬 */}
                            <span className="mx-auto text-gray-400">애플 아이디로 로그인</span>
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

                    <div className="">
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
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdsLogin;
