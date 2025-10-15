// src/components/.../Template3.jsx
import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const BG_W = 1024;   // 배경(템플릿) 기준 가로
const BG_H = 1792;   // 배경(템플릿) 기준 세로

// 메인 이미지가 들어갈 박스(오브젝트-커버로 채움)
const TARGET_W = 1024;  // 메인 이미지 목표 가로
const TARGET_H = 1080;  // 메인 이미지 목표 세로
const IMG_LEFT = (BG_W - TARGET_W) / 2; // 중앙 정렬
const IMG_TOP  = 402;                   // 상단 Y 오프셋

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error("empty src"));
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (!imageUrl) return;

        // 1) 이미지 로드
        const [bgImg, mainImg] = await Promise.all([
          loadImage("/assets/template_back/event/4to7/ver3/gray_image.png"),
          loadImage(imageUrl),
        ]);
        if (!alive) return;

        // 2) 캔버스 준비
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        canvas.width = BG_W;
        canvas.height = BG_H;
        ctx.imageSmoothingEnabled = true;

        // 3) 배경 그리기
        ctx.drawImage(bgImg, 0, 0, BG_W, BG_H);

        // 4) 메인 이미지 object-cover 크롭 계산
        const s = Math.max(TARGET_W / mainImg.width, TARGET_H / mainImg.height);
        const scaledW = Math.ceil(mainImg.width * s);
        const scaledH = Math.ceil(mainImg.height * s);

        // 오프스크린에 스케일 먼저 적용
        const off = document.createElement("canvas");
        off.width = scaledW;
        off.height = scaledH;
        const offCtx = off.getContext("2d");
        offCtx.imageSmoothingEnabled = true;
        offCtx.drawImage(mainImg, 0, 0, scaledW, scaledH);

        // 중앙 크롭 좌표
        const cropX = Math.max(0, Math.floor((scaledW - TARGET_W) / 2));
        const cropY = Math.max(0, Math.floor((scaledH - TARGET_H) / 2));

        // 5) 최종 배치
        ctx.drawImage(
          off,
          cropX, cropY, TARGET_W, TARGET_H,
          IMG_LEFT, IMG_TOP, TARGET_W, TARGET_H
        );

        // 6) 최종 이미지(JPEG)로 저장 — 스와이프/공유 성능 ↑
        const url = canvas.toDataURL("image/jpeg", 0.92);
        if (alive) setFinalImage(url);
      } catch (e) {
        console.error("[Template3] compose failed:", e);
        if (alive) setFinalImage(null);
      }
    })();
    return () => { alive = false; };
  }, [imageUrl]);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 9글자 단위 줄바꿈(기존 규칙 유지)
  const formatStoreName = (name = "") => {
    const chunk = 9;
    const out = [];
    for (let i = 0; i < name.length; i += chunk) out.push(name.slice(i, i + chunk));
    return out.join("\n");
  };

  // 폰트 스케일: 템플릿 폭 1024 기준
  const W_SCALE = BG_W / 1024;

  return (
    <div id="template_event_4to7_3" className="relative">
      {/* ✅ 합성 결과 */}
      {finalImage ? (
        <div className="photo-layer">
          <img src={finalImage} alt="Template 3" className="w-full h-full object-cover" />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* ✅ 상단 타이틀 & 매장명 */}
      <div
        className="absolute w-full"
        style={{
          // 기존 퍼센트 기반 대신 정확 좌표를 픽셀 기준으로 고정
          // 디자인 기준치(대략 상단 텍스트 블록의 top) → 1180px 부근.
          // 기존 코드의 비율 유지 의도 반영: 필요시 미세 조정만 하면 됨.
          top: 1180,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <p
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor pb-8 text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${40 * W_SCALE}px`,
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: `${55 * W_SCALE}px`,
            whiteSpace: "pre-line",
            letterSpacing: "0.11em",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>

        <p
          className="text-center break-keep"
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${110 * W_SCALE}px`,
            fontStyle: "normal",
            fontWeight: 800,
            lineHeight: `${120 * W_SCALE}px`,
            whiteSpace: "pre-line",
            letterSpacing: "0.10em",
            paddingTop: "0.2em",
          }}
        >
          {formatStoreName(storeName)}
        </p>
      </div>

      {/* ✅ 하단 설명 */}
      <div
        className="absolute"
        style={{
          width: BG_W * 0.8,
          left: "50%",
          transform: "translateX(-50%)",
          top: 1370, // 기존 비율에서 픽셀 고정으로 교체
        }}
      >
        <p
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${37 * W_SCALE}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${48 * W_SCALE}px`,
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* ✅ 주소 라인 */}
      <div
        className="absolute w-full flex items-center justify-center gap-x-3"
        style={{
          top: 1120, // 기존 비율에서 픽셀 고정
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <img
          src={require("../../../../../assets/image/icon/site.png")}
          alt="위즈 아이콘"
          style={{ width: "1.1em", height: "1.1em" }}
        />
        <p
          className="text-center"
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${38 * W_SCALE}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${40 * W_SCALE}px`,
            margin: 0,
          }}
        >
          {roadName}
        </p>
      </div>

      {/* ✅ Hidden Canvas */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template3;
