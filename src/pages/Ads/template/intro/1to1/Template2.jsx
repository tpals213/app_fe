// src/components/.../Template2.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const W = 1024;
const H = 1024;
const KEY = "template_intro_1to1_2";

/* ---------------- utils ---------------- */
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    try { img.crossOrigin = "anonymous"; } catch {}
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function drawCoverSquare(ctx, img, size) {
  if (!img) return;
  const ow = img.width, oh = img.height;
  const or = ow / oh;

  let rw, rh;
  if (or > 1) { // wider
    rh = size; rw = Math.round(ow * (size / oh));
  } else {
    rw = size; rh = Math.round(oh * (size / ow));
  }

  const off = document.createElement("canvas");
  off.width = rw; off.height = rh;
  off.getContext("2d").drawImage(img, 0, 0, rw, rh);

  const cx = Math.max(0, Math.round((rw - size) / 2));
  const cy = Math.max(0, Math.round((rh - size) / 2));
  ctx.drawImage(off, cx, cy, size, size, 0, 0, size, size);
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
    startX = align === "center" ? x - w / 2 : x - w;
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    ctx.fillText(ch, startX, y);
    startX += ctx.measureText(ch).width + ls;
  }
}

/** DOM과 동일 라인박스(top 기준, padding/leading 반영) */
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

  // padding/line-height
  const padT = px(cs.paddingTop), padB = px(cs.paddingBottom);
  const padL = px(cs.paddingLeft), padR = px(cs.paddingRight);
  const fs = px(fontSize);
  const cssLH = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);
  const lineHeight = cssLH || Math.max(fs * 1.2, fs);
  const leading = Math.max(0, lineHeight - fs);

  // 세로쓰기 처리
  const writingMode = cs.writingMode || cs["writing-mode"] || "";
  if (writingMode.startsWith("vertical")) {
    return drawVerticalTextFromDOM(ctx, el, containerRect);
  }

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textBaseline = "top";

  const r = el.getBoundingClientRect();
  const cx = containerRect.left, cy = containerRect.top;
  const boxLeft = r.left - cx + padL;
  const boxTop  = r.top  - cy + padT;
  const boxWidth = Math.max(0, r.width - padL - padR);

  const xLeft   = boxLeft;
  const xCenter = boxLeft + boxWidth / 2;
  const xRight  = boxLeft + boxWidth;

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

  let y = boxTop + leading / 2;
  for (const line of lines) {
    drawLineWithLetterSpacing(ctx, line, baseX, y, textAlign, letterSpacing);
    y += lineHeight;
  }
  ctx.restore();
}

/** writing-mode: vertical-rl; text-orientation: upright; */
function drawVerticalTextFromDOM(ctx, el, containerRect) {
  const text = el?.textContent ?? "";
  if (!text || !el) return;

  const cs = getComputedStyle(el);
  const fontStyle = cs.fontStyle || "normal";
  const fontWeight = cs.fontWeight || "400";
  const fontSize = cs.fontSize || "16px";
  const fontFamily = cs.fontFamily || "sans-serif";
  const color = cs.color || "rgba(255,255,255,1)";
  const opacity = cs.opacity != null ? Number(cs.opacity) : 1;

  const fs = px(fontSize);
  const cssLH = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);
  const step = cssLH || fs * 1.2; // 세로 간격

  const r = el.getBoundingClientRect();
  const cx = containerRect.left, cy = containerRect.top;
  const x = r.left - cx + r.width / 2;  // 중앙 정렬
  const yStart = r.top - cy;            // 박스 top

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  let y = yStart + fs / 2;
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], x, y);
    y += step;
  }
  ctx.restore();
}

