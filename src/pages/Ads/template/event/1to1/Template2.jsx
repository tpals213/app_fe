// src/components/.../Template2.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1024;
const KEY = "template_event_1to1_2";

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
  const color = cs.color || "rgba(0,0,0,1)";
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

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef  = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면용 텍스트 refs (DOM 편집 → export 복제)
  const storeRef = useRef(null);
  const topRef   = useRef(null);
  const botRef   = useRef(null);
  const roadRef  = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  const formatStoreName = (name = "") => {
    const chunk = 9; let out = "";
    for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
    return out.trim();
  };

  // 미리보기: 배경 + 사진 cover
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const img = await loadImage(imageUrl);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 바탕색
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, H);

      // 사진 cover
      drawCoverSquare(ctx, img, W);

      try {
        setFinalImage(cvs.toDataURL("image/png"));
      } catch {
        setFinalImage(null);
      }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 내보내기: 미리보기 + 그라데이션 + DOM 텍스트 복제
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    // 레이아웃 기준 확보(퍼센트 좌표 보존)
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
    ctx.imageSmoothingEnabled = true;

    // 1) 베이스
    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      // 폴백
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, viewW, viewH);
      const img = await loadImage(imageUrl);
      drawCoverSquare(ctx, img, viewW);
    }

    // 2) 화면과 동일한 상단 그라데이션
    {
      const gradH = (636 / 1024) * viewH;
      const g = ctx.createLinearGradient(0, 0, 0, gradH);
      g.addColorStop(0, "rgba(0, 0, 0, 0.80)");
      g.addColorStop(1, "rgba(41, 41, 41, 0.00)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, gradH);
    }

    // 3) DOM 텍스트 복제
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, topRef.current,   containerRect);
    drawTextFromDOM(ctx, botRef.current,   containerRect);
    drawTextFromDOM(ctx, roadRef.current,  containerRect);

    // 4) export
    let dataUrl;
    try { dataUrl = cvs.toDataURL("image/jpeg", 0.92); }
    catch { dataUrl = cvs.toDataURL("image/png"); }

    if (as === "dataUrl") return dataUrl;
    const base64 = (dataUrl.split(",")[1] || "");
    const filename = `${KEY}.jpg`;
    const mime = dataUrl.startsWith("data:image/png") ? "image/png" : "image/jpeg";

    if (as === "rawBase64") return { base64, filename, mime };

    try {
      const b = atob(base64);
      const ab = new ArrayBuffer(b.length);
      const u8 = new Uint8Array(ab);
      for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
      return { dataUrl, blob: new Blob([ab], { type: mime }), filename };
    } catch {
      return { dataUrl, filename, mime };
    }
  }, [finalImage, imageUrl]);

  // RN/WebView 브리지(필요 시 사용)
  useEffect(() => {
      const key = "template_event_1to1_2";
      if (!window.__templateExports) window.__templateExports = {};
      window.__templateExports[key] = exportAsImage;
      return () => { delete window.__templateExports[key]; };
    }, [exportAsImage]);

  return (
    <div
      id="template_event_1to1_2"
      ref={rootRef}
      className="relative"
      style={{ background: "#2C1E5E", aspectRatio: `${W} / ${H}`, width: "100%", overflow: "hidden" }}
    >
      {/* ✅ 최종 이미지 출력 */}
      {finalImage ? (
        <div className="photo-layer">
          <img
            src={finalImage}
            alt="Template 2"
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
          />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* ✅ 오버레이 (linear-gradient 적용: 화면) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: `${(636 / 1024) * 100}%`,
          background: "linear-gradient(180deg, rgba(0, 0, 0, 0.80) 0%, rgba(41, 41, 41, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ✅ 텍스트 오버레이 (기존 좌표 그대로) */}
      <div
        className="absolute"
        style={{
          top: `${(365 / 1024) * 28.5}%`,
          left: `${(365 / 1024) * 26.5}%`,
          width: "60%",
          maxWidth: "60%",
        }}
      >
        <p
          ref={storeRef}
          className="text-white text-left break-keep"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "BlackHanSans",
            fontSize: `${48 * (365 / 1080)}px`,
            lineHeight: "normal",
            whiteSpace: "pre-line",
            paddingBottom: "2.5vw",
          }}
        >
          {formatStoreName(storeName)}
        </p>

        <div style={{ position: "relative", left: `-${(365 / 1024) * 5}%` }}>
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
              fontSize: `${47 * (365 / 1024)}px`,
              fontStyle: "normal",
              fontWeight: 600,
              lineHeight: `${55 * (365 / 1024)}px`,
              whiteSpace: "pre-line",
            }}
            data-html2canvas-ignore={isCaptured ? "true" : "false"}
          >
            {editTopText}
          </p>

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
              fontSize: `${39.5 * (365 / 1080)}px`,
              fontStyle: "normal",
              fontWeight: 400,
              lineHeight: `${47 * (365 / 1080)}px`,
              whiteSpace: "pre-line",
            }}
            data-html2canvas-ignore={isCaptured ? "true" : "false"}
          >
            {editBotText}
          </p>
        </div>
      </div>

      <div
        className="absolute w-full"
        style={{ top: `${(365 / 1024) * 234.5}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        <p
          ref={roadRef}
          className="text-white text-center break-keep"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${36 * (365 / 1080)}px`,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: `${50 * (365 / 1080)}px`,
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

export default Template2;
