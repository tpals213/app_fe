import React, { useState, useEffect } from "react";
import Icon from "../../../assets/image/icon/wizMarket_icon.png";
// import kakao from "../../../assets/image/login/kakao_icon.png";
import google from "../../../assets/image/login/google_icon.png";
// import naver from "../../../assets/image/login/naver_icon.png";
// import apple from "../../../assets/image/login/apple_icon.png";
import { postToApp, addAppMessageListener } from "../../../bridges/appBridge";
// import { secureState } from "../../../hooks/secureState"
import useNativeAuthBridge from "../../../hooks/Regist/useNativeAuthBridge";

const AdsRegistStep1 = ({ onNext }) => {
    const { isGoogleOK } = useNativeAuthBridge({ resumeAndRoute: () => { } });

    // ▼ 로그아웃 송수신 상태 (간단 표시용)
    const [signoutPending, setSignoutPending] = useState(false);
    const [signoutOk, setSignoutOk] = useState(null); // null | true | false
    const [signoutErr, setSignoutErr] = useState("");

    const normalizeResult = (payloadMaybe) => {
        // ✅ payload가 없거나, success/ok가 "루트"에 오는 경우까지 커버
        let payload = payloadMaybe;
        if (!payload) return { ok: false, error: "no payload" };

        // 문자열(JSON)로 오는 경우
        if (typeof payload === "string") {
            try { return normalizeResult(JSON.parse(payload)); }
            catch { return { ok: false, error: payload }; }
        }

        // 혹시 루트가 { type, success, ... } 형태일 수도 있어 대비
        if (payload && payload.type && ("success" in payload || "ok" in payload)) {
            payload = { success: payload.success, ok: payload.ok, ...payload };
        }

        // 문자열 "true"/"ok" 케이스까지 흡수
        const truthy = (v) =>
            v === true || v === "true" || v === "ok" || v === "OK" || v === 1 || v === "1";

        const ok =
            typeof payload.ok === "boolean" ? payload.ok
                : typeof payload.success === "boolean" ? payload.success
                    : truthy(payload.ok) || truthy(payload.success) ||
                    payload.status === "ok" || payload.result === "ok";

        const error =
            payload.error ||
            payload.detail ||
            payload.message ||
            payload.reason ||
            payload.code ||
            (ok ? "" : "unknown error");

        return { ok: !!ok, error };
    };

    useEffect(() => {
        const unsubscribe = addAppMessageListener((msg, e) => {
            try {
                const raw = e?.data ?? msg;
                const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;

                // ✅ 타입 매칭: SIGNOUT_RESULT만 처리
                if (!parsed || parsed.type !== "SIGNOUT_RESULT") return;

                // ✅ 기본은 parsed.payload, 없으면 parsed 자체도 후보로
                const payloadCandidate = parsed.payload ?? parsed;

                const { ok, error } = normalizeResult(payloadCandidate);

                setSignoutPending(false);
                setSignoutOk(ok);
                setSignoutErr(ok ? "" : (error || "로그아웃 실패(앱 응답)"));

                // 🔎 콘솔 대신, 앱으로 디버그 송신 → RN onMessage 로그가 Logcat에 찍힘
                postToApp({
                    type: "SEND_DEBUG",
                    payload: {
                        phase: "SIGNOUT_RESULT",
                        receivedAt: Date.now(),
                        parsed,                     // 1차 파싱
                        payload: payloadCandidate,  // 실제 판별에 사용한 payload
                        normalized: { ok, error },  // 정규화 결과
                    },
                });
            } catch (err) {
                setSignoutPending(false);
                setSignoutOk(false);
                setSignoutErr("웹 수신 파싱 오류");
                postToApp({
                    type: "SEND_DEBUG",
                    payload: {
                        phase: "SIGNOUT_RESULT_PARSE_ERROR",
                        receivedAt: Date.now(),
                        error: String(err?.message || err),
                    },
                });
            }
        });

        return () => { try { unsubscribe?.(); } catch { } };
    }, []);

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

    // const handleNoRoute = () => {
    //     console.log(1);
    // }

    const handleSignoutTest = () => {
        setSignoutPending(true);
        setSignoutOk(null);
        setSignoutErr("");

        const message = { type: "START_SIGNOUT" }; // ✅ 규격 고정

        // 디버그 로그(선택)
        window.dispatchEvent(
            new MessageEvent("message", {
                data: JSON.stringify({ type: "SEND_DEBUG", payload: message }),
            })
        );
        // alert(JSON.stringify(message))

        postToApp(message);

        // 앱 없는 브라우저 환경일 때는 단순 표시만
        if (
            !window.ReactNativeWebView?.postMessage &&
            !window.webkit?.messageHandlers?.appBridge?.postMessage
        ) {
            setSignoutPending(false);
            setSignoutOk(true); // 폴백: 전송불가지만, 화면 테스트용 표시
        }
    };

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
                    {/* <button
              type="button"
              className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition"
              onClick={handleKakaoLogin}
          >
              <img src={kakao} alt="kakao Logo" className="absolute left-4" />
              <span className="mx-auto text-gray-400">카카오 아이디로 시작하기</span>
          </button>

          <button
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
                    {/* 로그아웃 테스트 (전송→응답 수신만) */}
                    <button
                        type="button"
                        className="relative flex items-center w-full py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-100 transition disabled:opacity-60"
                        onClick={handleSignoutTest}
                        disabled={signoutPending}
                    >
                        <span className="mx-auto text-gray-400">
                            {signoutPending
                                ? "로그아웃 진행 중..."
                                : signoutOk === true
                                    ? "로그아웃 응답: OK"
                                    : signoutOk === false
                                        ? `로그아웃 응답: 실패${signoutErr ? ` (${signoutErr})` : ""}`
                                        : "로그아웃 테스트"}
                        </span>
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
                    disabled={!isGoogleOK}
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
