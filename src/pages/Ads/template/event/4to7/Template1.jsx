// src/components/.../Template1.jsx
import React, { useEffect, useRef, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;           // 4:7 (Story)
const KEY = "template_event_4to7_1";

// --- utils (Template5와 동일) -------------------------------------------------
function loadImage(src) {
  return new Promise((resolve, reject) => {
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
  if (!text) return;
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
// object-fit: cover 재현
function drawCoverToViewFrame(ctx, img, viewW, viewH) {
  const naturalW = img.width, naturalH = img.height;
  const scale = Math.max(viewW / naturalW, viewH / naturalH);
  const sw = Math.round(viewW / scale);
  const sh = Math.round(viewH / scale);
  const sx = Math.max(0, Math.floor((naturalW - sw) / 2));
  const sy = Math.max(0, Math.floor((naturalH - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}
// --------------------------------------------------------------------

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // Template5 정석: useCallback으로 exportAsImage 고정, deps 최소화
  // opts: { as?: "dataUrl" | "bundle" }
  const exportAsImage = useCallback(async (opts = {}) => {
    const as = opts.as || "dataUrl";
    if (!imageUrl) throw new Error("imageUrl is empty");
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const containerRect = rootRef.current.getBoundingClientRect();
    const viewW = containerRect.width;
    const viewH = containerRect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // 출력 해상도
    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);

    // 화면 → 저장 스케일 (aspect-ratio 동일 전제)
    const scale = WANT_W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경 (object-fit: cover)
    const img = await loadImage(imageUrl);
    drawCoverToViewFrame(ctx, img, viewW, viewH);

    // 2) 상단 그라데이션 (템플릿1 값)
    {
      const h1 = viewH * 0.4324;
      const g = ctx.createLinearGradient(0, 0, 0, h1);
      g.addColorStop(0, "rgba(2, 2, 2, 0.40)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, h1);
    }
    // 3) 하단 그라데이션 (템플릿1 값)
    {
      const bottomTop = (1450 / WANT_H) * viewH;
      const h2 = viewH * 0.1908;
      const g = ctx.createLinearGradient(0, bottomTop, 0, bottomTop + h2);
      g.addColorStop(0, "rgba(41, 41, 41, 0.00)");
      g.addColorStop(1, "rgba(0, 0, 0, 0.40)");
      ctx.fillStyle = g; ctx.fillRect(0, bottomTop, viewW, h2);
    }

    // 4) 텍스트 합성 (DOM 좌표/스타일 반영)
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // ✅ dataUrl + Blob + filename 모두 반환 → 공유 레이어 폴백 방지
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    // 기본은 과거와 동일: 문자열 dataURL 반환 (공유 레이어 하위호환)
    if (as === "dataUrl") return dataUrl;

    // 필요 시 번들 반환
    const byteString = atob(dataUrl.split(",")[1]);
    const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0] || "image/jpeg";
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    const blob = new Blob([ab], { type: mimeString });
    const filename = `${KEY}.jpg`;
    return { dataUrl, blob, filename };
    
  }, [imageUrl]);

  // 전역 등록 (Template5와 동일) — 스와이프 파일의 키 조건과 일치
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  // 🔒 마운트 직후 1프레임 안에 등록 보장 (타이밍 이슈 커버)
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    if (!window.__templateExports[KEY]) {
      window.__templateExports[KEY] = exportAsImage;
    }
    // cleanup은 위 effect가 담당
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 화면 렌더 (Template5 레이아웃 패턴 사용)
  return (
    <div
      id={KEY}
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`,
        background: "#6A57FF",
        overflow: "hidden",
      }}
    >
      {/* 배경 이미지(편집 화면) */}
      <img
        src={imageUrl}
        alt="bg"
        crossOrigin="anonymous"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />

      {/* 상단 그라데이션(화면) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background:
            "linear-gradient(180deg, rgba(2, 2, 2, 0.40) 0%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 하단 그라데이션(화면) */}
      <div
        className="absolute left-0 w-full"
        style={{
          top: `${(1450 / WANT_H) * 100}%`,
          height: "19.08%",
          background:
            "linear-gradient(180deg, rgba(41, 41, 41, 0.00) 0%, rgba(0, 0, 0, 0.40) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 텍스트 블록들 (템플릿1 스타일) */}
      <div
        className="absolute w-[80.5%]"
        style={{
          top: `${(160 / WANT_H) * 100}%`,          // ✅ 90% → 100%로 수정
          left: `${(70 / WANT_W) * 100}%`,
        }}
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

      {/* 합성용 숨김 캔버스 */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template1;
