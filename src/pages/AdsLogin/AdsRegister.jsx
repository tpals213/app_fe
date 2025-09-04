import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import StepAnimator from "./components/detailComponents/StepAnimator";
import TopBackButton from "./components/detailComponents/TopBackButton";

import Step0 from "./components/AdsRegistStep0";
import Step1 from "./components/AdsRegistStep1";
import Step2 from "./components/AdsRegistStep2";
import Step3Choice from "./components/AdsRegistStep3Choice";
import Step3 from "./components/AdsRegistStep3";
import Step4 from "./components/AdsRegistStep4";
import Step5 from "./components/AdsRegistStep5";
import Step6 from "./components/AdsRegistStep6";
import Step7 from "./components/AdsRegistStep7";
import Step7Done from "./components/AdsRegistStep7Done";
import Step8 from "./components/AdsRegistStep8";
import Step9 from "./components/AdsRegistStep9";

import useResumeRouter from "../../hooks/Regist/useResumeRouter";
import useNativeAuthBridge from "../../hooks/Regist/useNativeAuthBridge";
import useStep6Verification from "../../hooks/Regist/useStep6Verification";

const APPROVED_STEP_INDEX = 7;

export default function AdsRegister() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [registerTag, setRegisterTag] = useState("");
  const [booting, setBooting] = useState(true);

  const [deviceToken, setDeviceToken] = useState("");
  const [installationId, setInstallationId] = useState("");
  const [, setIsNextEnabled] = useState(false);
  const [initInfo, setInitInfo] = useState({});

  // Step6 훅
  const step6 = useStep6Verification();

  // /resume 라우팅 훅
  const { resumeAndRoute } = useResumeRouter({ navigate, APPROVED_STEP_INDEX, setStepIndex });

  // 부트스트랩
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const jwtFromNative = window.Android?.getToken?.();
        const jwtFromWeb = localStorage.getItem("access_token");
        const jwt = jwtFromNative || jwtFromWeb;
        if (jwt) axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
        await resumeAndRoute();
      } catch {
        setStepIndex(0);
      } finally {
        setBooting(false);
      }
    };
    bootstrap();
  }, [resumeAndRoute]);

  // 네이티브 브리지 훅 (콜백은 여기서 바인딩)
  useNativeAuthBridge({ deviceToken, installationId, resumeAndRoute });
  useEffect(() => {
    window.receiveFcmToken = (token, installId) => {
      setDeviceToken(token);
      setInstallationId(installId);
    };
    return () => { delete window.receiveFcmToken; };
  }, []);

  const goToMain = async () => { /* ... */ };
  const goNext = (payload) => {
    if (payload && typeof payload === "object") {
      setInitInfo((prev) => ({ ...prev, ...payload }));
    }
    if (stepIndex < steps.length - 1) setStepIndex((p) => p + 1);
  };

  // 실패 시 특정 step으로 이동
  const goToStep = (idx) =>
    setStepIndex((_) => Math.max(0, Math.min(idx, steps.length - 1)));

  const steps = [
    { Component: Step0 },
    { Component: Step1 },
    { Component: Step2, props: { setIsNextEnabled } },
    { Component: Step3Choice },
    { Component: Step3 },
    { Component: Step4, props: { initInfo, goToStep } },
    { Component: Step5 },
    {
      Component: Step6,
      props: {
        ...step6, // inputRef, file, previewUrl, error, uploading, verified, progress, verificationStatus, bsName, setBsName, bsNum, setBsNum, onFileInputChange, onDrop, onDragOver, onClearFile, onUpload, openPicker, canGoNext
      }
    },
    { Component: Step7, props: { registerTag, setRegisterTag } },
    { Component: Step7Done, props: { goToMain } },
    { Component: Step8 },
    { Component: Step9, props: { goToMain } },
  ];

  const indexOf = (Cmp) => steps.findIndex((s) => s.Component === Cmp);

  if (booting) return <div className="h-screen flex items-center justify-center">로딩…</div>;

  const CurrentStep = steps[stepIndex].Component;
  const { props = {} } = steps[stepIndex];

  return (
    <div className="flex flex-col h-screen">
      <TopBackButton
        show={stepIndex > 0}
        onClick={() => {
          if (steps[stepIndex].Component === Step6) {
            setStepIndex(indexOf(Step3Choice));
          } else {
            setStepIndex((prev) => Math.max(prev - 1, 0));
          }
        }}
      />

      <div className="flex-grow relative overflow-hidden px-6">
        <StepAnimator stepKey={stepIndex}>
          <CurrentStep {...props} onNext={goNext} goToStep={goToStep} targetStep6={indexOf(Step6)} />
        </StepAnimator>
      </div>
    </div>
  );
}
