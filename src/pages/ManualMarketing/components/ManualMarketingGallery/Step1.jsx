// src/pages/ManualMarketing/ManualMarketingGallery/Step1.jsx

import React, { useRef, useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { SplitRowHalf } from "../../../../assets/components/ButtonGroup";
import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";
import arrowleft from "../../../../assets/icons/Arrow/left.svg"

export default function Step1() {
  const navigate = useNavigate();
  // const { state: data } = useLocation();
  const location = useLocation();

  const rawState = location.state || {};
  const data = rawState.data || rawState;
  const initialImageDataUrl = rawState.imageDataUrl || null;
  const initialImageUri = rawState.imageUri || null;

  // ── ENV 판별 ─────────────────────────────
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const isAndroid = useMemo(() => /Android/i.test(ua), [ua]);
  const isRN = typeof window !== "undefined" && !!window.ReactNativeWebView;
  const isAndroidRN = isAndroid && isRN;
  const isIOSRN = isRN && !isAndroidRN;
  const isWeb = !isRN;

  // ── 이미지 상태 ──────────────────────────
  const fileInputRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const canGoNext = !!imageFile;

  // 중복 호출 방지
  const triggeredRef = useRef(false);

  // RN: 이미지 없이 진입하면 잘못된 흐름 → 뒤로
  useEffect(() => {
    if (isRN && !initialImageDataUrl) {
      navigate(-1);
    }
  }, [isRN, initialImageDataUrl, navigate]);

  // 메뉴에서 이미지(dataUrl)를 들고 온 경우 초기 세팅
  useEffect(() => {
    if (!initialImageDataUrl) return;
    if (imagePreview || imageFile) return;

    try {
      setImagePreview(initialImageDataUrl);

      const [h, b] = initialImageDataUrl.split(",");
      const mime =
        h.match(/:(.*?);/)?.[1] || "image/jpeg";
      const bin = atob(b);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = b.charCodeAt(i);
      const file = new File([new Blob([u8], { type: mime })], "picked.jpg", { type: mime });
      setImageFile(file);
    } catch (e) {
      console.warn("initialImageDataUrl decode error", e);
    }
  }, [initialImageDataUrl, imagePreview, imageFile]);

  // ── 네이티브 브리지 수신 ─────────────────
  useEffect(() => {
    if (isWeb) return;

    const off = addAppMessageListener((msg) => {
      const t = msg?.type;
      const p = msg?.payload || {};

      // 이미지 선택 성공
      if (t === "PICK_IMAGE_RESULT") {
        if (p?.dataUrl) {
          try {
            setImagePreview(p.dataUrl);
            const [h, b] = p.dataUrl.split(",");
            const mime = h.match(/:(.*?);/)?.[1] || "image/jpeg";
            const bin = atob(b);
            const u8 = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) u8[i] = b.charCodeAt(i);
            const file = new File([new Blob([u8], { type: mime })], "picked.jpg", { type: mime });
            setImageFile(file);
          } catch (e) {
            alert("이미지 처리에 실패했어요. 다시 시도해주세요.");
          }
          // return;
        }

        // if (p?.uri) {
        //   goNext({ imageUri: p.uri });
        //   return;
        // }
        else {
          alert("이미지 결과가 비어 있습니다.");
          return;
        }
      }

      if (t === "PICK_IMAGE_CANCEL") {
        // navigate(-1);
        return;
      }

      if (t === "PICK_IMAGE_ERROR") {
        alert(p?.message || "이미지 선택 중 오류가 발생했습니다.");
        // navigate(-1);
        return;
      }

      // ACK 이후 한 번만 픽커 열기
      // if (
      //   (t === "WEB_READY_ACK" || t === "INSTALLATION_ID") &&
      //   isAndroidRN &&
      //   !triggeredRef.current
      // ) {
      //   triggeredRef.current = true;
      //   try {
      //     postToApp({
      //       type: "OPEN_IMAGE_PICKER",
      //       payload: { at: Date.now(), reason: "after_ack" },
      //     });
      //   } catch { }
      // }
    });

    return () => {
      try {
        off?.();
      } catch { }
    };
  }, [navigate, isAndroidRN]);

  // ── 레거시 base64 콜백 호환 ───────────────
  useEffect(() => {
    window.receiveCameraImage = function (dataUri) {
      try {
        setImagePreview(dataUri);
        const [h, b] = dataUri.split(",");
        const mime = h.match(/:(.*?);/)?.[1] || "image/jpeg";
        const bin = atob(b);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const file = new File([new Blob([u8], { type: mime })], "captured.jpg", { type: mime });
        setImageFile(file);
      } catch (err) {
        alert("이미지 처리에 실패했어요.");
      }
    };
  }, []);

  // ── 첫 진입 시 자동 픽커 호출 ─────────────
  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    if (isAndroidRN && !initialImageDataUrl && !imageFile) {
      try {
        postToApp({
          type: "OPEN_IMAGE_PICKER",
          payload: { at: Date.now(), reason: "mount_fire" },
        });
      } catch { }

      // 폴백 (구 브리지 호환)
      const t = setTimeout(() => {
        try {
          postToApp({
            type: "OPEN_IMAGE_PICKER",
            payload: { at: Date.now(), reason: "fallback_fire" },
          });
        } catch { }
        try {
          window.Android?.openGallery?.();
        } catch { }
      }, 300);
      return () => clearTimeout(t);
    }

    // 웹: 파일 선택 자동 트리거 (실패해도 무시)
    if (isWeb) {      
      const t = setTimeout(() => {
        try {
          fileInputRef.current?.click();
        } catch { }
      }, 300);      
      return () => clearTimeout(t);
    }
  }, [isAndroidRN, isWeb]);

  // ── 웹 파일 선택 ─────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  // ── 수동으로 픽커 열기 ────────────────────
  const openPickerManually = () => {
    if (isAndroidRN) {
      try {
        postToApp({
          type: "OPEN_IMAGE_PICKER",
          payload: { at: Date.now(), reason: "manual_button" },
        });
      } catch { }
      try {
        window.Android?.openGallery?.();
      } catch { }
      return;
    } else {
      fileInputRef.current?.click();
    }
  };

  // ── 다음 단계 이동 ───────────────────────
  const goNext = ({ imageFile, imageUri }) => {
    // if (!imageFile && !imageUri) return;
    if (!canGoNext) {
      alert("이미지를 먼저 선택해주세요.");
      return;
    }

    navigate("/manual/marketing/camera/loading", {
      replace: true,
      state: {
        imageFile: imageFile || null,
        imageUri: imageUri || null,
        data,
      },
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleNext = () => {
    if (!imageFile) {
      alert("이미지를 먼저 선택해주세요.");
      return;
    }
    goNext({ imageFile });
  };

  return (
    <div className="flex flex-col min-h-dvh bg-surface-default">
      {/* 숨김 파일 입력 (웹용) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* 헤더 */}
      {/* <HeaderIconL title="제목 영역" icon={band_mini} /> */}
      <HeaderIconL
        title="내 사진 사용"
        icon={arrowleft}
        onIconClick={handleBack}
      />

      {/* 이미지 미리보기 영역 */}
      <main className="flex-1 px-4 pb-4">
        <div className="w-full rounded-2xl overflow-hidden bg-cg-50 flex items-center justify-center">
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="선택한 이미지"
              className="w-auto max-w-full object-cover"
              style={{ maxHeight: "calc(100vh - 274px)" }}
            />
          ) : (
            <span className="py-14 text-text-subtler text-sm">
              이미지를 선택해주세요.
            </span>
          )}
        </div>
      </main>

      {/* 하단 버튼 영역 */}
      <SplitRowHalf
        leftText="이미지 변경하기"
        rightText="다음"
        onLeft={openPickerManually}
        onRight={handleNext}
        leftType="border"
        rightType={canGoNext ? "fill" : "gray"}
      />
    </div>
  );
}
