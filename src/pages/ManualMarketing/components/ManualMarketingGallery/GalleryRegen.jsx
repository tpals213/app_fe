// GalleryRegen.jsx

import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Step3 from "./Step3";

const GalleryRegen = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { state } = location || {};
  const {
    originImage,
    data,
    prev, // { age, channel, theme, style, bg_prompt, filter, customText }
  } = state || {};

  const [formData, setFormData] = useState({
    age: prev?.age || "",
    channel: prev?.channel || "",
    theme: prev?.theme || "",
    customText: prev?.customText || "",
    style: prev?.style || "",
    bg_prompt: prev?.bg_prompt || "",
    filter: prev?.filter || "",
  });

  useEffect(() => {
    if (!originImage || !data) {
      // 잘못 들어온 경우: 이전 페이지로 돌려보내기
      navigate(-1);
    }
  }, [originImage, data, navigate]);

  if (!originImage || !data) {
    return null;
  }

  const updateData = (patch) => {
    setFormData((prevData) => ({
      ...prevData,
      ...patch,
    }));
  };

  const handleBack = () => {
    navigate(-1);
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
        imageFile: originImage,
        originImage,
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
      image={{ imagePreview: originImage }}
    />
  );
};

export default GalleryRegen;
