import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Icon from "../../assets/image/icon/wizMarket_icon.png";
// import appleLogo from "../../assets/image/login/apple_icon.png";
import googleLogo from "../../assets/image/login/google_icon.png";
import naverLogo from "../../assets/image/login/naver_icon.png";
import kakao from "../../assets/image/login/kakao_icon.png";
import { postToApp, sendToApp, addAppMessageListener } from "../../bridges/appBridge";
// import useResumeRouter from "../../hooks/Regist/useResumeRouter";
import useNativeAuthBridge from "../../hooks/Regist/useNativeAuthBridge";
const APPROVED_STEP_INDEX = 15;

const AdsLogin = ({ isOpen, onClose, storeBusinessNumber }) => {
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState(""); // 오류 메시지 상태 추가
    const navigate = useNavigate();
    const [stepIndex, setStepIndex] = useState(0);
    const [registerTag, setRegisterTag] = useState("");
    const [booting, setBooting] = useState(true);

    const [deviceToken, setDeviceToken] = useState("");
    const [installationId, setInstallationId] = useState("");


    // useEffect(() => {
    //     setUserId("jyes");
    //     setPassword("0622");

    //     // ⚠️ 비동기 처리 위해 nextTick처럼 setTimeout 사용
    //     setTimeout(() => {
    //         document.getElementById("auto-login-btn")?.click();
    //     }, 100); // input에 값이 들어간 후 submit 버튼 클릭
    // }, []);

    // /resume 라우팅 훅
    // const { resumeAndRoute } = useResumeRouter({ navigate, APPROVED_STEP_INDEX, setStepIndex });

    useEffect(() => {
        // 1) 먼저 리스너 붙임 
        const off = addAppMessageListener((msg) => {
            const t = msg?.type;
            const p = msg?.payload || {};
            // 👇 안드로이드 WebView에서는 console 보기 어려우니 alert로
            // 자주 오는 타입만 추려서 경고창 표시 (필요시 추가)
            if ([
                "WEB_READY_ACK", "PUSH_TOKEN", "PERMISSION_STATUS",
                "NAV_STATE_ACK", "PUSH_EVENT", "SHARE_RESULT",
                "SIGNIN_RESULT", "SIGNOUT_RESULT", "OFFLINE_FALLBACK", "TOAST"
            ].includes(t)) {
                // alert(`[APP→WEB] 리스너 ${t}\n` + JSON.stringify(p, null, 2));
            }
            // 기존 로직 유지: 토큰/설치ID 상태 반영
            if (t === "PUSH_TOKEN" || (t === "PERMISSION_STATUS" && p.token || t === "WEB_READY_ACK")) {
                const tok = p.token || "";
                // alert(`토큰 수신: ${tok}`);
                if (tok) { setDeviceToken(tok); }
                setInstallationId(p.install_id || "");
            }
            // if (t === "PERMISSION_STATUS") {
            //     const granted = !!p.granted;
            //     if (!granted) {
            //         // canAskAgain이 true면 한 번 요청 시도
            //         const canAskAgain = p.canAskAgain ?? true;
            //         if (canAskAgain) {
            //             sendToApp("REQUEST_PERMISSION", { name: "push" });
            //         }
            //     }
            //     // granted=true 이고 token이 없다면, 네이티브가 곧 PUSH_TOKEN을 따로 보낼 수 있음(위 분기에서 처리됨)
            // }
        });

        // 2) 네이티브에 "리스너 준비됨" 알림 → 토큰 재전송 유도 

        sendToApp("WEB_READY", { ts: Date.now() });
        // alert("[WEB→APP] 웹 레디 WEB_READY sent");
        sendToApp("CHECK_PERMISSION", { name: "push" });

        // 3) 이제 부트스트랩/라우팅 
        (async () => {
            try {
                const jwtFromNative = window.Android?.getToken?.();
                const jwtFromWeb = localStorage.getItem("access_token");
                const jwt = jwtFromNative || jwtFromWeb;
                if (jwt) axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
                // await resumeAndRoute();
            } catch {
                setStepIndex(0);
            } finally {
                setBooting(false);
            }
        })();
        return () => off?.();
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
                const { user_id, type, store_business_number } = response.data;
                const finalStoreBusinessNumber = store_business_number || storeBusinessNumber;
                localStorage.setItem("user_id", user_id);
                localStorage.setItem("store_business_number", finalStoreBusinessNumber)
                // alert(finalStoreBusinessNumber)
                // ✅ 사용자 유형에 따라 분기 처리
                if (type === "admin") {
                    navigate("/ads/admin", { state: { type: type } });
                } else if (type === "test") {
                    navigate("/ads/main", { state: { storeBusinessNumber } });
                } else if (type === "user") {                    
                    try {
                        const res = await axios.get(
                            `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/permission`,
                            { params: { user_id } }
                        );
                        const isConfirmed = res.data?.permission_confirmed === 1;
                        if (!isConfirmed) {
                            navigate("/ads/login/permission", { replace: true });
                            return;
                        }
                    }
                    catch (e) {
                        console.error("permission 조회 실패", e);
                    }     
                    navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
                } else {
                    setErrorMessage("지원되지 않는 사용자 유형입니다.");
                }
            }
            else {
                setErrorMessage("아이디 또는 비밀번호가 올바르지 않습니다.");
            }
        } catch (error) {
            console.error("로그인 오류:", error);
            setErrorMessage("서버 오류가 발생했습니다.");
        }
    };

    const handleSignup = () => {
        navigate(`/ads/register`, { state: { storeBusinessNumber } });
    };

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
            // console.log("🔐 로그인 성공:", result);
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
            setErrorMessage("서버 오류가 발생했습니다.");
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

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="이메일을 입력해주세요."
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-100 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                        autoComplete="username"
                    />
                    <input
                        type="password"
                        placeholder="비밀번호를 입력해주세요."
                        className="w-full px-4 py-3 border border-gray-100 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                    />
                    {errorMessage && (
                        <p className="text-red-500 text-sm">{errorMessage}</p>
                    )}

                    {/* <div className="flex items-center py-6">
                        <div className="flex-grow h-px bg-gray-300"></div>
                        <span className="px-4 text-sm text-gray-400">혹은</span>
                        <div className="flex-grow h-px bg-gray-300"></div>
                    </div> */}

                    {/* <div className="space-y-4 pb-8">
                        <button
                            type="button"
                            className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        >
                            <img
                                src={googleLogo}
                                alt="Apple Logo"
                                className="absolute left-4"
                            />
                            <span className="mx-auto text-gray-400">구글 아이디로 로그인</span>
                        </button>
                        <button
                            type="button"
                            className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
                        >

                            <img
                                src={appleLogo}
                                alt="Apple Logo"
                                className="absolute left-4"
                            />
                            <span className="mx-auto text-gray-400">애플 아이디로 로그인</span>
                        </button>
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
                            <img
                                src={naverLogo}
                                alt="Apple Logo"
                                className="absolute left-4"
                            />
                            <span className="mx-auto text-gray-400">네이버 아이디로 로그인</span>
                        </button>
                    </div> */}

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
