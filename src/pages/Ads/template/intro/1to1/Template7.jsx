// src/components/.../Template7.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1024;
const KEY = "template_intro_1to1_7";
const OVERLAY_SRC = "/assets/template_back/intro/1to1/ver7/bg.png";
const OVERLAY_OPACITY = 0.32; // 오버레이 밝기(0~1) — 필요시 조절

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
  const firstLineShim = Number(el?.getAttribute?.("data-firstline-shim")) || 0;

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
    drawLineWithLetterSpacing(ctx, line, baseX, y + firstLineShim, textAlign, letterSpacing);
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
      if (performance.now() - t0 > timeoutMs) return resolve(r || { left: 0, top: 0, width: W, height: H });
      requestAnimationFrame(loop);
    };
    loop();
  });
}

// ---------- Component ----------
const Template7 = ({
  imageUrl,
  text,
  storeName,
  roadName,
  isCaptured,
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const storeRef = useRef(null);  // 상호
  const bodyRef = useRef(null);   // 본문(editBotText)
  const roadRef = useRef(null);   // 하단 주소

  const { editBotText, handleBot } = useTextExtraction(text);

  // 미리보기: 배경 + cover + 오버레이 스냅샷
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const img = await loadImage(imageUrl);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, H);
      drawCoverSquare(ctx, img, W);

      const overlay = await loadImage(OVERLAY_SRC);
      if (overlay) {
        ctx.save();
        ctx.globalAlpha = OVERLAY_OPACITY;
        ctx.drawImage(overlay, 0, 0, W, H);
        ctx.restore();
      }

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // exporter: 화면 좌표계 → 저장해상도, 오버레이/텍스트 복제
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

    // 1) 베이스
    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      ctx.fillStyle = "#2C1E5E"; ctx.fillRect(0, 0, viewW, viewH);
      const img = await loadImage(imageUrl);
      drawCoverSquare(ctx, img, viewW);
    }

    // 2) 배경 오버레이 (불투명도 통일)
    const overlay = await loadImage(OVERLAY_SRC);
    if (overlay) {
      ctx.save();
      ctx.globalAlpha = OVERLAY_OPACITY;
      ctx.drawImage(overlay, 0, 0, viewW, viewH);
      ctx.restore();
    }

    // 3) 텍스트 복제
    drawTextFromDOM(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, roadRef.current, r);

    // 4) 출력
    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [finalImage, imageUrl]);

  // onSave에서 찾도록 export 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  const formatStoreName = (name = "") => {
    const chunkSize = 11;
    let result = "";
    for (let i = 0; i < name.length; i += chunkSize) {
      result += name.slice(i, i + chunkSize) + "\n";
    }
    return result.trim();
  };

  return (
    <div
      id="template_intro_1to1_7"
      ref={rootRef}
      className="relative"
      style={{ background: "#2C1E5E", aspectRatio: `${W} / ${H}`, width: "100%", overflow: "hidden" }}
    >
      {/* 미리보기 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 7"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* 화면용 오버레이 (미리보기/저장과 동일 투명도 유지) */}
      <div
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
        style={{
          backgroundImage: `url("${OVERLAY_SRC}")`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: OVERLAY_OPACITY,
        }}
      />

      {/* 상호 (하단 영역, 중앙정렬) */}
      <div
        className="absolute"
        style={{
          top: `${(834 / 1024) * 100}%`,
          left: `${(130 / 1024) * 100}%`,
          width: `${(764 / 1024) * 100}%`,
        }}
      >
        <p
          ref={storeRef}
          className="text-white text-center overflow-hidden text-ellipsis"
          style={{
            color: "#FFFFFF",
            fontFeatureSettings: "'case' on",
            fontFamily: '"Pretendard", sans-serif',
            fontSize: `${40 * (431 / 1024)}px`,
            fontWeight: 100,
            lineHeight: `${84 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
            wordBreak: "break-word",
            textAlign: "center",
          }}
        >
          {formatStoreName(storeName)}
        </p>
      </div>

      {/* 본문 (중앙 상단 영역) */}
      <div
        className="absolute"
        style={{
          top: `${(319 / 1024) * 100}%`,
          left: `${(143 / 1024) * 100}%`,   // 1024 기준 통일
          width: `${(776 / 1024) * 100}%`,
        }}
      >
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#fff",
            fontFamily: "Pretendard",
            fontSize: `${26 * (650 / 1080)}px`, // 기존 비율 유지
            fontWeight: 500,
            lineHeight: `${50 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
            overflowWrap: "break-word",
            textAlign: "center",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 하단 주소 */}
      <div
        className="absolute bottom-5"
        style={{
          left: `${(143 / 1024) * 100}%`,
          width: `${(776 / 1024) * 100}%`,
        }}
      >
        <p
          ref={roadRef}
          className="absolute bottom-4 w-full text-center pt-2"
          style={{
            color: "#fff",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${26 * (431 / 1024)}px`,
            fontWeight: 100,
            whiteSpace: "pre-line",
            textAlign: "center",
            bottom: `${(80 / 1080) * 100}%`, // 원 코드 유지
          }}
        >
          {roadName}
        </p>
      </div>

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template7;
