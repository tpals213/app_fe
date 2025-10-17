// src/components/.../Template3.jsx
import React, { useEffect, useRef, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

// ---- 출력 해상도(정사각형) -----------------------------------
const WANT_W = 1024;
const WANT_H = 1024;

// ---- utils ---------------------------------------------------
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
// DOM 텍스트를 캔버스에 동일 렌더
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
// DOM 박스(배경 사각형) 그리기
function drawDomRect(ctx, el, containerRect) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const x = r.left - containerRect.left;
  const y = r.top - containerRect.top;
  const w = r.width;
  const h = r.height;
  const bg = cs.backgroundColor || "rgba(0,0,0,0)";
  const opacity = cs.opacity != null ? Number(cs.opacity) : 1;

  ctx.save();
  ctx.globalAlpha = opacity;
  // border-radius 간단 반영(라운드가 있으면 path)
  const br = px(cs.borderRadius);
  if (br > 0) {
    const rr = Math.min(br, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();
  } else {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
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
function drawCenterSingleLine(ctx, el, containerRect) {
  if (!el) return;
  const text = el.textContent ?? "";
  if (!text) return;

  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();

  const x0 = r.left - containerRect.left;
  const y0 = r.top  - containerRect.top;
  const w  = r.width;
  const h  = r.height;

  // 폰트/색상
  const fontStyle  = cs.fontStyle || "normal";
  const fontWeight = cs.fontWeight || "400";
  const fontSize   = cs.fontSize || "16px";
  const fontFamily = cs.fontFamily || "sans-serif";
  const color      = cs.color || "#000";
  const letterSpacing = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) || 0;

  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // 중앙 좌표
  const cx = x0 + w / 2;
  const cy = y0 + h / 2;

  // letter-spacing 간단 적용(문자 단위로)
  if (letterSpacing) {
    let x = cx - (ctx.measureText(text).width + (text.length - 1) * letterSpacing) / 2;
    for (const ch of text) {
      ctx.fillText(ch, x, cy);
      x += ctx.measureText(ch).width + letterSpacing;
    }
  } else {
    ctx.fillText(text, cx, cy);
  }
  ctx.restore();
}

// ---- Component ----------------------------------------------
const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  // 텍스트 refs
  const topRef = useRef(null);
  const botRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  // "이벤트" 파란 뱃지 refs(배경 div + 텍스트 p)
  const badgeBoxRef = useRef(null);
  const badgeTextRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 내보내기: 화면 좌표계를 기준으로 캔버스에서 직접 합성
  const exportAsImage = useCallback(async (mode = "dataUrl") => {
    if (!imageUrl) throw new Error("imageUrl is empty");
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const containerRect = rootRef.current.getBoundingClientRect();
    const viewW = containerRect.width;
    const viewH = containerRect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // 출력 해상도 + 스케일 매핑
    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);
    const scale = WANT_W / viewW; // aspectRatio 1:1 가정
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경 이미지 (object-fit: cover 동일)
    const baseImg = await loadImage(imageUrl);
    drawCoverToViewFrame(ctx, baseImg, viewW, viewH);

    // 2) 상/하단 오버레이 PNG 합성 (화면과 동일 좌표)
    const topImg = await loadImage("/assets/template_back/event/1to1/ver2/back_top.png");
    const btImg  = await loadImage("/assets/template_back/event/1to1/ver2/back_bottom.png");
    // 템플릿의 실제 화면 배치에 맞춰 그리기
    ctx.drawImage(topImg, 0, 0, viewW, (173 / WANT_H) * viewH);       // 상단
    ctx.drawImage(btImg,  0, (534 / WANT_H) * viewH, viewW, (490 / WANT_H) * viewH); // 하단

    // 3) 뱃지(파란 배경 사각형) → DOM 크기 그대로 캔버스에
    drawDomRect(ctx, badgeBoxRef.current, containerRect);

    // 4) 텍스트(상단/본문/가게/도로명/뱃지 텍스트) → DOM 스타일/좌표 그대로
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, botRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);
    // drawTextFromDOM(ctx, badgeTextRef.current, containerRect);
    drawCenterSingleLine(ctx, badgeTextRef.current, containerRect);

    return canvas.toDataURL("image/png");
  }, [imageUrl]);

  // 외부(onSave 등)에서 부를 수 있게 export 등록
  useEffect(() => {
    const key = "template_event_1to1_3";
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[key] = exportAsImage;
    return () => { delete window.__templateExports[key]; };
  // }, [imageUrl, editTopText, editBotText, storeName, roadName]);
  }, [exportAsImage]);

  // 화면 편집용 렌더(정사각형 비율 고정)
  return (
    <div
      id="template_event_1to1_3"
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`,
        background: "#2C1E5E",
        overflow: "hidden",
      }}
    >
      {/* 배경 이미지(편집용) */}
      <img
        src={imageUrl}
        alt="bg"
        crossOrigin="anonymous"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />

      {/* 상단/하단 오버레이 PNG(편집용) */}
      <img
        src="/assets/template_back/event/1to1/ver2/back_top.png"
        alt="top overlay"
        crossOrigin="anonymous"
        className="absolute left-0 w-full"
        style={{ top: 0, height: `${(173 / WANT_H) * 100}%`, objectFit: "cover", pointerEvents: "none" }}
        draggable={false}
      />
      <img
        src="/assets/template_back/event/1to1/ver2/back_bottom.png"
        alt="bottom overlay"
        crossOrigin="anonymous"
        className="absolute left-0 w-full"
        style={{ top: `${(534 / WANT_H) * 100}%`, height: `${(490 / WANT_H) * 100}%`, objectFit: "cover", pointerEvents: "none" }}
        draggable={false}
      />

      {/* 상단 제목 */}
      <div className="absolute w-[80%] top-[13%] left-1/2 -translate-x-1/2">
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text pb-4 blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${55 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: `${60 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            textAlign: "center",
          }}
        >
          {editTopText}
        </p>
      </div>

      {/* 파란 뱃지(배경 div + 텍스트) */}
      <div
        ref={badgeBoxRef}
        className="absolute flex items-center justify-center"
        style={{
          top: "55.5%",
          left: "5.5%",
          background: "#09C5FE",
          padding: "0.125rem 0.375rem", // px-1.5 py-0.5
        }}
      >
        <p
          ref={badgeTextRef}
          className="text-white text-center font-normal leading-[16px]"
          style={{
            fontSize: `${32 * (365 / 1024)}px`,
            lineHeight: `${32 * (365 / 1024)}px`,
            fontFamily: "DoHyeon",
            whiteSpace: "pre-line",
          }}
        >
          이벤트
        </p>
      </div>

      {/* 본문 */}
      <div className="absolute w-[85%] top-[62%] left-[4.5%]">
        <p
          ref={botRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${62.5 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: `${66 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            textAlign: "left",
          }}
        >
          {editBotText}
        </p>
      </div>

      {/* 하단 가게명/도로명 */}
      <div className="absolute w-full" style={{ top: `${(855 / 1024) * 100}%` }}>
        <p
          ref={storeRef}
          className="text-white text-center break-keep"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${40 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: `${48 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            textAlign: "center",
          }}
        >
          {storeName}
        </p>
        <p
          ref={roadRef}
          className="text-white text-center break-keep"
          style={{
            color: "rgba(255, 255, 255, 0.80)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${36 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: `${36 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            textAlign: "center",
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

export default Template3;
