import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import StepAnimator from "./components/detailComponents/StepAnimator";
import TopBackButton from "./components/detailComponents/TopBackButton";

import Step0 from "./components/AdsRegistStep0";
import Step1 from "./components/AdsRegistStep1";
import Step2 from "./components/AdsRegistStep2";
import Step3 from "./components/AdsRegistStep3";
// import Self1 from "./components/AdsRegistSelf1";
// import Self2 from "./components/AdsRegistSelf2";
// import Self3 from "./components/AdsRegistSelf3";
import Self4 from "./components/AdsRegistSelf4";
import Self5 from "./components/AdsRegistSelf5";
import Self6 from "./components/AdsRegistSelf6";
import Self7 from "./components/AdsRegistSelf7";
import Store1 from "./components/AdsRegistStore1";
// import Store2 from "./components/AdsRegistStore2";
// import Store3 from "./components/AdsRegistStore3";
// import Store4 from "./components/AdsRegistStore4";
// import Step4 from "./components/AdsRegistStep4";
import Step8 from "./components/AdsRegistStep8";
import Step9 from "./components/AdsRegistStep9";

// import useResumeRouter from "../../hooks/Regist/useResumeRouter";
import useNativeAuthBridge from "../../hooks/Regist/useNativeAuthBridge";
import { sendToApp, addAppMessageListener } from "../../bridges/appBridge";
import useAuth from "../../hooks/Regist/useAuth";
// import useStore1Verification from "../../hooks/Regist/useStep6Verification";

// const APPROVED_STEP_INDEX = 15;

