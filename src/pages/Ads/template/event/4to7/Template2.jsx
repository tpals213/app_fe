// src/components/.../Template2.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792; // 4:7
const KEY = "template_event_4to7_2";

// --- utils -------------------------------------------------
function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
const px = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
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
// DOM → Canvas 텍스트 복제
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
// cover 재현
function drawCoverToViewFrame(ctx, img, viewW, viewH) {
  if (!img) return;
  const naturalW = img.width, naturalH = img.height;
  const scale = Math.max(viewW / naturalW, viewH / naturalH);
  const sw = Math.round(viewW / scale);
  const sh = Math.round(viewH / scale);
  const sx = Math.max(0, Math.floor((naturalW - sw) / 2));
  const sy = Math.max(0, Math.floor((naturalH - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}
// ----------------------------------------------------------

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면 DOM 텍스트 refs
  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 오버레이 리소스 경로
  const seasonSrc = "/assets/template_back/event/4to7/ver2/subtract.png";
  const starSrc   = "/assets/template_back/event/4to7/ver2/star.png";
  const groupSrc  = "/assets/template_back/event/4to7/ver2/star2.png";

  // 미리보기 합성(배경색 + 이미지 + 오버레이들)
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

      // 1) 배경색 먼저(배경 제거 모드에서도 지정 색 유지)
      const rootEl = rootRef.current;
      const bg = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
      ctx.fillStyle = bg || "#000";
      ctx.fillRect(0, 0, WANT_W, WANT_H);

      // 2) 배경 이미지 cover
      drawCoverToViewFrame(ctx, bgImg, WANT_W, WANT_H);

      // 3) 오버레이 이미지들(시즌+스타)
      if (seasonImg) ctx.drawImage(seasonImg, 0, 0, 1024, 422);

      if (starImg) {
        ctx.drawImage(starImg, 611, 300, 201, 201);
        ctx.drawImage(starImg, 37,  570, 176, 176);
        ctx.drawImage(starImg, 76,  154, 124, 124);
        ctx.drawImage(starImg, 831, 128, 127, 127);
      }
      if (groupImg) ctx.drawImage(groupImg, 449.44, 56.16, 222.8, 216.93);

      // 4) 미리보기 데이터
      const data = canvas.toDataURL("image/png");
      setFinalImage(data);
    })();
    return () => { canceled = true; };
    // imageUrl만 의존 (텍스트는 DOM에 그려짐)
  }, [imageUrl]);

  // 실제 공유/저장용 전체 합성: 배경색 + 이미지 + 오버레이 + 그라데이션 + 텍스트
  const exportAsImage = useCallback(async (opts) => {
    const as = (opts && typeof opts === "object" && "as" in opts) ? opts.as : "dataUrl";
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const containerRect = rootRef.current.getBoundingClientRect();
    const viewW = containerRect.width;
    const viewH = containerRect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);
    const scale = WANT_W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경색
    const rootEl = rootRef.current;
    const bg = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
    ctx.fillStyle = bg || "#000";
    ctx.fillRect(0, 0, viewW, viewH);

    // 2) 이미지 + 오버레이
    const [bgImg, seasonImg, starImg, groupImg] = await Promise.all([
      loadImage(imageUrl),
      loadImage(seasonSrc),
      loadImage(starSrc),
      loadImage(groupSrc),
    ]);
    drawCoverToViewFrame(ctx, bgImg, viewW, viewH);
    if (seasonImg) ctx.drawImage(seasonImg, 0, 0, 1024, 422);
    if (starImg) {
      ctx.drawImage(starImg, 611, 300, 201, 201);
      ctx.drawImage(starImg, 37,  570, 176, 176);
      ctx.drawImage(starImg, 76,  154, 124, 124);
      ctx.drawImage(starImg, 831, 128, 127, 127);
    }
    if (groupImg) ctx.drawImage(groupImg, 449.44, 56.16, 222.8, 216.93);

    // 3) 상단/하단 그라데이션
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
      const h2 = viewH * 0.2248;   // 22.48%
      const g = ctx.createLinearGradient(0, topY + h2, 0, topY);
      g.addColorStop(0, "rgba(0, 0, 0, 0.66)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, topY, viewW, h2);
    }

    // 4) 텍스트 합성(DOM 기준)
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // 5) 결과 반환 (기본: dataURL 문자열)
    let dataUrl;
    try {
      dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    } catch (err) {
      console.error("[Template2] toDataURL failed (CORS/taint?):", err);
      return null;
    }
    if (as === "dataUrl") return dataUrl;

    // 번들 반환 옵션
    const byteString = atob(dataUrl.split(",")[1]);
    const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0] || "image/jpeg";
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    const blob = new Blob([ab], { type: mimeString });
    const filename = `${KEY}.jpg`;
    return { dataUrl, blob, filename };
  }, [imageUrl]); // DOM에서 스타일/텍스트 읽으므로 imageUrl만 의존

  // 최신 함수를 참조하는 전역 래퍼(타이밍/이벤트 인자 문제 방지)
  const latestFnRef = useRef(exportAsImage);
  latestFnRef.current = exportAsImage;
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = (...args) => latestFnRef.current?.(...args);
    return () => { delete window.__templateExports[KEY]; };
  }, []);

  return (
    <div
      id={KEY}
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`, // 화면에서도 4:7 유지
        background: "#6A57FF",                // ← 배경 제거 시 이 색이 합성에 사용됨
        overflow: "hidden",
      }}
    >
      {/* 미리보기: 배경색 + 이미지 + 오버레이 */}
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

      {/* 상단 그라데이션(화면) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background:
            "linear-gradient(180deg, rgba(3, 17, 39, 0.66) 0%, rgba(6, 25, 63, 0.66) 51.5%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 하단 그라데이션(화면) */}
      <div
        className="absolute top-[77.51%] left-0 w-full"
        style={{
          height: "22.48%",
          background: "linear-gradient(0deg, rgba(0, 0, 0, 0.66) 0%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 텍스트 오버레이(화면) */}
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

      {/* 숨김 캔버스(미리보기 제작용) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template2;
