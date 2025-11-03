// src/components/.../Template3.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

// ====== 공통 상수 ======
const W = 1024;
const H = 1024;
const KEY = "template_intro_1to1_3";

// ====== utils ======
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

// ====== Component ======
const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const storeRef = useRef(null);   // 상호
  const bodyRef = useRef(null);    // 본문(editBotText)
  const roadRef = useRef(null);    // 하단 주소
  // (Template3는 별도 top 라인 없음)

  const { editBotText, handleBot } = useTextExtraction(text);

  // 미리보기: 배경 + cover 스냅샷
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

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // exporter: 화면 좌표계 → 저장해상도, 그라데이션/텍스트 복제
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

    // 2) 상단 그라데이션 (Template3: 636/1024 높이, 상단 진하게 → 투명)
    {
      const gh = (636 / 1024) * viewH;
      const g = ctx.createLinearGradient(0, 0, 0, gh);
      g.addColorStop(0.0, "rgba(0,0,0,0.80)");
      g.addColorStop(1.0, "rgba(41,41,41,0.00)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, gh);
    }

    // 3) (필요 시) 배경 박스가 있다면 drawDomRect(ctx, el, r) 호출 — 현재 없음

    // 4) 텍스트 복제
    drawTextFromDOM(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, roadRef.current, r);

    // 5) 출력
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
      id="template_intro_1to1_3"
      ref={rootRef}
      className="relative"
      style={{
        background: "#2C1E5E",
        aspectRatio: `${W} / ${H}`,
        width: "100%",
        overflow: "hidden",
      }}
    >
      {/* 미리보기 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 3"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* 화면용 상단 그라데이션 (시각 일치) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: `${(636 / 1024) * 100}%`,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.80) 0%, rgba(41,41,41,0.00) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 텍스트 레이어 — 좌측 정렬 블록 */}
      <div
        className="absolute text-white text-left"
        style={{
          top: `${(7.7 / 100) * 100}%`,         // 7.7%
          left: `${(7.4 / 100) * 100}%`,        // 7.4%
          width: `${(70 / 100) * 100}%`,        // 70%
        }}
      >
        <p
          ref={storeRef}
          className="text-white text-left break-keep pb-3"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "SeoulNamsanB",
            fontSize: `${50 * (431 / 1024)}px`,
            fontWeight: 400,
            lineHeight: "normal",
            whiteSpace: "pre-line",
            textAlign: "left",
          }}
        >
          {formatStoreName(storeName)}
        </p>

        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${50 * (431 / 1024)}px`,
            fontWeight: 700,
            lineHeight: "normal",
            whiteSpace: "pre-line",
            textAlign: "left",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 하단 주소 (가운데 정렬, 기존 Template3 좌표 유지) */}
      <div
        className="absolute text-white text-center"
        style={{
          top: `${(915 / 1024) * 100}%`,
          left: `${(125 / 1024) * 100}%`,
          width: `${(829 / 1024) * 100}%`,
        }}
      >
        <p
          ref={roadRef}
          className="text-white text-center overflow-hidden"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "DoHyeon",
            fontSize: `${34.5 * (431 / 1024)}px`,
            fontWeight: 400,
            lineHeight: `${42 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
            textAlign: "center",
          }}
        >
          {roadName}
        </p>
      </div>

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template3;
