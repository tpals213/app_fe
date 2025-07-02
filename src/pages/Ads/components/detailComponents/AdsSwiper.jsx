import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { toCanvas } from "html-to-image";
import Save from "../../../../assets/icon/save.png"
import Saved from "../../../../assets/icon/saved.png"


// title, useOption 값에 따라 폴더명을 변환하는 매핑 객체
const titleMap = {
  1: "intro",
  2: "intro",
  3: "event",
};

const useOptionMap = {
  1: "4to7",
  2: "4to7",
  3: "1to1",
  "문자메시지": "4to7",
  "": "4to7",

};

const AdsSwiper = ({ imageTemplateList, content, title, useOption, checkImages, handleImageClick, storeName, roadName, weather, tag, weekday, isCaptured }) => {
  const [templates, setTemplates] = useState([]);
  const [savedMap, setSavedMap] = useState({});



  // title, useOption 값을 변환하여 템플릿 경로 결정
  const folderTitle = titleMap[title] || title;
  const folderUseOption = useOptionMap[useOption] || useOption;

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const templateModules = [];
        for (let i = 1; i <= 10; i++) {
          try {
            const module = await import(`../../../../pages/Ads/template/${folderTitle}/${folderUseOption}/Template${i}.jsx`);
            templateModules.push({ id: i, Component: module.default });
          } catch (error) {
            if (error.message.includes("Cannot find module")) {
              continue; // 파일이 없으면 건너뜀
            } else {
              throw error; // 다른 오류는 그대로 발생
            }
          }
        }
        setTemplates(templateModules);
      } catch (error) {
        console.error("템플릿을 불러오는 중 오류 발생:", error);
      }
    };

    loadTemplates();
  }, [folderTitle, folderUseOption]); // ✅ `useEffect`의 의존성을 최소화하여 ESLint 경고 해결

  const handleSave = (id) => {
    // ✅ 먼저 UI 상태부터 토글
    setSavedMap((prev) => {
      const updated = {
        ...prev,
        [id]: !prev[id],
      };
      return updated;
    });

    // ✅ 저장은 비동기로 수행 (UI 반응 빠르게)
    setTimeout(() => {
      onSave(id); // await 제거 – 사용자 체감상 빠르게
    }, 0);
  };




  const onSave = async (id) => {
    try {
      if (id === 0) {
        // 1. 원본 이미지 저장
        const imageUrl = imageTemplateList[0];
        const link = document.createElement("a");
        link.href = imageUrl;
        link.download = `original_image_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // 2. 템플릿 캔버스 캡처 저장
        const slides = document.querySelectorAll(".swiper-slide");
        const targetSlide = [...slides].find((el) =>
          el.classList.contains("swiper-slide-active")
        );

        if (!targetSlide) {
          console.error("활성 템플릿 슬라이드를 찾을 수 없습니다.");
          return;
        }

        const canvas = await toCanvas(targetSlide, {
          cacheBust: true,
        });

        const imageData = canvas.toDataURL("image/png", 1.0);

        const link = document.createElement("a");
        link.href = imageData;
        link.download = `template_image_${id}_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error("저장 중 오류 발생:", err);
    }
  };



  if (!imageTemplateList || imageTemplateList.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center rounded-[16px] text-white pb-4">
        <p>이미지가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center items-center rounded-[16px] text-white pb-4">
      <Swiper
        modules={[Pagination]}
        pagination={{
          el: ".custom-pagination",
          clickable: true,
          bulletClass: "custom-bullet",
          bulletActiveClass: "custom-bullet-active",
        }}
        className="w-full h-full relative"
      >
        {/* 원본 이미지 */}
        <SwiperSlide key={0}>
          <div className="flex justify-center items-center relative pt-4 pb-4" onClick={() => handleImageClick(0)}>
            <img src={imageTemplateList[0]} alt="원본" className="max-w-full object-cover" />
            <div
              className="absolute top-8 right-3 flex justify-center items-center cursor-pointer z-10"
              onClick={(e) => {
                e.stopPropagation();
                handleSave(0); // 원본이면 0
              }}
            >
              {savedMap[0] ? (
                <img src={Saved} alt="saved" className="" />
              ) : (
                <img src={Save} alt="save" className="" />
              )}
            </div>

            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer w-16 h-16">
              <img src={checkImages.includes(0) ? require("../../../../assets/icon/check_icon.png") : require("../../../../assets/icon/non_check_icon.png")} alt={checkImages.includes(0) ? "Checked" : "Non-checked"} className="w-full h-full" />
            </div>
          </div>
        </SwiperSlide>

        {/* 동적 템플릿 */}
        {templates.map(({ id, Component }) => (
          <SwiperSlide key={id}>
            <div className="flex justify-center items-center relative pt-4 pb-4" onClick={() => handleImageClick(id)}>
              <Component imageUrl={imageTemplateList[0]} text={content} storeName={storeName} roadName={roadName} weather={weather} tag={tag} weekday={weekday} isCaptured={isCaptured} />
              <div
                className="absolute top-8 right-3 flex justify-center items-center cursor-pointer z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSave(id); // 원본이면 0
                }}
              >
                {savedMap[id] ? (
                  <img src={Saved} alt="saved" className="" />
                ) : (
                  <img src={Save} alt="save" className="" />
                )}
              </div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer w-16 h-16" >
                <img src={checkImages.includes(id) ? require("../../../../assets/icon/check_icon.png") : require("../../../../assets/icon/non_check_icon.png")} alt={checkImages.includes(id) ? "Checked" : "Non-checked"} className="w-full h-full" />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* 페이지네이션 */}
      <div className="custom-pagination pt-4 flex justify-center items-center"></div>
    </div>
  );
};

export default AdsSwiper;
