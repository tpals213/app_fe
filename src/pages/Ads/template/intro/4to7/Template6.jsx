// src/components/.../Template6.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;

const IMG_W = 730;   // 메인 이미지 프레임(정사각)
const IMG_H = 730;
const IMG_TOP = 367; // 메인 이미지 y
const KEY = "template_intro_4to7_6";

const BG_URL   = "/assets/template_back/intro/4to7/ver6/paper.png";
const SITE_URL = "/assets/template_back/intro/4to7/ver6/site_icon.png";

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

const Template6 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const rootRef   = useRef(null);

  const [finalImage, setFinalImage] = useState(null);

  // 화면 텍스트 refs (오른쪽 본문, 가운데 큰 상호, 좌상단 작은 상호, 하단 주소)
  const bodyRef   = useRef(null);
  const storeBigRef  = useRef(null);
  const storeSmallRef = useRef(null);
  const roadRef   = useRef(null);

  const { editBotText, handleBot } = useTextExtraction(text);

  // ===== 미리보기: 논리 좌표로만 그림 → 저장과 동일한 결과 =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [bgImg, mainImg, siteImg] = await Promise.all([
        loadImage(BG_URL),
        loadImage(imageUrl),
        loadImage(SITE_URL),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경
      ctx.clearRect(0,0,W,H);
      if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

      // 보라 박스(메인 이미지 뒤)
      const imgX = (W - IMG_W) / 2;
      const imgY = IMG_TOP;
      ctx.fillStyle = "#6A57FF";
      ctx.fillRect(imgX, imgY, IMG_W, IMG_H);

      // 메인 이미지 cover 크롭
      drawCoverToRect(ctx, mainImg, imgX, imgY, IMG_W, IMG_H);

      // 하단 흰 박스
      const rectW = 730, rectH = 243;
      const rectX = (W - rectW) / 2;
      const rectY = imgY + IMG_H;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(rectX, rectY, rectW, rectH);

      // 빨간 라인 2개
      ctx.beginPath(); ctx.moveTo(657, 1660); ctx.lineTo(657 + 189, 1660);
      ctx.lineWidth = 4; ctx.strokeStyle = "#C4052A"; ctx.stroke();

      ctx.beginPath(); ctx.moveTo(119, 243); ctx.lineTo(119 + 189, 243);
      ctx.lineWidth = 4; ctx.strokeStyle = "#C4052A"; ctx.stroke();

      // 사이트 아이콘
      if (siteImg) ctx.drawImage(siteImg, (W-44)/2, 1126, 44, 44);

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

    const [bgImg, mainImg, siteImg] = await Promise.all([
      loadImage(BG_URL),
      loadImage(imageUrl),
      loadImage(SITE_URL),
    ]);

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // dpr만 적용(좌표는 W/H)

    // 배경
    if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

    // 보라 박스 + 메인 이미지(논리 좌표 동일)
    const imgX = (W - IMG_W) / 2;
    const imgY = IMG_TOP;
    ctx.fillStyle = "#6A57FF";
    ctx.fillRect(imgX, imgY, IMG_W, IMG_H);
    drawCoverToRect(ctx, mainImg, imgX, imgY, IMG_W, IMG_H);

    // 하단 흰 박스
    const rectW = 730, rectH = 243;
    const rectX = (W - rectW) / 2;
    const rectY = imgY + IMG_H;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(rectX, rectY, rectW, rectH);

    // 빨간 라인
    ctx.beginPath(); ctx.moveTo(657, 1660); ctx.lineTo(657 + 189, 1660);
    ctx.lineWidth = 4; ctx.strokeStyle = "#C4052A"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(119, 243); ctx.lineTo(119 + 189, 243);
    ctx.lineWidth = 4; ctx.strokeStyle = "#C4052A"; ctx.stroke();

    // 사이트 아이콘
    if (siteImg) ctx.drawImage(siteImg, (W-44)/2, 1126, 44, 44);

    // 텍스트 (화면 좌표 → 논리 좌표 스케일)
    const sx = W / viewW;
    const sy = H / viewH;
    ctx.save();
    ctx.scale(sx, sy);
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, storeBigRef.current, r);
    drawTextFromDOM(ctx, storeSmallRef.current, r);
    drawTextFromDOM(ctx, roadRef.current, r);
    ctx.restore();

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
    <div id="template_intro_4to7_6" ref={rootRef} className="relative" style={{ width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}>
      {/* 미리보기 결과 */}
      {finalImage ? (
        <img src={finalImage} alt="Template 6" className="w-full h-full object-cover select-none pointer-events-none" draggable={false} />
      ) : <p>이미지 로딩 중...</p>}

      {/* 텍스트 오버레이 (DOM) */}
      {/* 오른쪽 본문 */}
      <div className="absolute"
           style={{ top:`${(1460/1792)*100}%`, right:`${(140/1024)*100}%` }}>
        <p ref={bodyRef}
           contentEditable
           suppressContentEditableWarning
           onBlur={handleBot}
           className={`editable-text blinking-cursor text-right break-keep relative ${isCaptured ? "no-blinking" : ""}`}
           style={{
             color:"#000",
             fontFamily:"Pretendard",
             fontSize:`${31*(431/1024)}px`,
             fontWeight:400,
             lineHeight:`${50*(431/1024)}px`,
             maxWidth:"64vw",
             whiteSpace:"pre-line",
           }}
           data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 가운데 큰 상호 (빨강) */}
      <div className="absolute"
           style={{ top:`${(1177/1792)*100}%`, left:"50%", transform:"translateX(-50%)" }}>
        <p ref={storeBigRef}
           className="text-left break-keep font-extrabold"
           style={{
             color:"#C4052A",
             fontFamily:"Pretendard",
             fontSize:`${35*(431/1024)}px`,
             lineHeight:`${60*(431/1024)}px`,
             fontWeight:800,
           }}>
          {storeName}
        </p>
      </div>

      {/* 좌상단 작은 상호(검정) */}
      <div className="absolute"
           style={{ top:`${(183/1792)*100}%`, left:`${(125/1024)*100}%` }}>
        <p ref={storeSmallRef}
           className="text-left break-keep"
           style={{
             color:"#000",
             fontFamily:"Pretendard",
             fontSize:`${27*(431/1024)}px`,
             fontWeight:400,
             lineHeight:`${40*(431/1024)}px`,
             letterSpacing:`${3*(431/1024)}px`,
           }}>
          {storeName}
        </p>
      </div>

      {/* 하단 주소 */}
      <div className="absolute w-full"
           style={{ top:`${(1262/1792)*100}%`, left:"50%", transform:"translateX(-50%)" }}>
        <p ref={roadRef}
           className="text-center break-keep"
           style={{
             color:"rgba(0,0,0,0.80)",
             fontFamily:"Pretendard",
             fontSize:`${27*(431/1024)}px`,
             fontWeight:200,
             lineHeight:`${50*(431/1024)}px`,
           }}>
          {roadName}
        </p>
      </div>

      <canvas ref={canvasRef} style={{ display:"none" }} />
    </div>
  );
};

export default Template6;
