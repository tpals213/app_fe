import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { toCanvas } from "html-to-image";
import Save from "../../../../assets/image/icon/save.png"
import Saved from "../../../../assets/image/icon/saved.png"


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

const AdsSlider = ({ imageTemplateList, content, title, useOption, checkImages, checkedBox, handleImageClick, storeName, roadName, weather, tag, weekday }) => {
  const [templates, setTemplates] = useState([]);
  const [savedMap, setSavedMap] = useState({});

  const [showSavePopup, setShowSavePopup] = useState(false);
  const [pendingSaveId, setPendingSaveId] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false)

  // title, useOption 값을 변환하여 템플릿 경로 결정
  const folderTitle = titleMap[title] || title;
  const folderUseOption = useOptionMap[useOption] || useOption;
  const couponImgUrl = require("../../../../assets/image/icon/coupon.png");

  // 체크박스
  // const fileInputRef = useRef(null);
  // const [selectedIcon, setSelectedIcon] = useState(null);

  // const handleFileButtonClick = () => {
  //   fileInputRef.current?.click(); // 👉 LuTicketPlus 클릭 시 input 클릭
  // };

  // const handleIconUpload = (event) => {
  //   const file = event.target.files[0];
  //   if (file) {
  //     // const iconUrl = URL.createObjectURL(file);
  //     // setSelectedIcon(iconUrl);
  //     const reader = new FileReader();
  //     reader.onloadend = () => {
  //     setSelectedIcon(reader.result); // ✅ base64 형식
  //   };
  //   reader.readAsDataURL(file); // ✅ base64로 읽기
  //   }
  // };

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const templateModules = [];
        for (let i = 1; i <= 10; i++) {
          if (folderTitle === "intro" && folderUseOption === "1to1" && i === 2) continue; // template_intro_1to1_2 템플릿은 제외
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

  const handleSaveClick = (id) => {
    setPendingSaveId(id);
    setShowSavePopup(true); // 팝업 먼저 띄움
  };

  const confirmSave = () => {
    setSavedMap((prev) => ({
      ...prev,
      [pendingSaveId]: true,
    }));
    setShowSavePopup(false);
    setSaveLoading(true); // ✅ 로딩 시작

    // 저장 로직 실행
    setTimeout(async () => {
      await onSave(pendingSaveId);
      setSaveLoading(false); // ✅ 저장 끝
    }, 0);
  };

  let useOptionPath = "";
  const onSave = async (id) => {
    const index = id;
    let titlePath = "";
    const normalizedTitle = String(title);
    const normalizedUseOption = String(useOption);

    if (["1", "매장 홍보", "상품 소개", "2"].includes(normalizedTitle)) {
      titlePath = "intro";
    } else if (["3", "이벤트"].includes(normalizedTitle)) {
      titlePath = "event";
    }

    if (["1", "인스타스토리", "인스타 스토리", "스토리", "카카오톡", "2"].includes(normalizedUseOption)) {
      useOptionPath = "4to7";
    } else if (["3", "인스타그램", "인스타", "피드", "네이버 밴드", "밴드", "네이버밴드", "6"].includes(normalizedUseOption)) {
      useOptionPath = "1to1";
    }

    let cursorElements = null;
    let editableElements = null;

    try {
      if (id === 0) {
        // ✅ 원본 이미지 저장 (Blob 방식 적용)
        const imageUrl = imageTemplateList[0];
        const response = await fetch(imageUrl);
        const blob = await response.blob();

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `original_image_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
      } else {
        // ✅ 템플릿 캡처
        // console.log(`template_${titlePath}_${useOptionPath}_${index}`)
        const templateElement = document.getElementById(`template_${titlePath}_${useOptionPath}_${index}`);
        if (!templateElement) {
          console.error("템플릿 요소를 찾을 수 없습니다.");
          return;
        }

        cursorElements = templateElement.querySelectorAll(".blinking-cursor");
        cursorElements.forEach((el) => {
          el.classList.remove("blinking-cursor");
          el.classList.add("no-blinking");
        });

        editableElements = templateElement.querySelectorAll(".editable-text");
        editableElements.forEach((el) => {
          el.setAttribute("data-prev-border", el.style.border || "");
          el.style.border = "none";
        });

        let iconElement = null;
        if (checkedBox) {
          iconElement = document.createElement("img");
          iconElement.src = couponImgUrl;
          iconElement.className = "w-16 h-16";
          iconElement.style.position = "absolute";
          iconElement.style.bottom = "28px";  // ✅ bottom-7
          iconElement.style.right = "20px";   // ✅ right-5
          iconElement.style.zIndex = "99";

          templateElement.style.position = "relative"; // 템플릿 요소에 position relative 추가
          templateElement.appendChild(iconElement);
        }

        const canvas = await toCanvas(templateElement, {
          width: templateElement.offsetWidth * 2,
          height: templateElement.offsetHeight * 2,
          style: {
            transform: "scale(2)",
            transformOrigin: "top left",
          },
          cacheBust: true,
        });

        if (iconElement) {
          templateElement.removeChild(iconElement);
        }

        // ✅ Blob으로 변환
        canvas.toBlob((blob) => {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `template_image_${id}_${Date.now()}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
        }, "image/png", 1.0);
      }
    } catch (err) {
      console.error("저장 중 오류 발생:", err);
    } finally {
      if (cursorElements) {
        cursorElements.forEach((el) => {
          el.classList.remove("no-blinking");
          el.classList.add("blinking-cursor");
        });
      }

      if (editableElements) {
        editableElements.forEach((el) => {
          el.style.border = el.getAttribute("data-prev-border") || "";
          el.removeAttribute("data-prev-border");
        });
      }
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
    <div className="flex flex-col pt-4 pb-5">
      <Swiper
        modules={[Pagination]}
        pagination={{
          el: ".custom-pagination",
          clickable: true,
          bulletClass: "custom-bullet",
          bulletActiveClass: "custom-bullet-active",
        }}
        className="w-full h-full relative"
        loop={templates.length + 1 >= 3}
        loopedSlides={templates.length + 1}
        slidesPerView={1.3}
      >
        {/* 원본 이미지 */}
        <SwiperSlide 
          key={0}
            className="swiper-slide flex justify-center"
            style={{
              width: "70.77vw",
              height: useOption === "3" ? "70.77vw" : "122vw",
            }}
          >
            <div
              className="relative w-full aspect-square overflow-hidden"
              style={{
                width: "88vw",
                height: useOption === "3" ? "88vw" : "156.5vw",
                transform:"scale(0.77)", 
                transformOrigin: "top left",
              }}
            onClick={() => handleImageClick(0)}
          >
            <img
              src={imageTemplateList[0]}
              alt="원본"
            />
            
            <div
              className="absolute top-5 right-3 flex justify-center items-center cursor-pointer z-10"
              onClick={(e) => {
                e.stopPropagation();
                handleSaveClick(0); // 
              }}
            >
            {savedMap[0] ? (
              <img src={Saved} alt="saved" style={{ width: "45px", height: "45px" }}/>
            ) : (
              <img src={Save} alt="save" style={{ width: "45px", height: "45px" }}/>
            )}
            </div>
          
            {/* <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer w-16 h-16">
              <img src={checkImages.includes(0) ? require("../../../../assets/image/image/icon/check_icon.png") : require("../../../../assets/image/icon/non_check_icon.png")} alt={checkImages.includes(0) ? "Checked" : "Non-checked"} className="w-full h-full" />
            </div> */}
                      
            {/* 외부 체크박스에 의해 LuTicketPlus 표시 */}              
            {checkedBox && (
              <div
                className="absolute right-5 flex items-center justify-center"
                style={{
                  bottom: useOption === "3" ? "7vw" : "9.5vw"
                }}
              >
                <img 
                  src={require("../../../../assets/image/icon/coupon.png")} 
                  className="w-16 h-16"
                  alt="쿠폰" 
                />
              </div>
            )}
          </div>
        </SwiperSlide>

        {/* 동적 템플릿 */}
        {templates.map(({ id, Component }) => (
          <SwiperSlide 
            key={id} 
            className="swiper-slide flex justify-center"
            style={{
            width: "70.77vw",
            height: useOption === "3" ? "70.77vw" : "122vw",
            }}
          >
            <div
              className="relative w-full aspect-square overflow-hidden"
              style={{
                width: "88vw",
                height: useOption === "3" ? "88vw" : "156.5vw",
                transform:"scale(0.77)", 
                transformOrigin: "top left",
              }}
              onClick={() => handleImageClick(id)}
            >
              <Component
                imageUrl={imageTemplateList[0]}
                text={content}
                storeName={storeName}
                roadName={roadName}
                weather={weather}
                tag={tag}
                weekday={weekday}
              />

              {/* 저장 */}
              <div
                className="absolute top-5 right-3 flex justify-center items-center cursor-pointer z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSaveClick(id); 
                }}
              >
                {saveLoading && pendingSaveId === id ? (
                  <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : savedMap[id] ? (
                  <img src={Saved} alt="saved" style={{ width: "45px", height: "45px" }} />
                ) : (
                  <img src={Save} alt="save" style={{ width: "45px", height: "45px" }} />
                )}
              </div>
              
              {/* <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer w-16 h-16" >
                <img src={checkImages.includes(id) ? require("../../../../assets/image/icon/check_icon.png") : require("../../../../assets/image/icon/non_check_icon.png")} alt={checkImages.includes(id) ? "Checked" : "Non-checked"} className="w-full h-full" />
              </div> */}

              {/* 외부 체크박스에 의해 LuTicketPlus 표시 */}
              {checkedBox && (
                <div 
                  className="absolute right-5 flex items-center justify-center"
                  style={{
                    bottom: useOption === "3" ? "7vw" : "9.5vw"
                  }}
                >
                  <img
                    src={require("../../../../assets/image/icon/coupon.png")}
                    alt="쿠폰"
                    className="w-16 h-16"
                  />
                </div>
              )}    
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* 페이지네이션 */}
      {/* <div className="custom-pagination pt-3 flex justify-center items-center"></div> */}

      {/* 팝업창 */}
      {showSavePopup && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-xl px-6 py-6 w-[80%]">
            <h2 className="text-lg font-bold text-black">생성한 이미지를 저장합니다.</h2>
            <p className="text-sm text-black pt-2">
              저장한 이미지는 내 휴대폰 사진 보관함(갤러리)에 저장되어 향후 재사용 하실 수 있습니다.
            </p>
            <div className="flex justify-end gap-4 pt-6">
              <button
                onClick={() => setShowSavePopup(false)}
                className="text-black text-sm px-4 py-2 rounded-md"
              >
                취소
              </button>
              <button
                onClick={confirmSave}
                className="bg-[#2196F3] text-white text-sm px-4 py-2 rounded-md"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdsSlider;
