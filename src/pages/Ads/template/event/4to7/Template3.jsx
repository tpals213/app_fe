// src/components/.../Template3.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792; // 4:7 화면/저장 공통 기준
const TARGET_W = 1024; // 메인 이미지 영역 가로
const TARGET_H = 1080; // 메인 이미지 영역 세로
const IMG_TOP = 402;   // 메인 이미지 Y 시작
const IMG_LEFT = (WANT_W - TARGET_W) / 2;
const KEY = "template_event_4to7_3"; // export 식별자

// --- utils (Template1 동일 철학) ----------------------------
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
// DOM → Canvas 텍스트 복제 (Template1 로직 준용)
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
// 메인 이미지를 지정 영역(IMG_LEFT, IMG_TOP, TARGET_W x TARGET_H)에 object-cover로 채움
function drawCoverIntoRegion(ctx, img, dstX, dstY, dstW, dstH) {
  if (!img) return;
  const iw = img.width, ih = img.height;
  const scale = Math.max(dstW / iw, dstH / ih);
  const sw = Math.round(dstW / scale);
  const sh = Math.round(dstH / scale);
  const sx = Math.max(0, Math.floor((iw - sw) / 2));
  const sy = Math.max(0, Math.floor((ih - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, dstX, dstY, dstW, dstH);
}
// ------------------------------------------------------------

const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 텍스트 refs (DOM→Canvas 복제용)
  const topRef = useRef(null);
  const storeRef = useRef(null);
  const botRef = useRef(null);
  const roadRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 미리보기: 배경(전면) + 메인(정확 영역) 합성 → dataURL
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }

      const [bgImg, mainImg] = await Promise.all([
        loadImage("/assets/template_back/event/4to7/ver3/gray_image.png"),
        loadImage(imageUrl),
      ]);
      if (canceled) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = WANT_W;
      canvas.height = WANT_H;

      // 0) 지정 배경색(루트의 background)을 먼저 채움 → 배경제거 PNG에도 색 살아있게
      const rootEl = rootRef.current;
      const bgColor = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
      ctx.fillStyle = bgColor || "#000";
      ctx.fillRect(0, 0, WANT_W, WANT_H);

      // 1) 템플릿 배경 이미지를 전체에 깔기 (끝까지 가득)
      if (bgImg) ctx.drawImage(bgImg, 0, 0, WANT_W, WANT_H);

      // 2) 메인 이미지를 지정 영역에 object-cover로 배치
      if (mainImg) drawCoverIntoRegion(ctx, mainImg, IMG_LEFT, IMG_TOP, TARGET_W, TARGET_H);

      const data = canvas.toDataURL("image/png");
      setFinalImage(data);
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 공유/저장용: 화면을 그대로 평면화 (Template1과 동일 방식)
  const exportAsImage = useCallback(async (opts) => {
    const as = (opts && typeof opts === "object" && "as" in opts) ? opts.as : "dataUrl";
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const rect = rootRef.current.getBoundingClientRect();
    const viewW = rect.width, viewH = rect.height;

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);
    // 템플릿 픽셀좌표로 작업
    ctx.scale(dpr, dpr);

    // 0) 배경색 (배경제거 대비)
    const rootEl = rootRef.current;
    const bgColor = rootEl ? getComputedStyle(rootEl).backgroundColor : "#000";
    ctx.fillStyle = bgColor || "#000";
    ctx.fillRect(0, 0, WANT_W, WANT_H);

    // 1) 템플릿 배경
    const bgImg = await loadImage("/assets/template_back/event/4to7/ver3/gray_image.png");
    if (bgImg) ctx.drawImage(bgImg, 0, 0, WANT_W, WANT_H);

    // 2) 메인 이미지 (정확 영역)
    const mainImg = await loadImage(imageUrl);
    if (mainImg) drawCoverIntoRegion(ctx, mainImg, IMG_LEFT, IMG_TOP, TARGET_W, TARGET_H);

    // 3) 텍스트 DOM 스타일/좌표로 복제
    const containerRect = rootRef.current.getBoundingClientRect();
    drawTextFromDOM(ctx, topRef.current, containerRect);   // 소제목
    drawTextFromDOM(ctx, storeRef.current, containerRect); // 매장명
    drawTextFromDOM(ctx, botRef.current, containerRect);   // 본문
    drawTextFromDOM(ctx, roadRef.current, containerRect);  // 주소

    // 4) 결과
    let dataUrl;
    try {
      dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    } catch (err) {
      console.error("[Template3] toDataURL failed:", err);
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

  // 최신 함수 핸들러 노출 (Template1과 동일 패턴)
  const latestFnRef = useRef(exportAsImage);
  latestFnRef.current = exportAsImage;
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = (...args) => latestFnRef.current?.(...args);
    return () => { delete window.__templateExports[KEY]; };
  }, []);

  // 텍스트: “네가 준 크기/라인하이트/자간” 그대로 유지 (그 수식 그대로 둠)
  const formatStoreName = (name = "") => {
    const chunkSize = 9;
    let result = "";
    for (let i = 0; i < name.length; i += chunkSize) result += name.slice(i, i + chunkSize) + "\n";
    return result.trim();
  };

  return (
    <div
      id={KEY}
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`, // 화면에서도 4:7 고정
        background: "#E7E1DC",               // ← 배경제거 시 이 색이 먼저 깔립니다
        overflow: "hidden",
      }}
    >
      {/* 미리보기: 배경 + 메인 합성 이미지 */}
      {finalImage ? (
        <div className="absolute inset-0">
          <img
            src={finalImage}
            alt="Template 3"
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-black/60">이미지 로딩 중...</div>
      )}

      {/* ✅ 텍스트 오버레이 — “네가 준 스타일” 그대로 */}
      <div className="absolute w-full" style={{ bottom: `${(638 / 1792) * 207.5}%`, left: "50%", transform: "translateX(-50%)" }}>
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor pb-8 text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${40 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: `${55 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            letterSpacing: "0.11em",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>
        <p
          ref={storeRef}
          className="text-center break-keep"
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${110 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 800,
            lineHeight: `${120 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            letterSpacing: "0.10em",
            paddingTop: "0.2em",
          }}
        >
          {formatStoreName(storeName)}
        </p>
      </div>

      <div className="absolute w-[80%]" style={{ top: `${(638 / 1792) * 238}%`, left: "50%", transform: "translateX(-50%)" }}>
        <p
          ref={botRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${37 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${48 * (365 / 1024)}px`,
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      <div
        className="absolute w-full flex items-center justify-center gap-x-3"
        style={{ top: `${(638 / 1792) * 83}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        {/* 아이콘은 화면 미리보기용. (필요 시 export에도 추가 가능) */}
        <img
          src={require("../../../../../assets/image/icon/site.png")}
          alt="위즈 아이콘"
          style={{ width: "1.1em", height: "1.1em" }}
        />
        <p
          ref={roadRef}
          className="text-center"
          style={{
            color: "#7F624C",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${38 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${40 * (365 / 1024)}px`,
            margin: 0,
          }}
        >
          {roadName}
        </p>
      </div>

      {/* 숨김 캔버스(미리보기 제작용) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template3;
