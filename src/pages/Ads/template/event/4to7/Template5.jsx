// src/components/.../Template5.jsx
import React, { useEffect, useRef } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;

// --- utils -------------------------------------------------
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
  const textAlign = (cs.textAlign || "center").toLowerCase();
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
// object-fit: cover 재현 (목표 프레임: viewW × viewH)
function drawCoverToViewFrame(ctx, img, viewW, viewH) {
  const naturalW = img.width, naturalH = img.height;
  const scale = Math.max(viewW / naturalW, viewH / naturalH);
  const sw = Math.round(viewW / scale);
  const sh = Math.round(viewH / scale);
  const sx = Math.max(0, Math.floor((naturalW - sw) / 2));
  const sy = Math.max(0, Math.floor((naturalH - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}
// ----------------------------------------------------------

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  // 화면에도 보이는 "줄" (라인) 요소 ref
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 내보내기(화면 좌표계→저장 해상도 자동 스케일)
  const exportAsImage = async (opts = {}) => {
    if (!imageUrl) throw new Error("imageUrl is empty");
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const containerRect = rootRef.current.getBoundingClientRect();
    const viewW = containerRect.width;
    const viewH = containerRect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // 최종 출력 해상도
    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);

    // 화면→저장 스케일 (aspect-ratio 맞추면 viewW:viewH == WANT_W:WANT_H)
    const scale = WANT_W / viewW; // 동일 비율 전제
    // DPR과 해상도 스케일을 한 번에 적용
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경 (화면 object-fit:cover와 동일하게 view 프레임에 맞춰 그림)
    const img = await loadImage(imageUrl);
    drawCoverToViewFrame(ctx, img, viewW, viewH);

    // 2) DOM "줄" 요소의 실제 위치/두께로 선 그리기 (화면과 1:1)
    const drawDomLine = (el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const y = r.top - containerRect.top + r.height / 2;
      const x1 = r.left - containerRect.left;
      const x2 = x1 + r.width;
      const cs = getComputedStyle(el);
      ctx.save();
      ctx.strokeStyle = cs.backgroundColor || "#FFFFFF";
      ctx.globalAlpha = cs.opacity != null ? Number(cs.opacity) : 1;
      ctx.lineWidth = Math.max(1, r.height); // 화면 px 기준 두께
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      ctx.restore();
    };
    drawDomLine(line1Ref.current);
    drawDomLine(line2Ref.current);

    // 3) 상/하단 그라데이션 (화면과 시각 동등)
    {
      const h1 = viewH * 0.4324;
      const g = ctx.createLinearGradient(0, 0, 0, h1);
      g.addColorStop(0, "rgba(0,0,0,0.80)");
      g.addColorStop(1, "rgba(41,41,41,0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, h1);
    }
    {
      const h2 = viewH * 0.2248, y2 = viewH - h2;
      const g = ctx.createLinearGradient(0, viewH, 0, y2);
      g.addColorStop(0, "rgba(0,0,0,0.80)");
      g.addColorStop(1, "rgba(41,41,41,0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, y2, viewW, h2);
    }

    // 4) 텍스트: DOM 좌표/스타일 그대로
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // (선택) 아이콘 등 추가 합성은 동일하게: DOM rect를 읽어 drawImage

    return canvas.toDataURL("image/jpeg", 0.92);
  };

  // onSave에서 호출
  useEffect(() => {
    const key = "template_event_4to7_5";
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[key] = exportAsImage;
    return () => { delete window.__templateExports[key]; };
  }, [imageUrl, editTopText, editBotText, storeName, roadName]);

  // 화면 렌더(반응형): 폭 100% + 고정 비율 → “크게 보임” 문제 해소
  return (
    <div
      id="template_event_4to7_5"
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`,
        background: "#6A57FF", // 로딩 중 배경
        overflow: "hidden",
      }}
    >
      {/* 항상 보이는 배경 이미지(편집용 화면) */}
      <img
        src={imageUrl}
        alt="bg"
        crossOrigin="anonymous"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />

      {/* 화면에도 보이는 줄(라인) 2개 – DOM 요소 */}
      <div
        ref={line1Ref}
        className="absolute"
        style={{
          top: `${(314 / WANT_H) * 100}%`,
          left: `${(267 / WANT_W) * 100}%`,
          width: `${(512 / WANT_W) * 100}%`,
          height: "2px",
          background: "#FFFFFF",
          opacity: 1,
          pointerEvents: "none",
        }}
      />
      <div
        ref={line2Ref}
        className="absolute"
        style={{
          top: `${(504 / WANT_H) * 100}%`,
          left: `${(267 / WANT_W) * 100}%`,
          width: `${(512 / WANT_W) * 100}%`,
          height: "2px",
          background: "#FFFFFF",
          opacity: 1,
          pointerEvents: "none",
        }}
      />

      {/* 상단 그라데이션(화면용) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background: "linear-gradient(180deg, rgba(0,0,0,0.80) 0%, rgba(41,41,41,0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 하단 그라데이션(화면용) */}
      <div
        className="absolute left-0 w-full"
        style={{
          top: "77.51%",
          height: "22.48%",
          background: "linear-gradient(0deg, rgba(0,0,0,0.80) 0%, rgba(41,41,41,0.00) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 편집용 DOM 텍스트들 */}
      <div className="absolute h-[9.5%] w-[70%] text-white text-center top-[18%] left-1/2 transform -translate-x-1/2 flex items-center justify-center">
        <p
          ref={topRef}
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
          ref={bodyRef}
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

      <div
        className="absolute h-[10.9%] text-white text-center left-1/2 transform -translate-x-1/2"
        style={{ top: `${(638 / WANT_H) * 29}%` }}
      >
        <p
          ref={storeRef}
          className="text-white text-left break-keep pb-12"
          style={{
            color: "rgba(215, 215, 215, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "BMYEONSUNG",
            fontSize: `${63 * (365 / 1024)}px`,
            fontStyle: "normal",
            lineHeight: `${66 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {storeName}
        </p>
      </div>

      <div className="absolute top-[92.7%] w-[80%] text-white text-center left-1/2 transform -translate-x-1/2">
        <p
          ref={roadRef}
          className="text-white text-center break-keep pb-12"
          style={{
            color: "rgba(255, 255, 255, 0.8)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${37 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${50 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {roadName}
        </p>
      </div>

      {/* 합성용 숨김 캔버스 */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template5;
