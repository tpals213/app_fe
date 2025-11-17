// GalleryRegen.jsx

import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Step3 from "./Step3";

const GalleryRegen = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navState = location.state || {};
  const {
    prev,                    // { age, channel, theme, style, bg_prompt, filter, customText }
    data,
    state: originalState,
    origin,
    userCopy = "",
  } = navState;

  const [formData, setFormData] = useState({
    age: prev?.age || "",
    channel: prev?.channel || "",
    theme: prev?.theme || "",
    customText: userCopy || "",
    style: prev?.style || "",
    bg_prompt: prev?.bg_prompt || "",
    filter: prev?.filter || "",
  });

  useEffect(() => {
    if (!origin || !data) {
      // 잘못 들어온 경우: 이전 페이지로 돌려보내기
      navigate(-1);
    }
  }, [origin, data, navigate]);

  if (!origin || !data) {
    return null;
  }

  const updateData = (patch) => {
    setFormData((prevData) => ({
      ...prevData,
      ...patch,
    }));
  };

  const handleBack = () => {
    navigate("/manual/marketing/gallery/result", {
      state: {
        state: originalState,
        data,
        origin,
        userCopy,
      },
    });
  };

  const handleSubmit = () => {
    const {
      age,
      channel,
      theme,
      style,
      bg_prompt,
      filter,
      customText,
    } = formData;

    if (!style) {
      alert("이미지 스타일을 선택해주세요.");
      return;
    }

    navigate("/manual/marketing/camera/loading", {
      state: {
        imageFile: origin,
        channel,
        title: theme,
        age,
        style,
        bg_prompt,
        filter,
        custom_menu: prev.custom_menu,
        category: data.detail_category_name || data.category,
        store_name: data.store_name,
        road_name: data.road_name,
        district_name: data.district_name,
        main: data.main,
        temp: data.temp,
        data,
        customText: (customText || "").trim(),
      },
    });
  };

  return (
    <Step3
      data={formData}
      updateData={updateData}
      onBack={handleBack}
      onSubmit={handleSubmit}
      image={{ imagePreview: origin }}
    />
  );
};

export default GalleryRegen;
