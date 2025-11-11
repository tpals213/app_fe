import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Step1 from "./Step1";
import Step2 from "./Step2";
import Step3 from "./Step3";

export default function Gallery() {
  const navigate = useNavigate();
  const location = useLocation();
  const baseState = location.state || {};

  // 현재 스텝
  const [step, setStep] = useState(1);

  // Step1: 이미지 정보
  const [imageState, setImageState] = useState({
    imageFile: baseState.imageFile || null,
    imagePreview:
      baseState.imageDataUrl || baseState.imagePreview || null,
    imageUri: baseState.imageUri || null,
  });

  // Step2: Placeholder 입력 값
  const [menuState, setMenuState] = useState({
    customMenu: baseState.customMenu || "",
    category: baseState.category || "",
    userMenu: baseState.userMenu || "",
  });

  // Step3: 옵션 값
  const [optionState, setOptionState] = useState({
    customer: "",
    channel: "",
    topic: "",
    style: "",
  });


  // Step2에서 사용하는 updateData
  const updateMenuState = (patch) =>
    setMenuState((prev) => ({ ...prev, ...patch }));

  // Step3에서 사용하는 updateData
  const updateOptionState = (patch) =>
    setOptionState((prev) => ({ ...prev, ...patch }));

  // 최종 이동 (Step3 → 결과 페이지)
  const goResult = () => {
    navigate("/manual/marketing/camera/loading", {
      replace: true,
      state: {
        // 이미지
        imageFile: imageState.imageFile,
        imageUri: imageState.imageUri,
        // Step2 값
        custom_menu: menuState.customMenu,
        category: baseState?.detail_category_name,
        // Step3 값
        age: optionState.customer,
        channel: optionState.channel,
        title: optionState.topic,
        style: optionState.style,
        // 매장 정보
        store_name: baseState?.store_name,
        road_name: baseState?.road_name,
        district_name: baseState?.district_name,
        main: baseState?.main,
        temp: baseState?.temp,
        data: baseState,

      },
    });
  };

  // 스텝 렌더링
  if (step === 1) {
    return (
      <Step1
        data={baseState}
        image={imageState}
        setImage={setImageState}
        onNext={() => setStep(2)}
        onBack={() => navigate(-1)}
      />
    );
  }

  if (step === 2) {
    return (
      <Step2
        data={menuState}
        userMenu={menuState.userMenu}
        updateData={updateMenuState}
        onNext={() => setStep(3)}
        onBack={() => setStep(1)}
      />
    );
  }

  return (
    <Step3
      data={optionState}
      updateData={updateOptionState}
      onBack={() => setStep(2)}
      onSubmit={goResult}
    />
  );
}
