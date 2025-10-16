// src/components/.../Template1.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792; // 4:7
const KEY = "template_event_4to7_1";

// --- utils -------------------------------------------------
function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
const px = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
function measureWithLetterSpacing(ctx, text, letterSpacing) {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  const ls = Number.isFinite(letterSpacing) ? letterSpacing : 0;
  return base + Math.max(0, text.length - 1) * ls;
}
function drawLineWithLetterSpacing(ctx, line, x, y, align, letterSpacing) {
  const ls = Number.isFinite(letterSpacing) ? letterSpacing : 0;
  let startX = x;
  if (align === "center" || align === "right") {
    const w = measureWithLetterSpacing(ctx, line, ls);
    if (align === "center") startX = x - w / 2;
    else if (align === "right") startX = x - w;
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    ctx.fillText(ch, startX, y);
    startX += ctx.measureText(ch).width + ls;
  }
}
// DOM → Canvas 텍스트 복제
function drawTextFromDOM(ctx, el, containerRect) {
  const text = el?.textContent ?? "";
  if (!text || !el) return;
  const cs = getComputedStyle(el);
  const fontStyle = cs.fontStyle || "normal";
  const fontWeight = cs.fontWeight || "400";
  const fontSize = cs.fontSize || "16px";
  const fontFamily = cs.fontFamily || "sans-serif";
  const textAlign = (cs.textAlign || "left").toLowerCase();
  const color = cs.color || "rgba(255,255,255,1)";
  const opacity = cs.opacity != null ? Number(cs.opacity) : 1;
  const letterSpacing = cs.letterSpacing === "normal" ? 0 : px(cs.letterSpacing);
  let lineHeight = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textBaseline = "alphabetic";

  const r = el.getBoundingClientRect();
  const cx = containerRect.left, cy = containerRect.top;
  const boxLeft = r.left - cx;
  const boxTop = r.top - cy;
  const boxWidth = r.width;

  const xLeft = boxLeft;
  const xCenter = boxLeft + boxWidth / 2;
  const xRight = boxLeft + boxWidth;

  const m = ctx.measureText("Mg");
  const ascent = m.actualBoundingBoxAscent || px(fontSize) * 0.8;
  const computedLineHeight = lineHeight || Math.max(px(fontSize) * 1.2, ascent * 1.2);
  let y = boxTop + ascent;

  const rawLines = String(text).split(/\n/);
  const lines = [];
  for (const raw of rawLines) {
    const words = raw.split(" ");
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + " " + words[i] : words[i];
      const w = measureWithLetterSpacing(ctx, test, letterSpacing);
      if (w <= boxWidth) cur = test;
      else { if (cur) lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
  }

  let baseX;
  if (textAlign === "left") baseX = xLeft;
  else if (textAlign === "right") baseX = xRight;
  else baseX = xCenter;

  for (const line of lines) {
    drawLineWithLetterSpacing(ctx, line, baseX, y, textAlign, letterSpacing);
    y += computedLineHeight;
  }
  ctx.restore();
}
// cover 재현
function drawCoverToViewFrame(ctx, img, viewW, viewH) {
  if (!img) return;
  const naturalW = img.width, naturalH = img.height;
  const scale = Math.max(viewW / naturalW, viewH / naturalH);
  const sw = Math.round(viewW / scale);
  const sh = Math.round(viewH / scale);
  const sx = Math.max(0, Math.floor((naturalW - sw) / 2));
  const sy = Math.max(0, Math.floor((naturalH - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}
// ----------------------------------------------------------

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 미리보기: 기존 로직 유지(이미지 리사이즈/크롭만 반영)
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const img = await loadImage(imageUrl);
      if (!img || canceled) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = WANT_W;
      canvas.height = WANT_H;

      // 1) 배경색을 먼저 칠한다(배경 제거 모드에서도 지정색 유지)
      const rootEl = rootRef.current;
      const bg = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
      ctx.fillStyle = bg || "#000";
      ctx.fillRect(0, 0, WANT_W, WANT_H);

      // 2) 이미지 cover로 덮기(배경 제거 모드라면 이 부분을 조건부로 스킵 가능)
      drawCoverToViewFrame(ctx, img, WANT_W, WANT_H);

      // 3) 미리보기는 이미지까지만(그라데이션/텍스트는 화면 DOM이 담당)
      const data = canvas.toDataURL("image/png");
      setFinalImage(data);
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 실제 공유/저장용: 캔버스에서 배경색+이미지+그라데이션+텍스트를 모두 합성
  const exportAsImage = useCallback(async (opts) => {
    const as = (opts && typeof opts === "object" && "as" in opts) ? opts.as : "dataUrl";
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const containerRect = rootRef.current.getBoundingClientRect();
    const viewW = containerRect.width;
    const viewH = containerRect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);

    // 화면→저장 스케일
    const scale = WANT_W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경색 먼저 채우기
    const rootEl = rootRef.current;
    const bg = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
    ctx.fillStyle = bg || "#000";
    ctx.fillRect(0, 0, viewW, viewH);

    // 2) 원본 이미지 cover(필요 시 조건으로 스킵 가능)
    const img = await loadImage(imageUrl);
    drawCoverToViewFrame(ctx, img, viewW, viewH);

    // 3) 상단 그라데이션
    {
      const h1 = viewH * 0.4324;
      const g = ctx.createLinearGradient(0, 0, 0, h1);
      g.addColorStop(0, "rgba(2, 2, 2, 0.40)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, h1);
    }
    // 4) 하단 그라데이션
    {
      const bottomTop = (1450 / WANT_H) * viewH;
      const h2 = viewH * 0.1908;
      const g = ctx.createLinearGradient(0, bottomTop, 0, bottomTop + h2);
      g.addColorStop(0, "rgba(41, 41, 41, 0.00)");
      g.addColorStop(1, "rgba(0, 0, 0, 0.40)");
      ctx.fillStyle = g; ctx.fillRect(0, bottomTop, viewW, h2);
    }

    // 5) 텍스트 합성(DOM 스타일/좌표 반영)
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // 6) 결과 반환(기본: 문자열 dataURL)
    let dataUrl;
    try {
      dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    } catch (err) {
      console.error("[Template1] toDataURL failed (CORS/taint?):", err);
      return null;
    }
    if (as === "dataUrl") return dataUrl;

    // 번들 반환 옵션
    const byteString = atob(dataUrl.split(",")[1]);
    const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0] || "image/jpeg";
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    const blob = new Blob([ab], { type: mimeString });
    const filename = `${KEY}.jpg`;
    return { dataUrl, blob, filename };
//   }, [imageUrl, editTopText, editBotText, storeName, roadName]);
  }, [imageUrl]);

  // 최신 함수를 참조하는 전역 래퍼(타이밍/이벤트 인자 문제 방지)
  const latestFnRef = useRef(exportAsImage);
  latestFnRef.current = exportAsImage;
  useEffect(() => {
        const key = "template_event_4to7_1";
        if (!window.__templateExports) window.__templateExports = {};
        window.__templateExports[key] = exportAsImage;
        return () => { delete window.__templateExports[key]; };
      }, [exportAsImage]);

  return (
    <div
      id={KEY}
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`,     // 화면에서도 4:7 유지
        background: "#6A57FF",                    // ← 이 색이 저장/공유에도 사용됨
        overflow: "hidden",
      }}
    >
      {/* 미리보기: 리사이즈/크롭 결과 */}
      {finalImage ? (
        <div className="absolute inset-0">
          <img
            src={finalImage}
            alt="Template 1"
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-white/80">이미지 로딩 중...</div>
      )}

      {/* 상단 그라데이션(화면) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background: "linear-gradient(180deg, rgba(2, 2, 2, 0.40) 0%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 하단 그라데이션(화면) */}
      <div
        className="absolute left-0 w-full"
        style={{
          top: `${(1450 / WANT_H) * 100}%`,
          height: "19.08%",
          background: "linear-gradient(180deg, rgba(41, 41, 41, 0.00) 0%, rgba(0, 0, 0, 0.40) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 텍스트 오버레이(화면) */}
      <div
        className="absolute w-[80.5%]"
        style={{ top: `${(160 / WANT_H) * 100}%`, left: `${(70 / WANT_W) * 100}%` }}
      >
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${90 * (431 / 1024)}px`,
            lineHeight: `${95 * (431 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 800,
            whiteSpace: "pre-line",
            paddingBottom: "4.5vw",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${64 * (431 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 550,
            lineHeight: `${70 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      <div
        className="absolute w-full text-white text-center break-keep left-1/2 transform -translate-x-1/2"
        style={{
          bottom: `${(100 / WANT_H) * 100}%`,
          fontSize: `${39 * (431 / 1024)}px`,
          lineHeight: `${43 * (431 / 1024)}px`,
          color: "rgba(255, 255, 255, 1)",
          fontFeatureSettings: "'case' on",
          fontFamily: "Pretendard",
          fontStyle: "normal",
          fontWeight: 500,
        }}
      >
        <p ref={storeRef}>{storeName}</p>
        <p ref={roadRef}>{roadName}</p>
      </div>

      {/* 숨김 캔버스(미리보기 제작용) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template1;
