// src/components/.../Template9.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1024;
const IMG_H = 712; // 상단 이미지 영역 높이
const KEY = "template_intro_1to1_9";

// ---------- utils ----------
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
// cover → 중앙 크롭 (dw×dh 프레임에 맞춤)
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const ir = img.width / img.height;
  const tr = dw / dh;
  let rw, rh;
  if (ir > tr) { // 가로 긴 이미지 → 좌우 자름
    rh = dh; rw = img.width * (dh / img.height);
  } else {       // 세로 긴 이미지 → 상하 자름
    rw = dw; rh = img.height * (dw / img.width);
  }
  const off = document.createElement("canvas");
  off.width = Math.round(rw); off.height = Math.round(rh);
  off.getContext("2d").drawImage(img, 0, 0, rw, rh);
  const cx = Math.max(0, Math.round((rw - dw) / 2));
  const cy = Math.max(0, Math.round((rh - dh) / 2));
  ctx.drawImage(off, cx, cy, dw, dh, dx, dy, dw, dh);
}

const px = (v) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0);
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
function drawTextFromDOM(ctx, el, containerRect) {
  const text = el?.textContent ?? "";
  if (!text || !el) return;

  const cs = getComputedStyle(el);
  const fontStyle = cs.fontStyle || "normal";
  const fontWeight = cs.fontWeight || "400";
  const fontSize = cs.fontSize || "16px";
  const fontFamily = cs.fontFamily || "sans-serif";
  const textAlign = (cs.textAlign || "left").toLowerCase();
  const color = cs.color || "rgba(0,0,0,1)";
  const opacity = cs.opacity != null ? Number(cs.opacity) : 1;
  const letterSpacing = cs.letterSpacing === "normal" ? 0 : px(cs.letterSpacing);
  const fs = px(fontSize);
  const cssLH = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);
  const lineHeight = cssLH || Math.max(fs * 1.2, fs);
  const padT = px(cs.paddingTop), padB = px(cs.paddingBottom);
  const padL = px(cs.paddingLeft), padR = px(cs.paddingRight);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textBaseline = "alphabetic";

  const r = el.getBoundingClientRect();
  const cx = containerRect.left, cy = containerRect.top;
  const xBox = r.left - cx + padL;
  const yBox = r.top  - cy + padT;
  const boxW = Math.max(0, r.width - padL - padR);

  const xLeft = xBox;
  const xCenter = xBox + boxW / 2;
  const xRight = xBox + boxW;

  const m = ctx.measureText("Mg");
  const ascent = m.actualBoundingBoxAscent || fs * 0.8;
  let y = yBox + ascent;

  const lines = String(text).split(/\n/).flatMap(raw => {
    const words = raw.split(" ");
    let cur = "", out = [];
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + " " + words[i] : words[i];
      const w = measureWithLetterSpacing(ctx, test, letterSpacing);
      if (w <= boxW) cur = test;
      else { if (cur) out.push(cur); cur = words[i]; }
    }
    out.push(cur);
    return out;
  });

  let baseX;
  if (textAlign === "left") baseX = xLeft;
  else if (textAlign === "right") baseX = xRight;
  else baseX = xCenter;

  for (const line of lines) {
    drawLineWithLetterSpacing(ctx, line, baseX, y, textAlign, letterSpacing);
    y += lineHeight;
  }
  ctx.restore();
}
function drawDomRect(ctx, el, containerRect) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const x = r.left - containerRect.left;
  const y = r.top  - containerRect.top;
  const w = r.width;
  const h = r.height;
  const bg = cs.backgroundColor || "rgba(0,0,0,0)";
  const opacity = cs.opacity != null ? Number(cs.opacity) : 1;
  const br = px(cs.borderRadius);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = bg;
  if (br > 0) {
    const rr = Math.min(br, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}
async function waitForLayout(el, timeoutMs = 800) {
  const t0 = performance.now();
  return new Promise((resolve) => {
    const loop = () => {
      const r = el?.getBoundingClientRect?.();
      if (r && r.width > 1 && r.height > 1) return resolve(r);
      if (performance.now() - t0 > timeoutMs) return resolve(r || { left:0, top:0, width:W, height:H });
      requestAnimationFrame(loop);
    };
    loop();
  });
}
// --------------------------------

const Template9 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면 텍스트 refs
  const storeRef = useRef(null);
  const bodyRef  = useRef(null);
  const roadRef  = useRef(null);
  const badgeRef = useRef(null);

  const { editBotText, handleBot } = useTextExtraction(text);

  // ===== 미리보기 합성 =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const main = await loadImage(imageUrl);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 0) 전체 배경 흰색
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0,0,W,H);

      // 1) 상단 이미지 영역 배경(파랑)
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, IMG_H);

      // 2) 이미지 cover 중앙 크롭
      drawCoverToRect(ctx, main, 0, 0, W, IMG_H);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ===== 저장용 합성 =====
  const exportAsImage = useCallback(async () => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
    const r = await waitForLayout(rootRef.current);
    const viewW = r?.width || W;
    const viewH = r?.height || H;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    const scale = W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 0) 전체 배경 흰색
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, viewW, viewH);

    // 1) 상단 이미지 영역 배경(파랑)
    ctx.fillStyle = "#2C1E5E";
    ctx.fillRect(0, 0, viewW, IMG_H);

    // 2) 이미지
    const main = await loadImage(imageUrl);
    drawCoverToRect(ctx, main, 0, 0, viewW, IMG_H);

    // 3) 배지 배경/텍스트
    drawDomRect(ctx, badgeRef.current, r);
    drawTextFromDOM(ctx, badgeRef.current, r);

    // 4) 텍스트(상호/본문/주소)
    drawTextFromDOM(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current,  r);
    drawTextFromDOM(ctx, roadRef.current,  r);

    // export
    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [imageUrl]);

  // 외부 호출 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_intro_1to1_9"
      ref={rootRef}
      className="relative"
      style={{ background:"#FFFFFF", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
    >
      {/* 미리보기 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 9"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : <p>이미지 로딩 중...</p>}

      {/* 배지: 지금방문! */}
      <div
        ref={badgeRef}
        className="absolute text-center right-3 bottom-0 px-6 py-2"
        style={{ backgroundColor:"#9BC5C4", color:"#000", fontWeight:700 }}
      >
        지금방문!
      </div>

      {/* 상호 + 본문 + 주소 */}
      <div
        className="absolute text-left"
        style={{
          top: `${(765 / 1024) * 100}%`,
          left: `${(82 / 1024) * 100}%`,
          width: `${(554 / 1024) * 100}%`,
        }}
      >
        <p
          ref={storeRef}
          className="font-bold"
          style={{
            color: "#95D0CF",
            fontFamily: "Pretendard",
            fontWeight: 600,
            fontSize: `${55 * (431 / 1024)}px`,
            lineHeight: `${54 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {storeName}
        </p>

        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#95D0CF",
            fontFamily: "Pretendard",
            fontSize: `${36 * (431 / 1024)}px`,
            fontWeight: 600,
            lineHeight: `${44 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
            wordBreak: "keep-all",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>

        <p
          ref={roadRef}
          style={{
            color: "#95D0CF",
            fontFamily: "Pretendard",
            fontSize: `${24 * (431 / 1024)}px`,
            lineHeight: `${42 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
            wordBreak: "keep-all",
          }}
        >
          {roadName}
        </p>
      </div>

      {/* 숨김 캔버스 */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template9;
