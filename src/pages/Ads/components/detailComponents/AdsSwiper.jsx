import React, { useState, useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { toCanvas } from "html-to-image";
import Save from "../../../../assets/image/icon/download.png"
import Saved from "../../../../assets/image/icon/download_reverse.png"
import { withCaptureGuards, getCapturePreset, getCaptureScale } from "../../../../hooks/captureDebug";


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
  4: "1to1",
  5: "4to7",
  6: "1to1",
  7: "1to1",
  "문자메시지": "4to7",
  "": "4to7",

};

const AdsSwiper = ({ imageTemplateList, content, title, useOption, checkImages, checkedBox, handleImageClick, storeName, roadName, weather, tag, weekday }) => {
  const swiperRef = useRef(null)
  const [templates, setTemplates] = useState([]);
  const [savedMap, setSavedMap] = useState({});

  const [showSavePopup, setShowSavePopup] = useState(false);
  const [pendingSaveId, setPendingSaveId] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false)

  // title, useOption 값을 변환하여 템플릿 경로 결정
  const folderTitle = titleMap[title] || title;
  const folderUseOption = useOptionMap[useOption] || useOption;
  const couponImgUrl = require("../../../../assets/image/icon/coupon.png");

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const templateModules = [];
        for (let i = 1; i <= 10; i++) {
          if (folderTitle === "intro" && folderUseOption === "4to7" && (i === 1 || i === 3)) continue; // template_intro_4to7_1, 3 템플릿은 제외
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
    setSaveLoading(true);

    // 저장 로직 실행
    setTimeout(async () => {
      await onSave(pendingSaveId);
      setSaveLoading(false);
    }, 0);
  };


  // 유틸: 이미지 URL → base64 (fetch 시도 후 실패하면 canvas로 폴백)
  async function imageUrlToBase64(src) {
    // 이미 data URL이면 그대로 반환
    if (typeof src === "string" && src.startsWith("data:")) return src;
    // 1) fetch -> blob -> FileReader
    try {
      const res = await fetch(src, { cache: "no-store" });
      const blob = await res.blob();
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      return base64; // "data:image/...;base64,...."
    } catch (_) {
      // 2) canvas 폴백 (서버가 CORS 허용해야 동작)
      await new Promise((r) => setTimeout(r, 0));
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      const base64 = await new Promise((resolve, reject) => {
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL("image/png", 1.0));
          } catch (e) {
            reject(e);
          }
        };
        img.onerror = reject;
        img.src = src;
      });
      return base64;
    }
  }

  const onSave = async (id) => {
    const index = id;

    let useOptionPath = "";
    let titlePath = "";
    const normalizedTitle = String(title);
    const normalizedUseOption = String(useOption);

    if (["1", "매장홍보", "상품소개", "2"].includes(normalizedTitle)) {
      titlePath = "intro";
    } else if (["3", "이벤트"].includes(normalizedTitle)) {
      titlePath = "event";
    }

    if (["1", "인스타스토리", "스토리", "카카오톡", "2", "인스타 스토리"].includes(normalizedUseOption)) {
      useOptionPath = "4to7";
    } else if (["3", "인스타그램", "인스타", "피드"].includes(normalizedUseOption)) {
      useOptionPath = "1to1";
    }

    let cursorElements = null;
    let editableElements = null;


    function getActiveTemplateRoot({ titlePath, useOptionPath, index }) {
      // 1) 활성 슬라이드 엘리먼트 얻기
      const activeSlide =
        document.querySelector(".swiper-slide-duplicate-active") ||
        document.querySelector(".swiper-slide-active");
      if (!activeSlide) return null;

      // 2) 이 슬라이드 내부에서만 루트를 찾는다
      //    2-1) 고유 id 패턴이 있다면 우선 시도
      const byId = activeSlide.querySelector(
        `#template_${titlePath}_${useOptionPath}_${index}`
      );
      if (byId) return byId;

      //    2-2) data-마커가 있다면(권장) 그것도 시도
      const byMarker = activeSlide.querySelector('[data-capture-root="1"]');
      if (byMarker) return byMarker;

      //    2-3) 마지막 수단: 템플릿 루트로 추정되는 최상위 div
      //         (필요 시 템플릿에 공통 클래스/마커를 추가해 정확도를 높이세요)
      return activeSlide.querySelector("[id^='template_']") || null;
    }

    try {
      if (id === 0) {
        // ✅ 원본도 템플릿과 동일하게: Base64로 네이티브에 전달
        const imageUrl = imageTemplateList[0];
        const base64 = await imageUrlToBase64(imageUrl);
        const filename = `original_image_${Date.now()}.png`;
        if (window.ReactNativeWebView?.postMessage) {
          // 네이티브에서 MediaStore에 저장
          // (필요 시 두 번째 파라미터로 파일명 전달하도록 네이티브 시그니처 확장 권장)
          try {
            window.ReactNativeWebView.postMessage(
              JSON.stringify({
                type: "DOWNLOAD_IMAGE",
                payload: { dataUrl: base64, filename },
              })
            );
          } catch {
            alert("이미지 저장 실패")
            // 구 시그니처(파라미터 1개) 호환
            window.Android.saveCapturedImageBase64(base64);
          }
        } else {
          // 브라우저 환경 폴백: 다운로드
          const a = document.createElement("a");
          a.href = base64;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
      } else {
        // 템플릿 캡처 → dataURL(JPEG) 생성
        // const templateElement = document.getElementById(`template_${titlePath}_${useOptionPath}_${index}`);
        const templateElement = getActiveTemplateRoot({
          titlePath,
          useOptionPath,
          index,
        });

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
          iconElement.className = "w-16 h-16 object-contain";
          iconElement.style.position = "absolute";
          iconElement.style.bottom = "28px";
          iconElement.style.right = "20px";
          iconElement.style.zIndex = "99";

          templateElement.style.position = "relative"; // 템플릿 요소에 position relative 추가
          templateElement.appendChild(iconElement);
        }

        const { width, height } = getCapturePreset(useOptionPath);
        const scale = getCaptureScale();

        const prevId = templateElement.id;
        const tempId = `capture_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        templateElement.id = tempId;

        let canvas;

        try {
          canvas = await withCaptureGuards({
            templateId: `template_${titlePath}_${useOptionPath}_${index}`,
            fallbackSrc: imageTemplateList[0],  // 원본 base64
            captureFn: (el) => toCanvas(el, {
              cacheBust: true,
              useCORS: true,
              width: el.offsetWidth * 2,
              height: el.offsetHeight * 2,
              style: { transform: "scale(2)", transformOrigin: "top left" },
            }),
            debugLabel: "AdsSwiper.onSave",
            targetWidth: width,               // ← 격리 캡처 크기
            targetHeight: height,
            scale,                        // 메모리 부족 시 1~1.5로
            runSerializationProbe: true, // 첫 진단 땐 On
            runPixelProbe: true,         // 첫 진단 땐 On
          });
        } catch { 
          alert("canvas failed")
        } finally {
          if (prevId) templateElement.id = prevId;
          else templateElement.removeAttribute("id");
        }

        // 🔸 PNG 대신 JPEG로 압축 (브릿지 안정성/용량 ↓)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const filename = `template_image_${index}_${Date.now()}.jpg`;

        // RN(WebView)로 전송
        if (window.ReactNativeWebView?.postMessage) {
          window.ReactNativeWebView.postMessage(
            JSON.stringify({
              type: "DOWNLOAD_IMAGE",
              payload: { dataUrl: dataUrl, filename },
            })
          );
        } else {
          // 브라우저 폴백: 바로 다운로드
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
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
        loop={templates.length + 1 >= 3}
        onSlideChange={(swiper) => {
          const index = swiper.realIndex; // 현재 슬라이드 인덱스
          const id = index === 0 ? 0 : templates[index - 1]?.id; // 첫 슬라이드는 원본이므로 id 0
          handleImageClick(id); // ✅ 자동 실행
        }} //onSlideChange 추가됨
        onSwiper={(swiper) => (swiperRef.current = swiper)}
      >
        {/* 원본 이미지 */}
        <SwiperSlide key={0}>
          {/* <div className="flex justify-center items-center relative pt-4 pb-4" onClick={() => handleImageClick(0)}> */}
          <div className="flex justify-center items-center relative pt-4 pb-4">
            <img src={imageTemplateList[0]} alt="원본" className="max-w-full object-cover" />
            <div
              className="absolute top-8 right-3 flex justify-center items-center cursor-pointer z-10"
              onClick={(e) => {
                e.stopPropagation();
                handleSaveClick(0); // ✅ 팝업 먼저 띄움
              }}
            >
              {savedMap[0] ? (
                <img src={Saved} alt="saved" className="" />
              ) : (
                <img src={Save} alt="save" className="" />
              )}
            </div>

            {/* <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer w-16 h-16">
              <img src={checkImages.includes(0) ? require("../../../../assets/image/icon/check_icon.png") : require("../../../../assets/image/icon/non_check_icon.png")} alt={checkImages.includes(0) ? "Checked" : "Non-checked"} className="w-full h-full" />
            </div> */}

            {/* 외부 체크박스에 의해 LuTicketPlus 표시 */}
            {/* {checkedBox && (
              <div className="absolute bottom-11 right-5 flex items-center justify-center">
                <img src={require("../../../../assets/image/icon/coupon.png")}
                  alt="쿠폰"
                  className="w-16 h-16"
                />
            </div>
            )} */}
          </div>
        </SwiperSlide>

        {/* 동적 템플릿 */}
        {templates.map(({ id, Component }) => (
          <SwiperSlide key={id}>
            <div className="flex justify-center items-center relative pt-4 pb-4" onClick={() => handleImageClick(id)}>
              <Component imageUrl={imageTemplateList[0]} text={content} storeName={storeName} roadName={roadName} weather={weather} tag={tag} weekday={weekday} />
              <div
                className="absolute top-8 right-3 flex justify-center items-center cursor-pointer z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSaveClick(id); // ✅ 팝업 먼저 띄움
                }}
              >
                {saveLoading && pendingSaveId === id ? (
                  <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : savedMap[id] ? (
                  <img src={Saved} alt="saved" className="" />
                ) : (
                  <img src={Save} alt="save" className="" />
                )}
              </div>
              {/* <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer w-16 h-16" >
                <img src={checkImages.includes(id) ? require("../../../../assets/image/icon/check_icon.png") : require("../../../../assets/image/icon/non_check_icon.png")} alt={checkImages.includes(id) ? "Checked" : "Non-checked"} className="w-full h-full" />
              </div> */}
              {/* 외부 체크박스에 의해 LuTicketPlus 표시 */}
              {checkedBox && (
                <div className="absolute bottom-11 right-5 flex items-center justify-center">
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
      <div className="custom-pagination pt-4 flex justify-center items-center"></div>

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

export default AdsSwiper;
