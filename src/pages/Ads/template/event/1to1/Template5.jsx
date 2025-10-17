// src/components/.../Template5.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const W = 1024;
const H = 1024;
const KEY = "template_event_1to1_5";
const OVERLAY_URL = "/assets/template_back/event/1to1/ver5/paper.png";
const OVERLAY_OPACITY = 1.0;
const OVERLAY_BLEND = "multiply";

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
function drawCoverSquare(ctx, img, size) {
  if (!img) return;
  const ow = img.width, oh = img.height;
  const or = ow / oh;
  let rw, rh;
  if (or > 1) { rh = size; rw = Math.round(ow * (size / oh)); }
  else { rw = size; rh = Math.round(oh * (size / ow)); }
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
const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const topTextRef = useRef(null);
  const botTextRef = useRef(null);
  const storeCenterRef = useRef(null);
  const storeTopRightRef = useRef(null);
  const roadTopRightRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 미리보기(배경 + cover + 상자 PNG)
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [img, boxImg] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/event/1to1/ver5/box_and_star.png"),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      ctx.fillStyle = "#2C1E5E"; ctx.fillRect(0, 0, W, H);
      drawCoverSquare(ctx, img, W);

      // 고정 좌표(디자인 기준 1024px)로 합성
      const scale = 1; // 미리보기는 1024 기준
      const boxW = (973 * (1024 / 1080)) * scale; // 원래 코드 유지
      const boxH = (976 * (1024 / 1080)) * scale;
      ctx.drawImage(boxImg, 52 * scale, 52 * scale, boxW, boxH);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 내보내기: 화면 좌표계 → 저장 해상도 스케일, DOM 텍스트 복제
  const exportAsImage = useCallback(async () => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
    const r = await waitForLayout(rootRef.current);
    const viewW = r?.width || W;
    const viewH = r?.height || H;

    const dpr = Math.min(2, Math.max(1, Math.floor(window.devicePixelRatio || 1)));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = W * dpr; cvs.height = H * dpr;
    const scale = W / viewW; // aspect-ratio 1:1
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    ctx.imageSmoothingEnabled = true;

    // 1) 베이스
    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      ctx.fillStyle = "#2C1E5E"; ctx.fillRect(0, 0, viewW, viewH);
      const [img] = await Promise.all([ loadImage(imageUrl) ]);
      drawCoverSquare(ctx, img, viewW);
    }

    // 종이질감 오버레이
    try {
      const overlay = await loadImage(OVERLAY_URL);
      if (overlay) {
        ctx.save();
        ctx.globalAlpha = OVERLAY_OPACITY;
        ctx.globalCompositeOperation = OVERLAY_BLEND; // 'multiply' 추천
        ctx.drawImage(overlay, 0, 0, viewW, viewH);
        ctx.restore();
      }
    } catch {}
    
    // 상자 PNG도 재합성(뷰폭 기준 스케일)
    const boxImg = await loadImage("/assets/template_back/event/1to1/ver5/box_and_star.png");
    const s = viewW / 1024; // 1024 디자인 기준
    const boxW = (973 * (1024 / 1080)) * s;
    const boxH = (976 * (1024 / 1080)) * s;
    ctx.drawImage(boxImg, 52 * s, 52 * s, boxW, boxH);

    // 2) DOM 텍스트 복제
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, storeCenterRef.current, containerRect);
    drawTextFromDOM(ctx, topTextRef.current, containerRect);
    drawTextFromDOM(ctx, botTextRef.current, containerRect);
    drawTextFromDOM(ctx, storeTopRightRef.current, containerRect);
    drawTextFromDOM(ctx, roadTopRightRef.current, containerRect);

    // 3) 출력
    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [finalImage, imageUrl]);

  // onSave에서 호출할 키 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_event_1to1_5"
      ref={rootRef}
      className="relative"
      style={{ width: "100%", aspectRatio: `${W} / ${H}`, background: "#2C1E5E", overflow: "hidden" }}
    >
      {/* 미리보기 */}
      {finalImage ? (
        <div className="photo-layer">
          <img src={finalImage} alt="Template 5" className="w-full h-full object-cover select-none pointer-events-none" draggable={false} />
          <img src={OVERLAY_URL} alt="paper texture" className="absolute inset-0 w-full h-full pointer-events-none select-none" style={{ mixBlendMode: OVERLAY_BLEND, opacity: OVERLAY_OPACITY }} draggable={false}/>
          <img src="/assets/template_back/event/1to1/ver5/box_and_star.png" alt="box_and_star" className="absolute pointer-events-none select-none" style={{ left: `${(52/1024)*100}%`, top: `${(52/1024)*100}%`, width: `${(973/1080)*100}%`, height: `${(976/1080)*100}%` }} draggable={false} />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* 상호명 (하단 오른쪽 영역) */}
      <div
        className="absolute text-left"
        style={{
          bottom: `${(365 / 1024) * 14.5}%`,
          right: `${(365 / 1024) * 13}%`,
          width: `${(329 / 1080) * 100}%`,
        }}
      >
        <p
          ref={storeCenterRef}
          className="font-bold"
          style={{
            color: "#9BC5C4",
            fontFamily: "Inter",
            fontWeight: 600,
            fontSize: `${30 * (365 / 1024)}px`,
            lineHeight: `${30 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            textAlign: "center",
          }}
        >
          {storeName}
        </p>
      </div>

      {/* 멘트 (좌측 본문) */}
      <div
        className="absolute"
        style={{
          top: `${(365 / 1024) * 211}%`,
          left: `${(365 / 1024) * 23}%`,
          textAlign: "left",
          width: "53%",
        }}
      >
        <p
          ref={topTextRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#9BC5C4",
            fontFamily: "Pretendard",
            fontSize: `${30 * (365 / 1080)}px`,
            fontWeight: 700,
            lineHeight: `${35 * (365 / 1080)}px`,
            whiteSpace: "pre-line",
            wordBreak: "keep-all",
            paddingBottom: "1vw",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>
        <p
          ref={botTextRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#9BC5C4",
            fontFamily: "Pretendard",
            fontSize: `${24 * (365 / 1080)}px`,
            fontWeight: 500,
            lineHeight: `${29 * (365 / 1080)}px`,
            whiteSpace: "pre-line",
            wordBreak: "keep-all",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 상단 우측 스토어/주소 */}
      <div
        className="absolute"
        style={{
          top: `${(365 / 1080) * 19}%`,
          left: `${(365 / 1080) * 19}%`,
          width: "70%",
          textAlign: "left",
        }}
      >
        <p
          ref={storeTopRightRef}
          style={{
            color: "#9BC5C4",
            fontFamily: "Pretendard",
            fontSize: `${30 * (365 / 1024)}px`,
            lineHeight: `${30 * (365 / 1024)}px`,
            fontWeight: 600,
            whiteSpace: "pre-line",
            wordBreak: "keep-all",
          }}
        >
          {storeName}
        </p>
      </div>

      <div
        className="absolute"
        style={{
          top: `${(365 / 1080) * 20}%`,
          right: `${(365 / 1080) * 19}%`,
          width: "70%",
          textAlign: "right",
        }}
      >
        <p
          ref={roadTopRightRef}
          style={{
            color: "#9BC5C4",
            fontFamily: "Pretendard",
            fontSize: `${24 * (365 / 1024)}px`,
            lineHeight: `${30 * (365 / 1024)}px`,
            fontWeight: 500,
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

export default Template5;
