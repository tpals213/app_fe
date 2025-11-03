// src/components/.../Template4.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

// ===== 고정 캔버스 기준 =====
const W = 1080;
const H = 1080;
const KEY = "template_intro_1to1_4";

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

// 사각형 영역에 cover → 중앙 크롭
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
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
// --------------------------------

// 아치 영역(원형 윗부분 + 직사각 하단) 클리핑
function clipArch(ctx, x, y, w, h) {
  const radius = w / 2;
  ctx.beginPath();
  // 상단 반원
  ctx.arc(x + radius, y + radius, radius, Math.PI, 0, false);
  // 하단 직사각
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x,     y + h);
  ctx.closePath();
  ctx.clip();
}

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면 텍스트 refs (기존 Template4 배치 유지)
  const storeRef = useRef(null); // 하단 중앙 상호명(검정)
  const bodyRef  = useRef(null); // 상단 본문(#787878)
  const roadRef  = useRef(null); // 좌측 세로 도로명 주소(검정)

  const { editBotText, handleBot } = useTextExtraction(text);

  // === 기존 Template4 레이아웃 값 유지 ===
  const ARCH_W = (585 / 1080) * W;        // 585
  const ARCH_H = (735.97 / 1080) * H;     // 735.97
  const ARCH_X = (W - ARCH_W) / 2;        // 중앙 정렬
  const ARCH_Y = (203 / 1080) * H;        // 203

  // 원형 “Special Spot” 위치/스타일 (기존 유지)
  const SPOT_R = 89.5;
  const SPOT_CX = W - SPOT_R - 200; // 오른쪽 여백 포함
  const SPOT_CY = SPOT_R + 300;

  // ===== 미리보기 합성 (캔버스→img) =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const main = await loadImage(imageUrl);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경(흰색)
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0,0,W,H);

      if (main) {
        // 아치 영역 클리핑
        ctx.save();
        clipArch(ctx, ARCH_X, ARCH_Y, ARCH_W, ARCH_H);

        // 아치 배경 (원본에서도 보라색으로 깔고 있었음)
        ctx.fillStyle = "#2C1E5E";
        ctx.fillRect(ARCH_X, ARCH_Y, ARCH_W, ARCH_H);

        // 이미지 cover
        drawCoverToRect(ctx, main, ARCH_X, ARCH_Y, ARCH_W, ARCH_H);
        ctx.restore();
      }

      // “Special Spot” 원형 배지 (기존 스타일 유지)
      ctx.beginPath();
      ctx.arc(SPOT_CX, SPOT_CY, SPOT_R, 0, Math.PI * 2);
      ctx.fillStyle = "#8A6336";
      ctx.fill();
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 원 내부 텍스트 (흰색, 두 줄)
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 30px Pretendard, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lines = ["Special", "Spot"];
      const lineHeight = 40;
      lines.forEach((line, i) => {
        ctx.fillText(line, SPOT_CX, SPOT_CY + (i - 0.5) * lineHeight);
      });

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl, ARCH_X, ARCH_Y, ARCH_W, ARCH_H, SPOT_CX, SPOT_CY]);

  // ===== 저장용 합성(export) — DOM 텍스트 복제 + 회전 보정 =====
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

    // 1) 베이스(미리보기 재현)
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, viewW, viewH);

    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      const main = await loadImage(imageUrl);
      // 아치
      ctx.save();
      clipArch(ctx, ARCH_X, ARCH_Y, ARCH_W, ARCH_H);
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(ARCH_X, ARCH_Y, ARCH_W, ARCH_H);
      drawCoverToRect(ctx, main, ARCH_X, ARCH_Y, ARCH_W, ARCH_H);
      ctx.restore();

      // Special Spot
      ctx.beginPath();
      ctx.arc(SPOT_CX, SPOT_CY, SPOT_R, 0, Math.PI * 2);
      ctx.fillStyle = "#8A6336";
      ctx.fill();
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 30px Pretendard, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lines = ["Special", "Spot"];
      const lineHeight = 40;
      lines.forEach((line, i) => {
        ctx.fillText(line, SPOT_CX, SPOT_CY + (i - 0.5) * lineHeight);
      });
    }

    // 2) 텍스트 복제 (DOM 스타일/좌표)
    // 상단 본문(회색) + 하단 상호(검정) + 좌측 세로 주소(검정-회전)
    drawDomRect(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, storeRef.current, r);
    drawDomRect(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current, r);

    // roadName 은 DOM 에선 회전 transform 사용 → 캔버스에선 수동 회전
    const roadCenter = (() => {
      const a = roadRef.current?.getBoundingClientRect();
      if (!a) return null;
      return { x: (a.left - r.left) + a.width/2, y: (a.top - r.top) + a.height/2 };
    })();

    if (roadCenter) {
      const roadText = roadRef.current?.textContent ?? "";
      ctx.save();
      ctx.translate(roadCenter.x, roadCenter.y);
      ctx.rotate((-90 * Math.PI) / 180);
      ctx.fillStyle = "#000000";
      ctx.font = `500 ${22 * (431/1080)}px Pretendard, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(roadText, 0, 0);
      ctx.restore();
    }

    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [finalImage, imageUrl, ARCH_X, ARCH_Y, ARCH_W, ARCH_H, SPOT_CX, SPOT_CY]);

  // 외부(onSave 등)에서 호출 가능하게 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_intro_1to1_4"
      ref={rootRef}
      className="relative"
      style={{ background:"#FFFFFF", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
    >
      {/* ✅ 프리뷰 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 4"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (<p>이미지 로딩 중...</p>)}

      {/* ✅ 하단 상호명 (검정, 중앙) */}
      <div
        className="absolute left-1/2 transform -translate-x-1/2"
        style={{ top: `${(964/1080)*100}%`, width: `${(880/1080)*100}%` }}
      >
        <p
          ref={storeRef}
          className="text-center overflow-hidden text-ellipsis"
          style={{
            color:"#000",
            fontFeatureSettings:"'case' on",
            fontFamily:"'Pretendard', sans-serif",
            fontSize:`${(40/1080)*100}vw`,
            fontWeight:800,
            lineHeight:`${100 * (47/1080)}vw`,
            whiteSpace:"pre-line",
          }}
        >
          {storeName}
        </p>
      </div>

      {/* ✅ 상단 본문 (#787878, 중앙) */}
      <div
        className="absolute w-full flex justify-center"
        style={{ top: `${(43/1080)*100}%` }}
      >
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color:"#787878",
            fontFeatureSettings:"'case' on",
            fontFamily:"Pretendard",
            fontWeight:900,
            fontSize:`${52 * (431/1080)}px`,
            lineHeight:`${68 * (431/1080)}px`,
            whiteSpace:"pre-line",
            backgroundColor:"#FFFFFF",
            display:"inline-block",
            maxWidth:"90%",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* ✅ 좌측 세로 도로명 (검정, -90deg) */}
      <div
        className="absolute"
        style={{
          left: `${(60/1080)*100}%`,
          width: `${(750/1080)*100}%`,
          transform: "rotate(-90deg)",
          transformOrigin: "top left",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p
          ref={roadRef}
          className="text-left overflow-hidden text-ellipsis"
          style={{
            color:"#000",
            fontFeatureSettings:"'case' on",
            fontFamily:"'Pretendard', sans-serif",
            fontSize:`${(22/1080)*100}vw`,
            fontWeight:500,
            lineHeight:`${(36/1080)*100}vw`,
            whiteSpace:"nowrap",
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

export default Template4;
