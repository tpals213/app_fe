// src/components/.../Template8.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1080;
const H = 1080;
const KEY = "template_intro_1to1_8";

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

// 정사각형 프레임(W×W)로 cover → 중앙 크롭
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const ir = img.width / img.height;
  const tr = dw / dh;
  let rw, rh;
  if (ir > tr) { // 가로가 더 김 → 좌우 자르기
    rh = dh; rw = img.width * (dh / img.height);
  } else {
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

function drawDomRect(ctx, el, containerRect) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const x = r.left - containerRect.left;
  const y = r.top  - containerRect.top;
  const w = r.width, h = r.height;
  const bg = cs.backgroundColor || "rgba(0,0,0,0)";
  const opacity = cs.opacity != null ? Number(cs.opacity) : 1;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);   // 요소 배경 전체 복제
  ctx.restore();
}
// --------------------------------

const Template8 = ({
  imageUrl, text, storeName, roadName, weather, tag, weekday, isCaptured,
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면 텍스트 refs
  const storeRef = useRef(null);
  const bodyRef  = useRef(null);
  const roadRef  = useRef(null);
  const leftFlashRef  = useRef(null);  // 회전 플래시
  const rightFlashRef = useRef(null);

  const { editBotText, handleBot } = useTextExtraction(text);

  // 고정 레이아웃 값 (디자인 기준 1080×1080)
  const IMG_W = 626, IMG_H = 694;
  const IMG_X = (W - IMG_W) / 2;      // 227
  const IMG_Y = (H - IMG_H) / 2;      // 193
  const CORNER_LEN = 300, CORNER_THK = 30, CORNER_OFFSET = 30;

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

      // 배경
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle = "#9BC5C4";
      ctx.fillRect(0,0,W,H);

      // 이미지 영역 배경(보라)
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(IMG_X, IMG_Y, IMG_W, IMG_H);

      // 이미지 cover
      drawCoverToRect(ctx, main, IMG_X, IMG_Y, IMG_W, IMG_H);

      // 모서리 꺾쇠
      ctx.fillStyle = "#FFFFFF";
      // TL (offset만큼 바깥)
      ctx.fillRect(IMG_X - CORNER_OFFSET, IMG_Y - CORNER_OFFSET, CORNER_LEN, CORNER_THK);
      ctx.fillRect(IMG_X - CORNER_OFFSET, IMG_Y - CORNER_OFFSET, CORNER_THK, CORNER_LEN);
      // BR
      ctx.fillRect(IMG_X + IMG_W + CORNER_OFFSET - CORNER_LEN, IMG_Y + IMG_H + CORNER_OFFSET - CORNER_THK, CORNER_LEN, CORNER_THK);
      ctx.fillRect(IMG_X + IMG_W + CORNER_OFFSET - CORNER_THK, IMG_Y + IMG_H + CORNER_OFFSET - CORNER_LEN, CORNER_THK, CORNER_LEN);

      // 상/하 라인
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 110); ctx.lineTo(W, 110); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 984); ctx.lineTo(W, 984); ctx.stroke();

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl, IMG_X, IMG_Y]);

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

    // 1) 배경 + 베이스
    ctx.fillStyle = "#9BC5C4";
    ctx.fillRect(0, 0, viewW, viewH);

    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      const main = await loadImage(imageUrl);
      // 이미지 영역 배경
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(IMG_X, IMG_Y, IMG_W, IMG_H);
      drawCoverToRect(ctx, main, IMG_X, IMG_Y, IMG_W, IMG_H);

      // 모서리/라인
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(IMG_X - CORNER_OFFSET, IMG_Y - CORNER_OFFSET, CORNER_LEN, CORNER_THK);
      ctx.fillRect(IMG_X - CORNER_OFFSET, IMG_Y - CORNER_OFFSET, CORNER_THK, CORNER_LEN);
      ctx.fillRect(IMG_X + IMG_W + CORNER_OFFSET - CORNER_LEN, IMG_Y + IMG_H + CORNER_OFFSET - CORNER_THK, CORNER_LEN, CORNER_THK);
      ctx.fillRect(IMG_X + IMG_W + CORNER_OFFSET - CORNER_THK, IMG_Y + IMG_H + CORNER_OFFSET - CORNER_LEN, CORNER_THK, CORNER_LEN);

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 110); ctx.lineTo(W, 110); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 984); ctx.lineTo(W, 984); ctx.stroke();
    }

    // 2) 텍스트 복제 (DOM 스타일/좌표)
    // drawTextFromDOM(ctx, storeRef.current, r);
    // drawTextFromDOM(ctx, bodyRef.current,  r);
    drawDomRect(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, storeRef.current, r);
    drawDomRect(ctx, bodyRef.current, r);  // #9BC5C4 배경 먼저
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, roadRef.current,  r);

    // 3) 회전 텍스트(FLASH SALE) 수동 렌더 — DOM transform 미반영 보완
    const drawRotated = (text, x, y, deg, fontPx) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${fontPx}px Pretendard, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    const centerOf = (el) => {
      const a = el?.getBoundingClientRect(); if (!a) return null;
      return { x: (a.left - r.left) + a.width/2, y: (a.top - r.top) + a.height/2 };
    };

    // 화면에서 쓴 퍼센트 좌표에 맞춰 변환
    const lf = centerOf(leftFlashRef.current);
    const rf = centerOf(rightFlashRef.current);
    if (lf) drawRotated(leftFlashRef.current?.textContent || "FLASH SALE", lf.x, lf.y, -90, 24 * (431/1080));
    if (rf) drawRotated(rightFlashRef.current?.textContent || "FLASH SALE", rf.x, rf.y,  90, 24 * (431/1080));

    // 4) export
    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [finalImage, imageUrl, IMG_X, IMG_Y]);

  // 외부(onSave 등)에서 호출할 수 있게 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  const formatStoreName = (name = "") => {
    const chunk = 11;
    let out = "";
    for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
    return out.trim();
  };

  return (
    <div
      id="template_intro_1to1_8"
      ref={rootRef}
      className="relative"
      style={{ background:"#9BC5C4", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
    >
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 8"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (<p>이미지 로딩 중...</p>)}

      {/* 왼쪽/오른쪽 세로 텍스트(화면 표시용) */}
      <div
        className="absolute"
        style={{
          top:"50%",
          left:`${(116/1024)*100}%`,
          transform:"rotate(-90deg) translateX(-50%)",
          transformOrigin:"left center",
        }}
      >
        <p ref={leftFlashRef} className="font-bold tracking-wide text-white">FLASH SALE</p>
      </div>
      <div
        className="absolute"
        style={{
          top:"40%",
          left:`${(916/1024)*100}%`,
          transform:"translateY(-50%) rotate(90deg)",
          transformOrigin:"left center",
          whiteSpace:"nowrap",
        }}
      >
        <p ref={rightFlashRef} className="font-bold tracking-wide text-white">FLASH SALE</p>
      </div>

      {/* 하단 상호명(중앙) */}
      <div className="absolute left-1/2 transform -translate-x-1/2" style={{ top:`${(930/1080)*100}%` }}>
        <p
          ref={storeRef}
          className="text-white text-center break-keep px-2"
          style={{
            color:"#FFFFFF",
            fontFeatureSettings:"'case' on",
            fontFamily:'"Pretendard", sans-serif',
            fontSize:`${36 * (431/1024)}px`,
            fontWeight:100,
            lineHeight:`${84 * (431/1024)}px`,
            whiteSpace:"pre-line",
            wordBreak:"break-word",
            background:"#9BC5C4",
          }}
        >
          {formatStoreName(storeName)}
        </p>
      </div>

      {/* 상단 멘트(중앙, 배경색 동일) */}
      <div className="absolute w-full flex justify-center" style={{ top:`${(70/1024)*100}%` }}>
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color:"#fff",
            fontFamily:"Pretendard",
            fontSize:`${18 * (650/1024)}px`,
            fontWeight:700,
            lineHeight:`${50 * (431/1024)}px`,
            whiteSpace:"pre-line",
            overflowWrap:"break-word",
            backgroundColor:"#9BC5C4",
            display:"inline-block",
            maxWidth:"90%",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 주소 */}
      <div className="absolute" style={{ left:`${(143/1080)*100}%`, width:`${(776/1080)*100}%` }}>
        <p
          ref={roadRef}
          className="absolute bottom-1 w-full text-center pt-2"
          style={{
            color:"#fff",
            fontFeatureSettings:"'case' on",
            fontFamily:"Pretendard",
            fontSize:`${24 * (431/1024)}px`,
            fontWeight:100,
            whiteSpace:"pre-line",
          }}
        >
          {roadName}
        </p>
      </div>

      {/* 숨김 캔버스 */}
      <canvas ref={canvasRef} style={{ display:"none" }} />
    </div>
  );
};

export default Template8;
