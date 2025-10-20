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

// contain: 프레임 안에 전체가 보이게(여백 허용)
function drawContainToRect(ctx, img, dx, dy, dw, dh, { anchorX = 0.5, anchorY = 0.5, zoom = 1 } = {}) {
  if (!img) return;
  const ir = img.width / img.height;
  const tr = dw / dh;
  let rw, rh;
  if (ir > tr) {               // 가로가 더 김 → 높이에 맞춤
    rh = dh * zoom; rw = rh * ir;
  } else {                     // 세로가 더 김/같음 → 너비에 맞춤
    rw = dw * zoom; rh = rw / ir;
  }
  const ox = dx + Math.round((dw - rw) * anchorX);
  const oy = dy + Math.round((dh - rh) * anchorY);
  ctx.drawImage(img, ox, oy, rw, rh);
}

// cover: 프레임 꽉 채우게(크롭 발생)
function drawCoverToRect(ctx, img, dx, dy, dw, dh, { anchorX = 0.5, anchorY = 0.0, zoom = 1 } = {}) {
  if (!img) return;
  const scale = Math.max(dw / img.width, dh / img.height) * zoom;
  const rw = img.width * scale;
  const rh = img.height * scale;
  const ox = dx + Math.round((dw - rw) * anchorX);
  const oy = dy + Math.round((dh - rh) * anchorY);
  ctx.drawImage(img, ox, oy, rw, rh);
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
  const padT = px(cs.paddingTop);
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
      if (w <= boxW) cur = test; else { if (cur) out.push(cur); cur = words[i]; }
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

// -------- 상단 이미지 합성(오프스크린 1024×712 고정) --------
function composeTopImage(mainImg, isPng) {
  const off = document.createElement("canvas");
  off.width = W;
  off.height = IMG_H;
  const octx = off.getContext("2d");

  // 배경색: PNG(투명) → 보라 / JPG 등(배경 O) → 베이지
  octx.fillStyle = isPng ? "#2C1E5E" : "#2C1E5E";
  octx.fillRect(0, 0, W, IMG_H);

  if (isPng) {
    // 배경제거 컵만: cover로 조금 크게, 위쪽 기준(흰띠 방지)
    drawCoverToRect(octx, mainImg, 0, 0, W, IMG_H, { anchorX: 0.5, anchorY: 0.0, zoom: 1.02 });
  } else {
    // 원본 배경: contain으로 컵 전체 보이게
    drawContainToRect(octx, mainImg, 0, 0, W, IMG_H, { anchorX: 0.5, anchorY: 0.5, zoom: 1.0 });
  }
  return off;
}

// --------------------------------

const Template9 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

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

      const isPng = typeof imageUrl === "string" && imageUrl.toLowerCase().includes(".png");
      const top = composeTopImage(main, isPng);      // ★ 1024×712 고정으로 먼저 합성

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 전체 클리어
      ctx.clearRect(0, 0, W, H);

      // 상단 0~712 붙이기
      ctx.drawImage(top, 0, 0);

      // 하단 712~1024 흰 배경
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, IMG_H, W, H - IMG_H);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ===== 저장용 합성 =====
  const exportAsImage = useCallback(async () => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    const r = await waitForLayout(rootRef.current);
    const viewW = r?.width  || W;   // DOM 실제 폭
    const viewH = r?.height || H;   // DOM 실제 높이
    const IMG_H_DOM = viewH * (IMG_H / H);  // ✅ DOM 기준 상단 이미지 영역 높이

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");

    // 결과물 사이즈는 1024x1024 고정
    cvs.width  = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);

    // ✅ DOM → 결과 좌표 매핑 (가로/세로 각각)
    const sx = W / viewW;
    const sy = H / viewH;
    ctx.setTransform(dpr * sx, 0, 0, dpr * sy, 0, 0);

    // 전체 클리어
    ctx.clearRect(0, 0, viewW, viewH);

    // ---------- 상단(0 ~ IMG_H_DOM)만 그리기 ----------
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, viewW, IMG_H_DOM);
    ctx.clip();

    // 배경(배경제거 PNG일 때 보라가 보임 / 원본배경이면 이미지가 덮음)
    ctx.fillStyle = "#2C1E5E";
    ctx.fillRect(0, 0, viewW, IMG_H_DOM);

    const main = await loadImage(imageUrl);
    const isPng = typeof imageUrl === "string" && imageUrl.toLowerCase().includes(".png");

    if (isPng) {
      // 배경제거 PNG → 보라 배경 + 컵만 보이게(cover), 위쪽 기준
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, viewW, IMG_H_DOM);
      drawCoverToRect(ctx, main, 0, 0, viewW, IMG_H_DOM, { anchorX: 0.5, anchorY: 0.0, zoom: 1.02 });
    } else {
      // 원본 배경 이미지 → 보라 배경 + 컵 전체 보이게(contain)
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, viewW, IMG_H_DOM);
      drawContainToRect(ctx, main, 0, 0, viewW, IMG_H_DOM, { anchorX: 0.5, anchorY: 0.5, zoom: 1.0 });
    }

    ctx.restore();

    // ---------- 하단(IMG_H_DOM ~ viewH) 흰 박스 ----------
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, IMG_H_DOM, viewW, viewH - IMG_H_DOM);

    // ---------- 배지/텍스트 (DOM 좌표로 그리기) ----------
    drawDomRect(ctx, badgeRef.current, r);
    drawTextFromDOM(ctx, badgeRef.current, r);
    drawTextFromDOM(ctx, storeRef.current,  r);
    drawTextFromDOM(ctx, bodyRef.current,   r);
    drawTextFromDOM(ctx, roadRef.current,   r);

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
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 9"
          className="w-full h-full select-none pointer-events-none"
          draggable={false}
        />
      ) : <p>이미지 로딩 중...</p>}

      {/* 배지: 지금방문! */}
      <div
        ref={badgeRef}
        className="absolute text-center right-3 bottom-3 px-6 py-1"
        style={{ backgroundColor:"#9BC5C4", color:"#fff", fontWeight:700, lineHeight: 1, }}
      >
        지금방문!
      </div>

      {/* 하단 텍스트 */}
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

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template9;
