// src/components/.../Template5.jsx
import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;

// 이미지 로더(교차 출처 허용)
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // 외부 CDN이면 CORS 헤더도 반드시 열려 있어야 함 (Access-Control-Allow-Origin)
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// 간단한 줄바꿈 도우미
function drawMultilineText(ctx, text, x, y, maxWidth, lineHeight, align = "center") {
  if (!text) return y;
  ctx.textAlign = align; // 'left'|'center'|'right'
  const lines = String(text).split(/\n/);
  let cursorY = y;
  for (const line of lines) {
    // 너무 길면 단어 기준으로 래핑
    const words = line.split(" ");
    let current = "";
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + " " + words[i] : words[i];
      const w = ctx.measureText(test).width;
      if (w <= maxWidth) {
        current = test;
      } else {
        if (current) ctx.fillText(current, x, cursorY);
        current = words[i];
        cursorY += lineHeight;
      }
    }
    if (current) ctx.fillText(current, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const {
    editTopText,
    editBotText,
    handleTop,
    handleBot
  } = useTextExtraction(text);

  // 🔹 저장용: 배경+그라데이션+선+텍스트를 전부 캔버스로 합성
  const exportAsImage = async () => {
    if (!imageUrl) throw new Error("imageUrl is empty");

    // 1) 폰트 100% 로딩 보장 (iOS에서 특히 중요)
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch {}
    }

    // 2) 캔버스(dpr 반영)
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = WANT_W * dpr;
    canvas.height = WANT_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // 내부 좌표는 1x 기준으로

    // 3) 배경 이미지 로드 & 리사이즈/크롭 중앙 맞춤
    const img = await loadImage(imageUrl);
    const origW = img.width;
    const origH = img.height;

    const targetW = WANT_W;
    const targetH = WANT_H;
    const origRatio = origW / origH;
    const targetRatio = targetW / targetH;

    let newW, newH;
    if (origRatio > targetRatio) {
      // 가로가 더 김 → 세로 기준 리사이즈
      newH = targetH;
      newW = Math.round(origW * (targetH / origH));
    } else {
      newW = targetW;
      newH = Math.round(origH * (targetW / origW));
    }

    // 중앙 크롭 영역 계산
    const cropX = Math.max(0, Math.round((newW - targetW) / 2));
    const cropY = Math.max(0, Math.round((newH - targetH) / 2));

    // 오프스크린 리사이즈
    const off = document.createElement("canvas");
    off.width = newW;
    off.height = newH;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, newW, newH);

    // 최종 배경 그리기
    ctx.drawImage(off, cropX, cropY, targetW, targetH, 0, 0, targetW, targetH);

    // 4) 선(라인) 그리기 (원 코드 좌표 유지)
    ctx.beginPath();
    ctx.moveTo(267, 314);
    ctx.lineTo(267 + 512, 314);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(267, 504);
    ctx.lineTo(267 + 512, 504);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();

    // 5) 그라데이션 오버레이 2개 (CSS → 캔버스)
    // 상단: 높이 비율 43.24%
    {
      const h1 = Math.round(targetH * 0.4324);
      const gradTop = ctx.createLinearGradient(0, 0, 0, h1);
      gradTop.addColorStop(0, "rgba(0,0,0,0.80)");
      gradTop.addColorStop(1, "rgba(41,41,41,0.00)");
      ctx.fillStyle = gradTop;
      ctx.fillRect(0, 0, targetW, h1);
    }
    // 하단: 높이 비율 22.48% (아래에서 위로)
    {
      const h2 = Math.round(targetH * 0.2248);
      const y2 = targetH - h2;
      const gradBottom = ctx.createLinearGradient(0, targetH, 0, y2);
      gradBottom.addColorStop(0, "rgba(0,0,0,0.80)");
      gradBottom.addColorStop(1, "rgba(41,41,41,0.00)");
      ctx.fillStyle = gradBottom;
      ctx.fillRect(0, y2, targetW, h2);
    }

    // 6) 텍스트 그리기 (DOM 스타일을 캔버스로 매핑)
    // ─ Top Title ─
    {
      const fontSize = 63 * (365 / 1024);   // 원 코드와 동일한 계산
      const lineH   = 66 * (365 / 1024);
      ctx.fillStyle = "rgba(215,215,215,1)";
      ctx.font = `800 ${fontSize}px Pretendard, sans-serif`;
      // 중앙 정렬 박스: w 70%, h 9.5%, top 18%
      const boxW = targetW * 0.7;
      const xCenter = targetW / 2;
      const yStart = targetH * 0.18 + lineH; // 살짝 내려서 첫 줄 베이스라인
      drawMultilineText(ctx, editTopText, xCenter, yStart, boxW, lineH, "center");
    }

    // ─ Body Text ─
    {
      const fontSize = 35 * (365 / 1024);
      const lineH   = 40 * (365 / 1024);
      ctx.fillStyle = "rgba(255,255,255,1)";
      ctx.font = `500 ${fontSize}px Pretendard, sans-serif`;
      // 중앙 박스: w 70%, h 30%, top 30.2%
      const boxW = targetW * 0.7;
      const xCenter = targetW / 2;
      const yStart = targetH * 0.302 + lineH;
      drawMultilineText(ctx, editBotText, xCenter, yStart, boxW, lineH, "center");
    }

    // ─ Store Name (왼쪽 정렬 느낌) ─
    {
      const fontSize = 63 * (365 / 1024);
      const lineH   = 66 * (365 / 1024);
      ctx.fillStyle = "rgba(215,215,215,1)";
      ctx.font = `600 ${fontSize}px BMYEONSUNG, Pretendard, sans-serif`;
      // 원래 DOM이 left:50% + translateX(-50%)라 중앙 기준
      const xCenter = targetW / 2;
      // style: top: (638/1792)*29 %  → 기존 계산이 애매했어서 시각적으로 비슷하게 위치
      const approxTop = targetH * 0.29; // 필요한 경우 미세 조정
      drawMultilineText(ctx, storeName, xCenter, approxTop, targetW * 0.8, lineH, "center");
    }

    // ─ Road Name (하단 중앙) ─
    {
      const fontSize = 37 * (365 / 1024);
      const lineH   = 50 * (365 / 1024);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.font = `500 ${fontSize}px Pretendard, sans-serif`;
      const xCenter = targetW / 2;
      const yStart = targetH * 0.927 + lineH; // top: 92.7%
      drawMultilineText(ctx, roadName, xCenter, yStart, targetW * 0.8, lineH, "center");
    }

    // 7) 최종 dataURL 반환 (JPEG 권장: 용량↓, 브릿지 안정)
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    return dataUrl;
  };

  // 미리보기(편집 중 화면)는 기존처럼 유지: 최종 이미지가 있으면 표시
  useEffect(() => {
    // (선택) 이미지 로딩 직후 한 번 그려서 미리보기 만들기
    (async () => {
      try {
        const url = await exportAsImage();
        setFinalImage(url);
      } catch (e) {
        // 미리보기 실패 시에도 편집은 가능
        // console.warn(e);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl, editTopText, editBotText, storeName, roadName]);

  // onSave에서 호출할 수 있도록 전역 등록 (템플릿 ID와 맞춤)
  useEffect(() => {
    const key = "template_event_4to7_5";
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[key] = exportAsImage;
    return () => { delete window.__templateExports[key]; };
  }, [imageUrl, editTopText, editBotText, storeName, roadName]);

  return (
    <div
      id="template_event_4to7_5"
      className="relative"
      style={{ background: "#6A57FF" }}
    >
      {/* ✅ 최종 이미지(미리보기) */}
      {finalImage ? (
        <div className="photo-layer">
          <img src={finalImage} alt="Template 5" className="w-full h-full object-cover" />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* 편집용 DOM 오버레이(사용자는 여기서 텍스트 편집) */}
      <div
        className="absolute top-0 left-0 w-[100%] h-[43.24%]"
        style={{ pointerEvents: "none" }} // 시각적만 유지(저장은 캔버스가 담당)
      />
      <div
        className="absolute top-[77.51%] left-0 w-[100%] h-[22.48%]"
        style={{ pointerEvents: "none" }}
      />

      <div className="absolute h-[9.5%] w-[70%] text-white text-center top-[18%] left-1/2 transform -translate-x-1/2 flex items-center justify-center">
        <p
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "rgba(215, 215, 215, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${63 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 800,
            lineHeight: `${66 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {editTopText}
        </p>
      </div>

      <div className="absolute h-[30%] w-[70%] text-white text-center top-[30.2%] left-1/2 transform -translate-x-1/2">
        <p
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "rgba(255, 255, 255, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${35 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${40 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {editBotText}
        </p>
      </div>

      <div className="absolute h-[10.9%] text-white text-center left-1/2 transform -translate-x-1/2" style={{ top: `${(638 / 1792) * 29}%` }}>
        <p className="text-white text-left break-keep pb-12"
          style={{
            color: "rgba(215, 215, 215, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "BMYEONSUNG",
            fontSize: `${63 * (365 / 1024)}px`,
            fontStyle: "normal",
            lineHeight: `${66 * (365 / 1024)}px`,
          }}>
          {storeName}
        </p>
      </div>

      <div className="absolute top-[92.7%] w-[80%] text-white text-center left-1/2 transform -translate-x-1/2">
        <p className="text-white text-center break-keep pb-12"
          style={{
            color: "rgba(255, 255, 255, 0.8)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${37 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${50 * (365 / 1024)}px`,
          }}>
          {roadName}
        </p>
      </div>

      {/* 숨김 캔버스(합성 용) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template5;
