// src/components/.../Template5.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const IMG_H = 1190; // 상단 이미지 영역 고정
const KEY = "template_intro_4to7_5";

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
// cover 중앙 크롭 (dw×dh 프레임)
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const ir = img.width / img.height;
  const tr = dw / dh;
  let rw, rh;
  if (ir > tr) { rh = dh; rw = img.width * (dh / img.height); }
  else        { rw = dw; rh = img.height * (dw / img.width); }
  const off = document.createElement("canvas");
  off.width = Math.round(rw); off.height = Math.round(rh);
  off.getContext("2d").drawImage(img, 0, 0, rw, rh);
  const cx = Math.max(0, Math.round((rw - dw) / 2));
  const cy = Math.max(0, Math.round((rh - dh) / 2));
  ctx.drawImage(off, cx, cy, dw, dh, dx, dy, dw, dh);
}

const px = (v) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0);
function measureWithLetterSpacing(ctx, text, ls) {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  const val = Number.isFinite(ls) ? ls : 0;
  return base + Math.max(0, text.length - 1) * val;
}
function drawLineWithLetterSpacing(ctx, line, x, y, align, ls) {
  const val = Number.isFinite(ls) ? ls : 0;
  let startX = x;
  if (align === "center" || align === "right") {
    const w = measureWithLetterSpacing(ctx, line, val);
    startX = align === "center" ? x - w / 2 : x - w;
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    ctx.fillText(ch, startX, y);
    startX += ctx.measureText(ch).width + val;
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

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const storeRef = useRef(null);
  const bodyRef  = useRef(null);
  const roadRef  = useRef(null);

  const { editBotText, handleBot } = useTextExtraction(text);

  // ===== 미리보기(논리값과 동일한 크롭) =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const main = await loadImage(imageUrl);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경 흰색
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0,0,W,H);

      // 상단 영역 배경(보라) + 이미지 (모두 W, IMG_H 논리 좌표)
      ctx.fillStyle = "#6A57FF";
      ctx.fillRect(0, 0, W, IMG_H);
      drawCoverToRect(ctx, main, 0, 0, W, IMG_H);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ===== 저장용 합성(전부 W/H 기준으로) =====
  const exportAsImage = useCallback(async () => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
    const r = await waitForLayout(rootRef.current);
    const viewW = r?.width || W;
    const viewH = r?.height || H;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");

    // 캔버스는 논리 해상도 × dpr
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // dpr만 반영

    // 0) 배경 흰색
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // 1) 상단 영역(보라) + 이미지 (완전히 논리 좌표)
    ctx.fillStyle = "#6A57FF";
    ctx.fillRect(0, 0, W, IMG_H);
    const main = await loadImage(imageUrl);
    drawCoverToRect(ctx, main, 0, 0, W, IMG_H);

    // 2) 텍스트/라인: 화면 좌표 → 논리 좌표 스케일 후 그리기
    const sx = W / viewW;
    const sy = H / viewH;

    // 상호/본문/주소 텍스트
    ctx.save();
    ctx.scale(sx, sy);
    drawTextFromDOM(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current,  r);
    drawTextFromDOM(ctx, roadRef.current,  r);
    ctx.restore();

    // 주소 양옆 라인 (DOM 중앙 Y에 맞춤)
    if (roadRef.current) {
      const rr = roadRef.current.getBoundingClientRect();
      const pr = r;
      const cs = getComputedStyle(roadRef.current);
      ctx.save();
      ctx.scale(sx, sy);
      ctx.font = `${cs.fontStyle || "normal"} ${cs.fontWeight || "400"} ${cs.fontSize || "16px"} ${cs.fontFamily || "sans-serif"}`;
      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.lineWidth = 2;

      const text = roadRef.current.textContent || "";
      const textWidth = ctx.measureText(text).width;
      const gap = 40;
      const centerX = (rr.left - pr.left) + rr.width / 2;
      const y = (rr.top - pr.top) + rr.height / 2;

      const leftEndX   = centerX - textWidth / 2 - gap;
      const rightStartX = centerX + textWidth / 2 + gap;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(leftEndX, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rightStartX, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
      ctx.restore();
    }

    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [imageUrl]);

  // 외부 호출 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  // 도우미: 줄바꿈
  const formatStoreName = (name = "") => {
    const chunk = 9;
    let out = "";
    for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
    return out.trim();
  };
  const formatRoadName = (name = "") =>
    name.length > 25 ? name.slice(0, 25) + "\n" + name.slice(25) : name;

  return (
    <div
      id="template_intro_4to7_5"
      ref={rootRef}
      className="relative"
      style={{ background:"#FFFFFF", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
    >
      {/* 미리보기 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 5"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : <p>이미지 로딩 중...</p>}

      {/* 하단 텍스트 영역 */}
      <div
        className="absolute"
        style={{ top:`${(1260/1792)*100}%`, left:`${(85/1024)*100}%` }}
      >
        <p
          ref={storeRef}
          className="text-left"
          style={{
            color:"#000",
            fontFamily:"Pretendard",
            fontSize:`${72 * (431 / 1024)}px`,
            fontWeight:300,
            whiteSpace:"pre-line",
          }}
        >
          {formatStoreName(storeName)}
        </p>

        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-left ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color:"#000",
            fontFamily:"Pretendard",
            fontSize:`${40 * (431 / 1024)}px`,
            fontWeight:200,
            lineHeight:`${40 * (431 / 1024)}px`,
            maxWidth:"75vw",
            whiteSpace:"pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 주소 + 좌우 라인 */}
      <div
        className="absolute w-[90%] left-1/2 -translate-x-1/2 flex items-center gap-4"
        style={{ top:`${(1615/1792)*100}%` }}
      >
        <div className="h-[2px] bg-black/80 flex-1" />
        <p
          ref={roadRef}
          className="text-center"
          style={{
            color:"rgba(0,0,0,0.8)",
            fontFamily:"Pretendard",
            fontSize:`${30 * (431 / 1024)}px`,
            fontWeight:300,
            lineHeight:`${50 * (431 / 1024)}px`,
            whiteSpace:"pre-wrap",
            wordBreak:"break-word",
          }}
        >
          {formatRoadName(roadName)}
        </p>
        <div className="h-[2px] bg-black/80 flex-1" />
      </div>

      <canvas ref={canvasRef} style={{ display:"none" }} />
    </div>
  );
};

export default Template5;
