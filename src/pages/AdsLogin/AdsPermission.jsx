import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
// import Icon from "../../assets/image/icon/wizMarket_icon.png";
import IcContacts from "../../assets/image/permissions/ic_contacts.png";
import IcStorage from "../../assets/image/permissions/ic_storage.png";
import IcCamera from "../../assets/image/permissions/ic_camera.png";
import Icnotifications from "../../assets/image/permissions/ic_notifications.png";
// import { FiArrowLeft } from "react-icons/fi";
import { sendToApp, addAppMessageListener, postToApp } from "../../bridges/appBridge";


const AdsPermission = () => {
    const navigate = useNavigate();

    // useEffect(() => {
    //     // 앱과 무관하게, 웹 저장소만 기준으로 자동 로그인 검증
    //     const jwt = localStorage.getItem("access_token");
    //     if (!jwt) return;

    //     let cancelled = false;

    //     (async () => {
    //         try {
    //             // 서버: /ads/auto/login  (본문에 access_token 전송)
    //             const { data } = await axios.post(
    //                 `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
    //                 { access_token: jwt },
    //                 { headers: { "Content-Type": "application/json" } }
    //             );

    //             if (cancelled) return;

    //             // ✅ 검증 성공 → 세션/헤더 유지
    //             axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
    //             localStorage.setItem("user_id", String(data.user_id ?? ""));
    //             if (data.store_business_number != null) {
    //                 localStorage.setItem("store_business_number", String(data.store_business_number));
    //             } else {
    //                 localStorage.removeItem("store_business_number");
    //             }
    //             if (data?.status === "active" && data?.store_business_number) {
    //                 navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
    //             }

    //             // (선택) 자동 로그인 성공 상태를 UI에 표시하고 싶다면 별도 state 세팅 가능
    //             // setAutoLoginOk(true);

    //         } catch (err) {
    //             if (cancelled) return;

    //             // ❌ 검증 실패 → 자동 로그인 차단(토큰/헤더 정리)
    //             try { delete axios.defaults.headers.common["Authorization"]; } catch { }
    //             localStorage.removeItem("access_token");
    //             localStorage.removeItem("refresh_token");
    //             localStorage.removeItem("user_id");
    //             localStorage.removeItem("store_business_number");

    //             // (선택) 실패 이유를 보려면 UI에만 표시(알림은 강제 X)
    //             // setAutoLoginOk(false);
    //             // setAutoLoginError(err?.response?.data?.detail || err?.message);
    //         }
    //     })();

    //     return () => { cancelled = true; };
    // }, []);


    useEffect(() => {
        const off = addAppMessageListener((msg) => {
            const t = msg?.type;
            const p = msg?.payload || {};
            if (t === "PUSH_TOKEN") {
                // alert(p.token)
                localStorage.setItem("device_token", p.token || "");
            }

            if (msg?.type === "PERMISSION_STATUS" || msg?.type === "PUSH_TOKEN") {
                const { push } = msg.payload || {};
                const ok = push.granted
                // alert(localStorage.getItem("device_token"))

                if (ok) {
                    axios.post(
                        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/login/permission/confirm`,
                        {},
                        { params: { install_id: localStorage.getItem("install_id") }, headers: { "Content-Type": "application/json" } }
                    ).then(() => {
                        navigate("/ads/register", { replace: true });
                    }).catch((e) => {
                        console.error("permission confirm 실패", e);
                        alert("권한 확인에 실패했습니다. 잠시 후 다시 시도해 주세요.");
                    });
                } else {
                    alert("권한 비동의 시 앱을 사용할 수 없습니다.")
                    onExit();
                }
            }
            if (msg?.type === "INSTALLATION_ID") {
                const { install_id } = msg.payload || {};
                if (install_id) localStorage.setItem("install_id", install_id);
            }
        });

        // 네이티브에게 준비됐다고 알리기 → 즉시 PUSH_TOKEN/INSTALLATION_ID 받기
        sendToApp("WEB_READY", { ts: Date.now() });
        // 필요 시 명시적 요청
        sendToApp("GET_INSTALLATION_ID", { ts: Date.now() });

        return () => off?.();
    }, []);


    const onConfirm = () => {
        sendToApp("REQUEST_PERMISSION", { name: "push" });
    };

    const onExit = () => {
        postToApp({ type: "EXIT_APP" });

        // 3) 폴백(브라우저 환경 대비): 창 닫기 시도
        try { window.close(); } catch (_) { }
    };


    const items = [
        { icon: IcContacts, t: "연락처", d: "1:1문의, 컨시어지 서비스(마케팅 대행), 사용자 확인을 위해 연락처를 수집할 수 있습니다." },
        { icon: IcStorage, t: "저장공간", d: "콜백 메시지/단체 문자 이미지 등록, 자동 문자 발송 번호 리스트 읽기/쓰기를 위해 접근이 필요합니다." },
        { icon: IcCamera, t: "카메라", d: "이미지를 이용한 콜백 메시지/ 단체 문자 사용/ 보관함을 위해 카메라 및 이미지를 담고 있는 폴더, 갤러리의 접근 권한이 필요합니다." },
        { icon: Icnotifications, t: "알림 전송 권한 허용", d: "이벤트, 시스템 알림, 중요소식을 전달하기 위해 필요합니다." },
    ];

    const test = () => {
        navigate("/inapp?url=" + encodeURIComponent("https://www.naver.com"))
    }

    return (
        <div className="p-6">
            <div className="w-full bg-white ">
                {/* <div className="py-6">
                    <img
                        src={Icon}
                        alt="아이콘"
                        className=""
                    />
                </div> */}
                {/* <FiArrowLeft className="w-6 h-6 text-gray-600 mb-6" onClick={goMain} /> */}
                <div className="pb-12">
                    <h1 className="text-3xl font-bold pb-8">앱 접근 권한 안내</h1>
                    <h1 className="text-gray-400">wizMarket 서비스를 이용하기 위해서는 아래 접근 권한에 대해 허용해 주셔야 합니다.</h1>
                </div>

                <button onClick={test}>
                    인앱 열기 테스트
                </button>

                <div className="space-y-4 text-sm">
                    {items.map((item) => (
                        <div className="flex items-start gap-3 pb-2" key={item.t}>
                            <img src={item.icon} alt={item.t} />
                            <div className="flex flex-col space-y-1 font-semibold">
                                <div className="leading-3">{item.t}</div>
                                <ul className="pl-4 text-gray-600">
                                    <li className="list-disc">{item.d}</li>
                                </ul>
                            </div>
                        </div>
                    ))}

                    <div className="flex items-center gap-3 pb-8">
                        <button
                            type="button"
                            onClick={onExit}
                            className="w-1/2 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                        >
                            종료
                        </button>
                        <button
                            type="submit"
                            onClick={onConfirm}
                            id="auto-permission-btn"
                            className="w-1/2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            확인
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdsPermission;