export default function AdsRegister() {
  const navigate = useNavigate();

  const { session, isAuthed, loading, error } = useAuth(); 

  const [stepIndex, setStepIndex] = useState(0);
  const [registerTag, setRegisterTag] = useState("");
  const [booting, setBooting] = useState(true);
  const [loginStatus, setLoginStatus] = useState(null);

  const [installationId, setInstallationId] = useState("");
  const [, setIsNextEnabled] = useState(false);
  // const [initInfo, setInitInfo] = useState({});
  const [step5Items, setStep5Items] = useState([]);     // [{STORE_NAME, ROAD_NAME, ...}, ...]
  const [step6Shop, setStep6Shop] = useState(null);
  const [storeBusinessNumber, setStoreBusinessNumber] = useState("")
  // const [step7Seed, setStep7Seed] = useState(null);   // {storeName, zonecode, roadAddress, detailAddress}
  // const [ocrResult, setOcrResult] = useState(null);

  // // 네이버 콜백 처리 
  // useEffect(() => {
  //   const params = new URLSearchParams(window.location.search);
  //   const code = params.get("code");
  //   const state = params.get("state");
  //   const err = params.get("error");
  //   if (!code && !err) return; // 콜백 아님이면 바로 종료

  //   (async () => {
  //     setStepIndex(1); // step1로 이동
  //     if (err) {
  //       postToApp({
  //         type: "NAVER_LOGIN_DONE",
  //         payload: { success: false, error: `naver_error:${err}` },
  //       });
  //       window.history.replaceState({}, "", window.location.pathname);
  //       return;
  //     }

  //     const savedState = sessionStorage.getItem("naver_oauth_state") || localStorage.getItem("naver_oauth_state");
  //     const savedRedirect = sessionStorage.getItem("naver_redirect_uri") || localStorage.getItem("naver_redirect_uri");

  //     if (!savedState || savedState !== state) {
  //       const status = 400, msg = "state_mismatch";
  //       console.warn("[NAVER_CALLBACK] 교환 실패", { status, msg });
  //       postToApp({ type: "NAVER_LOGIN_DONE", payload: { success: false, error: `exchange_failed_${status}:${msg}` } });
  //       window.history.replaceState({}, "", window.location.pathname);
  //       return;
  //     }

  //     try {
  //       // ✅ 백엔드 URL이 실제 무엇인지 찍어보자
  //       const resp = await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/naver/exchange`, {
  //         code, state: savedState, redirect_uri: savedRedirect
  //       }, {
  //         headers: { 'Content-Type': 'application/json' },
  //       });

  //       const { data, status } = resp;          // ✅ axios는 data/staus
  //       if (!data?.success) {
  //         const msg = data?.message || "exchange_failed";
  //         alert(`네이버 로그인 실패 ❌\n\n${status} ${msg}`);
  //         console.warn("[NAVER_CALLBACK] 교환 실패", { status, msg });
  //         postToApp({ type: "NAVER_LOGIN_DONE", payload: { success: false, error: `exchange_failed_${status}:${msg}` } });
  //         window.history.replaceState({}, "", window.location.pathname);
  //         return;
  //       }

  //       // ✅ 성공
  //       const { id, name, email } = data.profile || {};
  //       alert(
  //         `네이버 로그인 성공 🎉\n\n` +
  //         `ID: ${id || "-"}\n` +
  //         `이름: ${name || "-"}\n` +
  //         `이메일: ${email || "-"}`
  //       );

  //       postToApp({
  //         type: "NAVER_LOGIN_DONE",
  //         payload: { success: true, profile: data.profile || null },
  //       });



  //     } catch (e) {
  //       const status = e?.response?.status ?? 0;
  //       const msg = e?.response?.data?.message || e?.message || "exchange_failed";
  //       alert(`네이버 로그인 실패 ❌\n\n${status} ${msg}`);
  //       console.error("[NAVER_CALLBACK] 예외 발생", e);
  //       postToApp({
  //         type: "NAVER_LOGIN_DONE",
  //         payload: { success: false, error: `axios_error_${status}:${msg}` },
  //       });
  //     } finally {
  //       // URL 정리 (code/state 제거)
  //       window.history.replaceState({}, "", window.location.pathname);
  //     }

  //   })();
  // }, []); 

  // Store1 훅
  // const storeInfo = useStore1Verification();

  // /resume 라우팅 훅
  // const { resumeAndRoute } = useResumeRouter({ navigate, APPROVED_STEP_INDEX, setStepIndex });

  // 🔽 AdsRegister 컴포넌트 내부 어딘가(기존 useEffect들과 별개로) 추가
  // useEffect(() => {
  //   // 앱과 무관하게, 웹 저장소만 기준으로 자동 로그인 검증
  //   const jwt = localStorage.getItem("access_token");
  //   if (!jwt) return;

  //   let cancelled = false;

  //   (async () => {
  //     try {
  //       // 서버: /ads/auto/login  (본문에 access_token 전송)
  //       const { data } = await axios.post(
  //         `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
  //         { access_token: jwt },
  //         { headers: { "Content-Type": "application/json" } }
  //       );

  //       if (cancelled) return;

  //       // ✅ 검증 성공 → 세션/헤더 유지
  //       axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
  //       localStorage.setItem("user_id", String(data.user_id ?? ""));
  //       if (data.store_business_number != null) {
  //         localStorage.setItem("store_business_number", String(data.store_business_number));
  //       } else {
  //         localStorage.removeItem("store_business_number");
  //       }
  //       setLoginStatus(data?.status ?? null);
  //       if (data?.status === "active" && data?.store_business_number) {
  //         navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
  //       }

  //       // (선택) 자동 로그인 성공 상태를 UI에 표시하고 싶다면 별도 state 세팅 가능
  //       // setAutoLoginOk(true);

  //     } catch (err) {
  //       if (cancelled) return;

  //       // ❌ 검증 실패 → 자동 로그인 차단(토큰/헤더 정리)
  //       try { delete axios.defaults.headers.common["Authorization"]; } catch { }
  //       localStorage.removeItem("access_token");
  //       localStorage.removeItem("refresh_token");
  //       localStorage.removeItem("user_id");
  //       localStorage.removeItem("store_business_number");

  //       // (선택) 실패 이유를 보려면 UI에만 표시(알림은 강제 X)
  //       // setAutoLoginOk(false);
  //       // setAutoLoginError(err?.response?.data?.detail || err?.message);
  //     }
  //   })();

  //   return () => { cancelled = true; };
  // }, []);


  useEffect(() => {
    // 1) 먼저 리스너 붙임 
    const off = addAppMessageListener((msg) => {
      if (msg?.type === 'PUSH_TOKEN' || (msg?.type === 'PERMISSION_STATUS' && msg?.payload?.token)) {
        // const t = msg.payload?.token || "";
        // const p = msg.payload || {};
        // alert(JSON.stringify(p, null, 2));
        setInstallationId(msg.payload?.install_id || "");

      }
    });
    // 2) 네이티브에 "리스너 준비됨" 알림 → 토큰 재전송 유도 
    sendToApp("WEB_READY", { ts: Date.now() });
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



  // 네이티브 브리지 훅 (콜백은 여기서 바인딩)
  // useNativeAuthBridge({ installationId });
  const { isOK } = useNativeAuthBridge({ installationId });


  const goToMain = () => {
    localStorage.setItem("store_business_number", storeBusinessNumber)
    navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
  };

  const goNext = (payload) => {
    // if (payload && typeof payload === "object") {
    //   setInitInfo((prev) => ({ ...prev, ...payload }));
    // }
    if (stepIndex < steps.length - 1) setStepIndex((p) => p + 1);
  };

  // 특정 step으로 이동
  const goToStep = (idx) =>
    setStepIndex((_) => Math.max(0, Math.min(idx, steps.length - 1)));

  const steps = [
    { Component: Step0 },
    { Component: Step1,
      props: {
        isOK:{isOK},
        session:{session},
        isAuthed:{isAuthed},
        loading:{loading},
        error:{error}
      }
     },
    { Component: Step2, props: { setIsNextEnabled, targetSelf4: null } },
    // { Component: Step3, props: { targetStore1: null } },
    // { Component: Self1 },
    // { Component: Self2, props: { initInfo } },
    // { Component: Self3 },
    {
      Component: Self4,
      props: {
        setStep5Items,
        // setStep7Seed,
        targetSelf5: null,
        targetSelf7: null
      },
    },
    {
      Component: Self5,
      props: {
        items: step5Items,
        setStep6Shop,
        targetSelf6: null,
      },
    },
    {
      Component: Self6,
      props: {
        registerTag,
        setRegisterTag,
        setStoreBusinessNumber,
        shop: step6Shop,
        targetSelf4: null,
        targetStep8: null,
      }
    },
    // { Component: Self7, props: { seed: step7Seed } },
    // {
    //   Component: Store1,
    //   props: {
    //     ...storeInfo, // inputRef, file, previewUrl, error, uploading, verified, progress, verificationStatus, bsName, setBsName, bsNum, setBsNum, onFileInputChange, onDrop, onDragOver, onClearFile, onUpload, openPicker, canGoNext
    //     setOcrResult,
    //     targetStore2: null,
    //   }
    // },
    // { Component: Store2, props: { ...storeInfo, ocrResult } },
    // { Component: Store3 },
    // { Component: Store4, props: { registerTag, setRegisterTag } },
    // { Component: Step4, props: { goToMain } },
    { Component: Step8 },
    { Component: Step9, props: { goToMain } },
  ];

  const indexOf = (Cmp) => steps.findIndex((s) => s.Component === Cmp);

  // ✅ target 인덱스 주입 (steps 선언 후에 안전하게 주입)
  steps[indexOf(Step2)].props.targetSelf4 = indexOf(Self4);
  // steps[indexOf(Step3)].props.targetStore1 = indexOf(Store1);
  steps[indexOf(Self4)].props.targetSelf5 = indexOf(Self5);
  steps[indexOf(Self5)].props.targetSelf6 = indexOf(Self6);
  steps[indexOf(Self4)].props.targetSelf7 = indexOf(Self7);
  steps[indexOf(Self6)].props.targetStep8 = indexOf(Step8);
  // steps[indexOf(Self6)].props.targetSelf4 = indexOf(Self4);
  // steps[indexOf(Store1)].props.targetStore2 = indexOf(Store2);


  useEffect(() => {
    if (!loginStatus) return;
    if (loginStatus === "approved") {
      setStepIndex(indexOf(Step2));
    } else if (loginStatus === "store_ok") {
      setStepIndex(indexOf(Step8));
    } else if (loginStatus === "active") {
      navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
    }
  }, [loginStatus, navigate, storeBusinessNumber]);


  if (booting) return <div className="h-screen flex items-center justify-center">로딩…</div>;

  // ✅ 렌더 가드: stepIndex를 안전 범위로 클램핑해서 사용
  const maxIndex = steps.length - 1;
  const safeIndex = Math.max(0, Math.min(stepIndex, maxIndex));

  // 혹시라도 비정상 상태면(정말 드물지만) 리셋/로딩 처리
  if (!steps[safeIndex]) {
    setStepIndex(0);
    return <div className="h-screen flex items-center justify-center">로딩…</div>;
  }

  const CurrentStep = steps[stepIndex].Component;
  const { props = {} } = steps[stepIndex];

  return (
    <div className="flex flex-col h-screen">
      <TopBackButton
        show={stepIndex > 0}
        onClick={() => {
          if (steps[stepIndex].Component === Store1) {
            setStepIndex(indexOf(Step3));
          } else {
            setStepIndex((prev) => Math.max(prev - 1, 0));
          }
        }}
      />

      <div className="flex-grow relative overflow-hidden px-6">
        <StepAnimator stepKey={stepIndex}>
          <CurrentStep {...props} onNext={goNext} goToStep={goToStep} />
        </StepAnimator>
      </div>
    </div>
  );
}
