// src/components/.../Template6.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1080;
const H = 1080;
const KEY = "template_intro_1to1_6";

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

// 원본을 정사각형 프레임(W×W)로 cover하여 중앙 크롭
function drawCoverSquare(ctx, img, size) {
  if (!img) return;
  const ow = img.width, oh = img.height;
  const or = ow / oh;

  let rw, rh;
  if (or > 1) { rh = size; rw = Math.round(ow * (size / oh)); }
  else        { rw = size; rh = Math.round(oh * (size / ow)); }

  const off = document.createElement("canvas");
  off.width = rw; off.height = rh;
  off.getContext("2d").drawImage(img, 0, 0, rw, rh);

  const cx = Math.max(0, Math.round((rw - size) / 2));
  const cy = Math.max(0, Math.round((rh - size) / 2));
  ctx.drawImage(off, cx, cy, size, size, 0, 0, size, size);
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

// DOM 텍스트를 현재 스타일/좌표로 캔버스에 복제
function drawTextFromDOM(ctx, el, containerRect) {
  const text = el?.textContent ?? "";
  if (!text || !el) return;

  const cs = getComputedStyle(el);
  const fontStyle    = cs.fontStyle || "normal";
  const fontWeight   = cs.fontWeight || "400";
  const fontSize     = cs.fontSize || "16px";
  const fontFamily   = cs.fontFamily || "sans-serif";
  const textAlign    = (cs.textAlign || "left").toLowerCase();
  const color        = cs.color || "rgba(0,0,0,1)";
  const opacity      = cs.opacity != null ? Number(cs.opacity) : 1;
  const letterSpacing= cs.letterSpacing === "normal" ? 0 : px(cs.letterSpacing);
  const cssLH        = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);
  const fs           = px(fontSize);
  const lineHeight   = cssLH || Math.max(fs * 1.2, fs);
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

  // ascent를 이용해 baseline 보정
  const m = ctx.measureText("Mg");
  const ascent = m.actualBoundingBoxAscent || fs * 0.8;
  let y = yBox + ascent;

  const wordsToLines = (raw) => {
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
  };

  const lines = String(text).split(/\n/).flatMap(wordsToLines);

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

// ---------- Component ----------
const Template6 = ({
  imageUrl, text, storeName, roadName, weather, tag, weekday, isCaptured,
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면에 보이는 편집 DOM refs
  const storeRef = useRef(null);
  const bodyRef  = useRef(null);
  const roadRef  = useRef(null);

  const { editBotText, handleBot } = useTextExtraction(text);

  const formatStoreName = (name = "") => {
    const chunk = 11;
    let out = "";
    for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
    return out.trim();
  };

  // ===== 미리보기 합성 =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [main, box] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/intro/1to1/ver6/box.png"),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경색 먼저
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, H);

      // 사진 cover
      drawCoverSquare(ctx, main, W);

      // 박스 PNG (UI 좌표와 동일)
      if (box) ctx.drawImage(box, 166, 192, 760, 743.99);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ===== 저장용 합성 (화면과 동일 스케일/좌표) =====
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

    // 1) 배경 + 베이스
    ctx.fillStyle = "#2C1E5E";
    ctx.fillRect(0, 0, viewW, viewH);

    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      const [main, box] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/intro/1to1/ver6/box.png"),
      ]);
      drawCoverSquare(ctx, main, viewW);
      if (box) ctx.drawImage(box, 166 * (viewW/W), 192 * (viewH/H), 760 * (viewW/W), 743.99 * (viewH/H));
    }

    // 2) 텍스트 복제
    drawTextFromDOM(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, roadRef.current, r);

    // 3) export
    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [finalImage, imageUrl]);

  // 외부(onSave)에서 호출할 수 있도록 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_intro_1to1_6"
      ref={rootRef}
      className="relative"
      style={{ background:"#2C1E5E", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
    >
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 6"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (<p>이미지 로딩 중...</p>)}

      {/* 상호명 */}
      <div className="absolute" style={{ top:`${(78/1024)*100}%`, left:`${(68/1024)*100}%` }}>
        <p
          ref={storeRef}
          className="text-white text-center overflow-hidden text-ellipsis"
          style={{
            color:"#FFF", fontFeatureSettings:"'case' on",
            fontFamily:'"Pretendard", sans-serif',
            fontSize:`${78 * (431/1024)}px`, fontWeight:100,
            lineHeight:`${84 * (431/1024)}px`,
            whiteSpace:"pre-line", wordBreak:"break-word",
          }}
        >
          {formatStoreName(storeName)}
        </p>
      </div>

      {/* 본문 */}
      <div className="absolute" style={{ top:`${(235/1080)*100}%`, left:`${(215/1080)*100}%`, width:`${(650/1080)*100}%` }}>
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color:"#B3CEE9",
            fontFamily:"Pretendard",
            fontSize:`${36 * (650/1080)}px`,
            fontWeight:500, lineHeight:`${60 * (431/1024)}px`,
            whiteSpace:"pre-line", overflowWrap:"break-word",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 주소 */}
      <div
        className="absolute w-full text-center pt-2"
        style={{
          top:`${(906/1024)*100}%`,
          left:"50%", transform:"translateX(-50%)",
        }}
      >
        <p
          ref={roadRef}
          className="text-white text-center overflow-hidden"
          style={{
            color:"#FFF", fontFeatureSettings:"'case' on",
            fontFamily:"DoHyeon",
            fontSize:`${(36/1080)*100}vw`,
            fontWeight:400, whiteSpace:"pre-line",
          }}
        >
          {roadName}
        </p>
      </div>

      <canvas ref={canvasRef} style={{ display:"none" }} />
    </div>
  );
};

export default Template6;
