import React, { useEffect, useState, useMemo, useRef } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";

import StepAnimator from "./components/detailComponents/StepAnimator";
import TopBackButton from "./components/detailComponents/TopBackButton";
// import useResumeRouter from "../../hooks/Regist/useResumeRouter";
import useNativeAuthBridge from "../../hooks/Regist/useNativeAuthBridge";
import { sendToApp, addAppMessageListener } from "../../bridges/appBridge";
import useAuth from "../../hooks/Regist/useAuth";
// import useStore1Verification from "../../hooks/Regist/useStep6Verification";

import Step0 from "./components/AdsRegistStep0";
import Step1 from "./components/AdsRegistStep1";
import Step2 from "./components/AdsRegistStep2";
import Step3 from "./components/AdsRegistStep3";
import Self0 from "./components/AdsRegistSelf0";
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

// const APPROVED_STEP_INDEX = 15;

export default function AdsRegister() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { session, isAuthed, loading, error } = useAuth();

  // const [stepIndex, setStepIndex] = useState(0);
  const [registerTag, setRegisterTag] = useState("");
  const [booting, setBooting] = useState(true);
  // const [loginStatus, setLoginStatus] = useState(null);

  const [installationId, setInstallationId] = useState("");
  const [, setIsNextEnabled] = useState(false);
  // const [initInfo, setInitInfo] = useState({});
  const [step5Items, setStep5Items] = useState([]);     // [{STORE_NAME, ROAD_NAME, ...}, ...]
  const [step6Shop, setStep6Shop] = useState(null);
  const [storeBusinessNumber, setStoreBusinessNumber] = useState("")
  const [self7Seed, setSelf7Seed] = useState(null);   // {storeName, zonecode, roadAddress, detailAddress}
  // const [ocrResult, setOcrResult] = useState(null);

  // 네이티브 브리지 훅 (콜백은 여기서 바인딩)
  // useNativeAuthBridge({ installationId });
  const { isOK } = useNativeAuthBridge({ installationId });

  const getInitialStep = () => {
    try {
      const raw = new URLSearchParams(window.location.search).get('step');
      if (!raw) return 0;
      if (/^\d+$/.test(raw)) return Number(raw); // 숫자면 그대로
      // 별칭(step1/self4 등)이 오면 아래 alias 매핑 이후에 보정됨
      return 0;
    } catch { return 0; }
  };
  const [stepIndex, setStepIndex] = useState(getInitialStep);

  // 네이티브/토큰 초기 부트스트랩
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

  const goToMain = () => {
    if (storeBusinessNumber) {
      localStorage.setItem("store_business_number", storeBusinessNumber)
      navigate("/ads/main", { replace: true, state: { storeBusinessNumber } })
    } else {
      navigate("/ads/main", {
        replace: true,
        state: { storeBusinessNumber: localStorage.getItem("store_business_number") }
      });
    }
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

  // steps 정의
  // Step 추가 방법
  // { Component: Self3 },  
  // 원하는 위치에 임포트 후 추가
  const steps = [
    { Component: Step0 },

    {
      Component: Step1,
      props: {
        isOK,
        session: { session },
        isAuthed: { isAuthed },
        loading: { loading },
        error: { error }
      }
    },
    { Component: Step2, props: { setIsNextEnabled, targetSelf4: null } },
    { Component: Self0 },
    // { Component: Step3, props: { targetStore1: null } },
    // { Component: Self1 },
    // { Component: Self2, props: { initInfo } },
    // { Component: Self3 },
    {
      Component: Self4,
      props: {
        setStep5Items,
        setSelf7Seed,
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
    {
      Component: Self7,
      props: {
        setStoreBusinessNumber,
        seed: self7Seed,
        targetStep8: null,
      }
    },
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

  // 각 하위페이지의 index 조회
  const indexOf = (Cmp) => steps.findIndex((s) => s.Component === Cmp);

  // goToStep(target)의 target에 인덱스 주입
  // 각 step에서 다른 step들의 idx를 계산할 필요 없이 여기서 idx를 계산하여 이동을 시작할 페이지로 전달 (steps 선언 후에 안전하게 주입) 
  steps[indexOf(Step2)].props.targetSelf4 = indexOf(Self4);
  // steps[indexOf(Step3)].props.targetStore1 = indexOf(Store1);
  steps[indexOf(Self4)].props.targetSelf5 = indexOf(Self5);
  steps[indexOf(Self5)].props.targetSelf6 = indexOf(Self6);
  steps[indexOf(Self4)].props.targetSelf7 = indexOf(Self7);
  steps[indexOf(Self6)].props.targetStep8 = indexOf(Step8);
  steps[indexOf(Self7)].props.targetStep8 = indexOf(Step8); // self7의 prop인 targetStep8에 Step8의 idx 주입 => goToStep(indexOf(Step8))하는 것과 동일
  // steps[indexOf(Self6)].props.targetSelf4 = indexOf(Self4);
  // steps[indexOf(Store1)].props.targetStore2 = indexOf(Store2);
  // 필요하다면 Self3로 점프시키는 타깃도 주입
  // 예) Step2 → Self3로 보내고 싶다면:
  // steps[indexOf(Step2)].props.targetSelf3 = indexOf(Self3);

  // 별칭 → 인덱스 매핑
  // self3: indexOf(Self3),  별칭 추가하기
  const aliasToIndex = useMemo(
    () => ({
      step0: 0,
      self0: indexOf(Self0),
      step1: indexOf(Step1),
      self4: indexOf(Self4),
      self5: indexOf(Self5),
      self6: indexOf(Self6),
      self7: indexOf(Self7),
      step8: indexOf(Step8),
      step9: indexOf(Step9),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step5Items, step6Shop, registerTag] // 실질적으로 steps는 재생성되지 않지만, 안전을 위해 최소 deps
  );

  // 외부 링크: /ads/register?step=... 파라미터를 "초기 1회"만 반영
  // const didInitFromUrlRef = useRef(false);
  // useEffect(() => {
  //   if (didInitFromUrlRef.current) return;
  //   const raw = searchParams.get("step"); // "1" | "self4" | null
  //   if (!raw) {
  //     didInitFromUrlRef.current = true;
  //     return;
  //   }

  //   const toIndex = (v) => {
  //     if (/^\d+$/.test(v)) return Number(v);
  //     const key = String(v).toLowerCase();
  //     const idx = aliasToIndex[key];
  //     return Number.isInteger(idx) ? idx : null;
  //   };

  //   const idx = toIndex(raw);
  //   if (Number.isInteger(idx)) {
  //     const safe = Math.max(0, Math.min(idx, steps.length - 1));
  //     setStepIndex(safe);
  //   }
  //   didInitFromUrlRef.current = true;
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, []);

  // 내부에서 stepIndex가 바뀌면 URL의 ?step=동기화 (다른 쿼리 보존)
  // useEffect(() => {
  //   const next = new URLSearchParams(searchParams);
  //   next.set("step", String(stepIndex));
  //   setSearchParams(next, { replace: true });
  // }, [stepIndex, searchParams, setSearchParams]);
  useEffect(() => {
    const curr = new URLSearchParams(window.location.search).get('step');
    const currStr = curr == null ? null : String(curr);
    const nextStr = String(stepIndex);
    if (currStr !== nextStr) {
      const next = new URLSearchParams(window.location.search);
      next.set('step', nextStr);
      setSearchParams(next, { replace: true });
    }
  }, [stepIndex, setSearchParams]);

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('step');
    if (!raw) return;
    if (/^\d+$/.test(raw)) return; // 숫자면 그대로

    const key = String(raw).toLowerCase();
    const idx = aliasToIndex[key];
    if (Number.isInteger(idx)) setStepIndex(idx);
    // 이후 C의 동기화 이펙트가 URL도 맞춰줌
  }, [aliasToIndex]);


  // 로그인 상태 기반 자동 라우팅 (URL에 step이 없을 때만)
  // useEffect(() => {
  //   if (!loginStatus) return;
  //   if (!didInitFromUrlRef.current) return; // URL 우선

  //   const hasUrlStep = !!searchParams.get("step");
  //   if (hasUrlStep) return;

  //   if (loginStatus === "logout") {
  //     setStepIndex(1);
  //   } else if (loginStatus === "approved") {
  //     setStepIndex(indexOf(Step2));
  //   } else if (loginStatus === "store_ok") {
  //     setStepIndex(indexOf(Step8));
  //   } else if (loginStatus === "active") {
  //     navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [loginStatus, navigate, storeBusinessNumber]);


  if (booting) return <div className="h-screen flex items-center justify-center">로딩…</div>;

  // 렌더 가드: stepIndex를 안전 범위로 클램핑해서 사용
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
    <div className="flex flex-col h-dvh">
      <TopBackButton
        show={stepIndex > 0}
        onClick={() => {
          if (steps[stepIndex].Component === Store1) {
            setStepIndex(indexOf(Step3));
          } else if (steps[stepIndex].Component === Self7) {
            setStepIndex(indexOf(Self4))
          } else if (steps[stepIndex].Component === Step8) {
            setStepIndex(indexOf(Self4))
          } else {
            setStepIndex((prev) => Math.max(prev - 1, 0));
          }
        }}
      />

      <div className="flex-grow min-h-0 relative overflow-y-auto overscroll-contain px-6">
        <StepAnimator stepKey={stepIndex}>
          <CurrentStep {...props} onNext={goNext} goToStep={goToStep} />
        </StepAnimator>
      </div>
    </div>
  );
}
