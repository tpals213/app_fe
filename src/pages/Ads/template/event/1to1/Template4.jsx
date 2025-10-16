// src/components/.../Template4.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1024;
const KEY = "template_event_1to1_4";

// ---- utils ------------------------------------------------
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

// object-fit: cover → 정사각형 맞추기
function drawCoverSquare(ctx, img, size) {
  if (!img) return;
  const ow = img.width, oh = img.height;
  const or = ow / oh;
  const tr = 1;

  let rw, rh;
  if (or > tr) { rh = size; rw = Math.round(ow * (size / oh)); }
  else { rw = size; rh = Math.round(oh * (size / ow)); }

  const off = document.createElement("canvas");
  off.width = rw; off.height = rh;
  const octx = off.getContext("2d");
  octx.drawImage(img, 0, 0, rw, rh);

  const cx = Math.max(0, Math.round((rw - size) / 2));
  const cy = Math.max(0, Math.round((rh - size) / 2));
  ctx.drawImage(off, cx, cy, size, size, 0, 0, size, size);
}

// DOM → Canvas 텍스트 복제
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
// ----------------------------------------------------------

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면 텍스트 refs(→ export에서 DOM 스타일/좌표 그대로 복제)
  const topRef = useRef(null);
  const botRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 미리보기: 사진 cover + 상/하단 PNG + 라인 PNG
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }

      const [img, topImg, btImg, lnImg] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/event/1to1/ver2/back_top.png"),
        loadImage("/assets/template_back/event/1to1/ver4/back_bottom.png"),
        loadImage("/assets/template_back/event/1to1/ver4/line.png"),
      ]);
      if (canceled) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = W; canvas.height = H;

      // 바탕색
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, H);

      // 메인 이미지 cover
      drawCoverSquare(ctx, img, W);

      // 오버레이
      if (topImg) ctx.drawImage(topImg, 0, 0, 1024, 173);
      if (btImg)  ctx.drawImage(btImg, 0, 534, 1024, 490);
      if (lnImg)  ctx.drawImage(lnImg, 57, 766, 80, 5);

      try { setFinalImage(canvas.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 내보내기: 미리보기 or 재합성 + DOM 텍스트 복제
  const exportAsImage = useCallback(async () => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    const r = await waitForLayout(rootRef.current);
    const viewW = r?.width || W;
    const viewH = r?.height || H;

    const dpr = Math.min(2, Math.max(1, Math.floor(window.devicePixelRatio || 1)));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = W * dpr; cvs.height = H * dpr;
    const scale = W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    ctx.imageSmoothingEnabled = true;

    // 1) 베이스: 미리보기 스냅샷 있으면 사용, 없으면 폴백 재합성
    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      ctx.fillStyle = "#2C1E5E"; ctx.fillRect(0, 0, viewW, viewH);
      const [img, topImg, btImg, lnImg] = await Promise.all([
        loadImage(imageUrl),
        loadImage("/assets/template_back/event/1to1/ver2/back_top.png"),
        loadImage("/assets/template_back/event/1to1/ver4/back_bottom.png"),
        loadImage("/assets/template_back/event/1to1/ver4/line.png"),
      ]);
      drawCoverSquare(ctx, img, viewW);
      if (topImg) ctx.drawImage(topImg, 0, 0, viewW, (173/1024)*viewW);
      if (btImg)  ctx.drawImage(btImg, 0, (534/1024)*viewW, viewW, (490/1024)*viewW);
      if (lnImg)  ctx.drawImage(lnImg, (57/1024)*viewW, (766/1024)*viewW, (80/1024)*viewW, (5/1024)*viewW);
    }

    // 2) DOM 텍스트 복제
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, topRef.current,  containerRect);
    drawTextFromDOM(ctx, botRef.current,  containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // 3) 결과 dataURL (JPEG 권장)
    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [finalImage, imageUrl]);

  // onSave에서 호출할 익스포터 등록 (key 통일!)
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_event_1to1_4"
      ref={rootRef}
      className="relative"
      style={{ background: "#2C1E5E", aspectRatio: `${W} / ${H}`, width: "100%", overflow: "hidden" }}
    >
      {/* ✅ 최종 이미지 출력 */}
      {finalImage ? (
        <div className="photo-layer">
          <img src={finalImage} alt="Template 4" className="w-full h-full object-cover select-none pointer-events-none" draggable={false} />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* ✅ 텍스트 오버레이 (DOM → export 복제) */}
      <div className="absolute w-[80%]" style={{ bottom: `${(365 / 1024) * 80}%`, left: `${(365 / 1024) * 13}%` }}>
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text pb-4 blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${78 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 900,
            lineHeight: `${80 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>
      </div>

      <div className="absolute w-[70%]" style={{ top: `${(365 / 1024) * 225}%`, left: `${(365 / 1024) * 13}%` }}>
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
            fontSize: `${32 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 600,
            lineHeight: `${36 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* ✅ 스토어/주소 (DOM → export 복제) */}
      <div className="absolute w-full" style={{ top: `${(365 / 1024) * 12}%`, right: `${(365 / 1024) * 13.5}%` }}>
        <p
          ref={storeRef}
          className="text-white text-right break-keep"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${40 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 800,
            lineHeight: `${48 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            paddingBottom: "0.5vw",
          }}
        >
          {storeName}
        </p>
        <p
          ref={roadRef}
          className="text-white text-right break-keep"
          style={{
            color: "rgba(255, 255, 255, 0.80)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${20 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${30 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {roadName}
        </p>
      </div>

      {/* hidden canvas */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template4;