async function ensureFontsLoaded() {
  if (!document.fonts?.load) return;
  try {
    await Promise.all([
      document.fonts.load('400 53px "DoHyeon"'),
      document.fonts.load('400 35px "GowunDodum"'),
    ]);
  } catch {}
}
/* -------------------------------------- */

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const storeRef = useRef(null);   // 세로 매장명
  const bodyRef  = useRef(null);   // 본문(편집)
  const roadRef  = useRef(null);   // 하단 주소

  const { editBotText, handleBot } = useTextExtraction(text);

  /* 미리보기: 배경색 + 사진 cover + 프레임/배경 PNG */
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [main, frame, bg] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/intro/1to1/ver2/frame.png"),
        loadImage("/assets/template_back/intro/1to1/ver2/back.png"),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경 먼저 칠하기
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, H);

      // 사진 cover
      drawCoverSquare(ctx, main, W);

      // 프레임/배경 (UI 좌표 동일)
      if (frame) ctx.drawImage(frame, 10, 100, 660, 900);
      if (bg)    ctx.drawImage(bg, 453, 0, 571, H);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  /* 내보내기: 화면 레이아웃 그대로 합성 + 배경색 반영 */
  const exportAsImage = useCallback(async () => {
    await ensureFontsLoaded();

    const r = rootRef.current.getBoundingClientRect();
    const viewW = r.width, viewH = r.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    const scale = W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경 먼저
    ctx.fillStyle = "#2C1E5E";
    ctx.fillRect(0, 0, viewW, viewH);

    // 2) 베이스 스냅샷 or 폴백 재합성
    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      const [main, frame, bg] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/intro/1to1/ver2/frame.png"),
        loadImage("/assets/template_back/intro/1to1/ver2/back.png"),
      ]);
      drawCoverSquare(ctx, main, viewW);
      if (frame) ctx.drawImage(frame, 10, 100, 660, 900);
      if (bg)    ctx.drawImage(bg, 453, 0, 571, viewH);
    }

    // 3) 텍스트 복제 (세로/가로)
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, roadRef.current, r);
    drawTextFromDOM(ctx, storeRef.current, r);

    // 4) export
    let dataUrl;
    try { dataUrl = cvs.toDataURL("image/jpeg", 0.92); }
    catch { dataUrl = cvs.toDataURL("image/png"); }
    return dataUrl;
  }, [finalImage, imageUrl]);

  /* RN/WebView에서 호출할 키 등록 */
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_intro_1to1_2"
      ref={rootRef}
      className="relative"
      style={{ background:"#2C1E5E", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
    >
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 2"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* 세로 매장명 (화면) */}
      <div
        className="absolute"
        style={{ top:`${(240/1024)*100}%`, left:`${(850/1024)*100}%` }}
      >
        <p
          ref={storeRef}
          className="text-white text-center overflow-hidden text-ellipsis"
          style={{
            color:"#FFF",
            fontFeatureSettings:"'case' on",
            fontFamily:"'GowunDodum', sans-serif",
            fontSize:`${35 * (431/1024)}px`,
            fontWeight:400,
            lineHeight:`${68 * (431/1024)}px`,
            letterSpacing:"0.50em",
            writingMode:"vertical-rl",
            textOrientation:"upright",
            whiteSpace:"pre-line",
          }}
        >
          {storeName}
        </p>
      </div>

      {/* 본문 + 주소 (화면) */}
      <div
        className="absolute"
        style={{ bottom:`${(62/1024)*100}%`, left:`${(50/1024)*100}%` }}
      >
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color:"#FFF",
            fontFeatureSettings:"'case' on",
            fontFamily:"DoHyeon",
            fontSize:`${53 * (431/1024)}px`,
            lineHeight:`${53 * (431/1024)}px`,
            whiteSpace:"pre-line",
            maxWidth:"68vw",
            paddingBottom:"4vw",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>

        <p
          ref={roadRef}
          className="text-white text-left overflow-hidden text-ellipsis"
          style={{
            color:"#FFF",
            fontFeatureSettings:"'case' on",
            fontFamily:"'DoHyeon', sans-serif",
            fontSize:`${34.5 * (431/1024)}px`,
            lineHeight:`${42 * (431/1024)}px`,
            paddingLeft:"1vw",
          }}
        >
          {roadName}
        </p>
      </div>

      <canvas ref={canvasRef} style={{ display:"none" }} />
    </div>
  );
};

export default Template2;
