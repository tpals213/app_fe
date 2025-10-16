// src/components/.../Template2.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;
const KEY = "template_event_4to7_2";

// --- utils -------------------------------------------------
const loadImage = (src) =>
  new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// view 좌표 기준 cover
function drawCoverToView(ctx, img, viewW, viewH) {
  if (!img) return;
  const scale = Math.max(viewW / img.width, viewH / img.height);
  const sw = Math.round(viewW / scale);
  const sh = Math.round(viewH / scale);
  const sx = Math.max(0, Math.floor((img.width - sw) / 2));
  const sy = Math.max(0, Math.floor((img.height - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}

// DOM → Canvas 텍스트 복제 (그대로 사용)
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
    if (align === "center") startX = x - w / 2;
    else if (align === "right") startX = x - w;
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
  const textAlign = (cs.textAlign || "center").toLowerCase();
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

// 레이아웃 준비 대기(rAF 폴링)
async function waitForLayout(el, timeoutMs = 800) {
  const t0 = performance.now();
  return new Promise((resolve) => {
    const loop = () => {
      const r = el?.getBoundingClientRect?.();
      if (r && r.width > 1 && r.height > 1) return resolve(r);
      if (performance.now() - t0 > timeoutMs) return resolve(r || { left:0, top:0, width:WANT_W, height:WANT_H });
      requestAnimationFrame(loop);
    };
    loop();
  });
}
// ----------------------------------------------------------

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  const seasonSrc = "/assets/template_back/event/4to7/ver2/subtract.png";
  const starSrc   = "/assets/template_back/event/4to7/ver2/star.png";
  const groupSrc  = "/assets/template_back/event/4to7/ver2/star2.png";

  // 미리보기(배경색 + 이미지 + 오버레이)
  useEffect(() => {
    let canceled = false;
    (async () => {
      const [bgImg, seasonImg, starImg, groupImg] = await Promise.all([
        loadImage(imageUrl),
        loadImage(seasonSrc),
        loadImage(starSrc),
        loadImage(groupSrc),
      ]);
      if (canceled) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = WANT_W;
      canvas.height = WANT_H;

      // 배경색 먼저
      const rootEl = rootRef.current;
      const bg = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
      ctx.fillStyle = bg || "#000";
      ctx.fillRect(0, 0, WANT_W, WANT_H);

      // cover (WANT와 같은 비율이므로 그대로)
      drawCoverToView(ctx, bgImg, WANT_W, WANT_H);

      // 오버레이 (WANT 좌표 그대로)
      if (seasonImg) ctx.drawImage(seasonImg, 0, 0, 1024, 422);
      if (starImg) {
        ctx.drawImage(starImg, 611, 300, 201, 201);
        ctx.drawImage(starImg, 37,  570, 176, 176);
        ctx.drawImage(starImg, 76,  154, 124, 124);
        ctx.drawImage(starImg, 831, 128, 127, 127);
      }
      if (groupImg) ctx.drawImage(groupImg, 449.44, 56.16, 222.8, 216.93);

      setFinalImage(canvas.toDataURL("image/png"));
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 내보내기(저장/공유): view 좌표로 그리되, 오버레이는 WANT→VIEW 변환
  const exportAsImage = useCallback(async (opts) => {
    const as = (opts && typeof opts === "object" && "as" in opts) ? opts.as : "dataUrl";
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    // 1) 레이아웃 준비 대기
    let r = await waitForLayout(rootRef.current);
    let viewW = r?.width || WANT_W;
    let viewH = r?.height || WANT_H;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // uniform scale: view 좌표계를 그대로 사용
    canvas.width  = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);
    const scale = WANT_W / viewW; // = WANT_H / viewH (정상 비율일 때)
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 2) 배경색
    const rootEl = rootRef.current;
    const bg = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
    ctx.fillStyle = bg || "#000";
    ctx.fillRect(0, 0, viewW, viewH);

    // 3) 이미지(cover, view 기준)
    const [bgImg, seasonImg, starImg, groupImg] = await Promise.all([
      loadImage(imageUrl),
      loadImage(seasonSrc),
      loadImage(starSrc),
      loadImage(groupSrc),
    ]);
    drawCoverToView(ctx, bgImg, viewW, viewH);

    // 4) 오버레이(WANT → VIEW 변환 계수)
    const UX = viewW / WANT_W;
    const UY = viewH / WANT_H;
    if (seasonImg) ctx.drawImage(seasonImg, 0 * UX, 0 * UY, 1024 * UX, 422 * UY);
    if (starImg) {
      ctx.drawImage(starImg, 611 * UX, 300 * UY, 201 * UX, 201 * UY);
      ctx.drawImage(starImg,  37 * UX, 570 * UY, 176 * UX, 176 * UY);
      ctx.drawImage(starImg,  76 * UX, 154 * UY, 124 * UX, 124 * UY);
      ctx.drawImage(starImg, 831 * UX, 128 * UY, 127 * UX, 127 * UY);
    }
    if (groupImg) ctx.drawImage(groupImg, 449.44 * UX, 56.16 * UY, 222.8 * UX, 216.93 * UY);

    // 5) 그라데이션(view 기준)
    {
      const h1 = viewH * 0.4324;
      const g = ctx.createLinearGradient(0, 0, 0, h1);
      g.addColorStop(0, "rgba(3, 17, 39, 0.66)");
      g.addColorStop(0.515, "rgba(6, 25, 63, 0.66)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, h1);
    }
    {
      const topY = viewH * 0.7751; // 77.51%
      const h2   = viewH * 0.2248; // 22.48%
      const g = ctx.createLinearGradient(0, topY + h2, 0, topY);
      g.addColorStop(0, "rgba(0, 0, 0, 0.66)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, topY, viewW, h2);
    }

    // 6) 텍스트(DOM 좌표, uniform scale이라 왜곡 없음)
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // 7) 출력
    let dataUrl;
    try {
      dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    } catch (err) {
      console.error("[Template2] toDataURL failed (CORS/taint?):", err);
      return null;
    }
    if (as === "dataUrl") return dataUrl;

    const byteString = atob(dataUrl.split(",")[1]);
    const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0] || "image/jpeg";
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    const blob = new Blob([ab], { type: mimeString });
    const filename = `${KEY}.jpg`;
    return { dataUrl, blob, filename };
  }, [imageUrl]);

  // 전역 등록(스와이프 타이밍 안전)
  const latestRef = useRef(null);
  latestRef.current = exportAsImage;
  useEffect(() => {
        const key = "template_event_4to7_2";
        if (!window.__templateExports) window.__templateExports = {};
        window.__templateExports[key] = exportAsImage;
        return () => { delete window.__templateExports[key]; };
      }, [exportAsImage]);

  return (
    <div
      id={KEY}
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`, // 오타 방지!
        background: "#6A57FF",                // 배경 제거 시 이 색이 저장/공유에도 반영
        overflow: "hidden",
      }}
    >
      {/* 미리보기 */}
      {finalImage ? (
        <div className="absolute inset-0">
          <img
            src={finalImage}
            alt="Template 2"
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-white/80">
          이미지 로딩 중...
        </div>
      )}

      {/* 상단/하단 그라데이션(화면) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background: "linear-gradient(180deg, rgba(3, 17, 39, 0.66) 0%, rgba(6, 25, 63, 0.66) 51.5%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        className="absolute top-[77.51%] left-0 w-full"
        style={{
          height: "22.48%",
          background: "linear-gradient(0deg, rgba(0, 0, 0, 0.66) 0%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 텍스트(화면) */}
      <div
        className="absolute w-[80.14%] text-white text-center"
        style={{ top: `${(365 / WANT_H) * 48}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "SeoulNamsanB",
            fontSize: `${80 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: `${100 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            paddingBottom: "3vw",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${60 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 550,
            lineHeight: `${64 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      <div
        className="absolute w-full text-white text-center left-1/2 transform -translate-x-1/2"
        style={{
          bottom: `${(638 / WANT_H) * 14}%`,
          color: "#FFF",
          fontFeatureSettings: "'case' on",
          fontFamily: "Pretendard",
          fontSize: `${48 * (365 / 1024)}px`,
          fontStyle: "normal",
          fontWeight: 300,
          lineHeight: `${55 * (365 / 1024)}px`,
        }}
      >
        <p ref={storeRef}>{storeName}</p>
        <p ref={roadRef}>{roadName}</p>
      </div>

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template2;
