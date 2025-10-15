// src/components/.../Template2.jsx
import React, { useEffect, useRef, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;
const KEY = "template_event_4to7_2";

// --- utils (Template1/5와 동일 패턴) -----------------------------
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
// object-fit: cover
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

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 합성 함수 (exporter)
  const exportAsImage = useCallback(async () => {
    if (!imageUrl) throw new Error("imageUrl is empty");
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const containerRect = rootRef.current.getBoundingClientRect();
    const viewW = containerRect.width;
    const viewH = containerRect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);

    const scale = WANT_W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경 (object-fit: cover)
    const img = await loadImage(imageUrl);
    drawCoverToViewFrame(ctx, img, viewW, viewH);

    // 2) 상단/하단 그라데이션 (Template2 값)
    {
      const hTop = viewH * 0.4324;
      const g = ctx.createLinearGradient(0, 0, 0, hTop);
      g.addColorStop(0, "rgba(3, 17, 39, 0.66)");
      g.addColorStop(0.515, "rgba(6, 25, 63, 0.66)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, hTop);
    }
    {
      const y2 = viewH * 0.7751;
      const h2 = viewH * 0.2248;
      const g = ctx.createLinearGradient(0, y2 + h2, 0, y2);
      g.addColorStop(0, "rgba(0, 0, 0, 0.66)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, y2, viewW, h2);
    }

    // 3) 장식 이미지 합성 (season / star / group)
    //   - 소스 경로는 네 기존 코드 그대로 사용
    const seasonImg = await loadImage("/assets/template_back/event/4to7/ver2/subtract.png");
    const starImg   = await loadImage("/assets/template_back/event/4to7/ver2/star.png");
    const groupImg  = await loadImage("/assets/template_back/event/4to7/ver2/star2.png");

    // season
    ctx.drawImage(seasonImg, 0, 0, 1024, 422);

    // star들
    ctx.drawImage(starImg, 611, 300, 201, 201);
    ctx.drawImage(starImg,  37, 570, 176, 176);
    ctx.drawImage(starImg,  76, 154, 124, 124);
    ctx.drawImage(starImg, 831, 128, 127, 127);

    // group
    ctx.drawImage(groupImg, 449.44, 56.16, 222.8, 216.93);

    // 4) 텍스트
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    return canvas.toDataURL("image/jpeg", 0.92);
  }, [imageUrl]);

  // 전역 exporter 등록
  useEffect(() => {
    window.__templateExports ??= {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  // 화면 렌더(편집 미리보기)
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
      {/* 배경(편집 화면) */}
      <img
        src={imageUrl}
        alt="bg"
        crossOrigin="anonymous"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />

      {/* 상단 그라데이션(화면용) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background:
            "linear-gradient(180deg, rgba(3, 17, 39, 0.66) 0%, rgba(6, 25, 63, 0.66) 51.5%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 하단 그라데이션(화면용) */}
      <div
        className="absolute left-0 w-full"
        style={{
          top: "77.51%",
          height: "22.48%",
          background:
            "linear-gradient(0deg, rgba(0, 0, 0, 0.66) 0%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 장식 이미지(편집 화면에도 표시해서 WYSIWYG 맞춤) */}
      <img
        src="/assets/template_back/event/4to7/ver2/subtract.png"
        alt="season"
        className="absolute select-none pointer-events-none"
        style={{ left: 0, top: 0, width: "100%", height: `${(422 / WANT_H) * 100}%`, objectFit: "cover" }}
        draggable={false}
        crossOrigin="anonymous"
      />
      <img
        src="/assets/template_back/event/4to7/ver2/star.png"
        alt="star1"
        className="absolute select-none pointer-events-none"
        style={{ left: `${611 / WANT_W * 100}%`, top: `${300 / WANT_H * 100}%`, width: `${201 / WANT_W * 100}%`, height: `${201 / WANT_H * 100}%` }}
        draggable={false}
        crossOrigin="anonymous"
      />
      <img
        src="/assets/template_back/event/4to7/ver2/star.png"
        alt="star2"
        className="absolute select-none pointer-events-none"
        style={{ left: `${37 / WANT_W * 100}%`, top: `${570 / WANT_H * 100}%`, width: `${176 / WANT_W * 100}%`, height: `${176 / WANT_H * 100}%` }}
        draggable={false}
        crossOrigin="anonymous"
      />
      <img
        src="/assets/template_back/event/4to7/ver2/star.png"
        alt="star3"
        className="absolute select-none pointer-events-none"
        style={{ left: `${76 / WANT_W * 100}%`, top: `${154 / WANT_H * 100}%`, width: `${124 / WANT_W * 100}%`, height: `${124 / WANT_H * 100}%` }}
        draggable={false}
        crossOrigin="anonymous"
      />
      <img
        src="/assets/template_back/event/4to7/ver2/star.png"
        alt="star4"
        className="absolute select-none pointer-events-none"
        style={{ left: `${831 / WANT_W * 100}%`, top: `${128 / WANT_H * 100}%`, width: `${127 / WANT_W * 100}%`, height: `${127 / WANT_H * 100}%` }}
        draggable={false}
        crossOrigin="anonymous"
      />
      <img
        src="/assets/template_back/event/4to7/ver2/star2.png"
        alt="group"
        className="absolute select-none pointer-events-none"
        style={{ left: `${449.44 / WANT_W * 100}%`, top: `${56.16 / WANT_H * 100}%`, width: `${222.8 / WANT_W * 100}%`, height: `${216.93 / WANT_H * 100}%` }}
        draggable={false}
        crossOrigin="anonymous"
      />

      {/* 텍스트 블록(Template2 스타일) */}
      <div
        className="absolute w-[80.14%] text-white text-center"
        style={{ top: `${(365 / WANT_H) * 48}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "SeoulNamsanB",
            fontSize: `${80 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: `${100 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            paddingBottom: "3vw",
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
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${60 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 550,
            lineHeight: `${64 * (365 / 1024)}px`,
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
          bottom: `${(638 / WANT_H) * 14}%`,
          color: "#FFF",
          fontFeatureSettings: "'case' on",
          fontFamily: "Pretendard",
          fontSize: `${48 * (365 / 1024)}px`,
          fontStyle: "normal",
          fontWeight: 300,
          lineHeight: `${55 * (365 / 1024)}px`,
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

export default Template2;
