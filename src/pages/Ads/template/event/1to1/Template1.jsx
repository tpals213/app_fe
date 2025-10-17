// src/components/.../Template1.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1024;
const KEY = "template_event_1to1_1";

// 이미지 로더
function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    try { img.crossOrigin = "anonymous"; } catch {}
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// object-fit: cover 로 정사각형 맞추기
function drawCoverSquare(ctx, img, size) {
  if (!img) return;
  const originalWidth  = img.width;
  const originalHeight = img.height;
  const originalRatio  = originalWidth / originalHeight;
  const targetRatio    = 1; // 1024:1024

  let resizedWidth, resizedHeight;
  if (originalRatio > targetRatio) {
    resizedHeight = size;
    resizedWidth  = Math.round(originalWidth * (size / originalHeight));
  } else {
    resizedWidth  = size;
    resizedHeight = Math.round(originalHeight * (size / originalWidth));
  }

  // 오프스크린 리사이즈
  const off = document.createElement("canvas");
  off.width = resizedWidth; off.height = resizedHeight;
  const offCtx = off.getContext("2d");
  offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

  const cropX = Math.max(0, Math.round((resizedWidth - size) / 2));
  const cropY = Math.max(0, Math.round((resizedHeight - size) / 2));
  ctx.drawImage(off, cropX, cropY, size, size, 0, 0, size, size);
}

// DOM → Canvas 텍스트 복제 유틸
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

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면용 텍스트 refs (DOM 편집 → export 복제)
  const topRef = useRef(null);
  const botRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  // 편집 훅
  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 미리보기: 배경 + 메인 + 오버레이 PNG
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }

      const [img, hotImg, topImg, btImg] = await Promise.all([
        loadImage(imageUrl),
        loadImage(process.env.PUBLIC_URL + "/assets/template_back/event/1to1/ver1/hot_icon.png"),
        loadImage(process.env.PUBLIC_URL + "/assets/template_back/event/1to1/ver1/back_top.png"),
        loadImage(process.env.PUBLIC_URL + "/assets/template_back/event/1to1/ver1/back_bottom.png"),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 바탕색
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, W, H);

      // 사진 cover
      drawCoverSquare(ctx, img, W);

      // 오버레이 (비율 기반)
      const hotX = W * (699 / 1024);
      const hotY = H * (636 / 1024);
      const hotW = W * (234 / 1024);
      const hotH = H * (234 / 1024);

      const topH = H * (423 / 1024);
      const btY = H * (804 / 1024);
      const btH = H * (220 / 1024);

      if (hotImg) ctx.drawImage(hotImg, hotX, hotY, hotW, hotH);
      if (topImg) ctx.drawImage(topImg, 0, 0, W, topH);
      if (btImg)  ctx.drawImage(btImg, 0, btY, W, btH);

      try {
        setFinalImage(cvs.toDataURL("image/png"));
      } catch {
        setFinalImage(null);
      }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 내보내기: 화면 좌표/스타일 그대로 텍스트 합성
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    // 레이아웃 기준(퍼센트 배치 보존)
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

    // 1) 베이스: 미리보기 스냅샷(오버레이 포함)
    if (finalImage) {
      const base = await loadImage(finalImage);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      // 폴백: 원본으로 재합성
      const [img, hotImg, topImg, btImg] = await Promise.all([
        loadImage(imageUrl),
        loadImage(process.env.PUBLIC_URL + "/assets/template_back/event/1to1/ver1/hot_icon.png"),
        loadImage(process.env.PUBLIC_URL + "/assets/template_back/event/1to1/ver1/back_top.png"),
        loadImage(process.env.PUBLIC_URL + "/assets/template_back/event/1to1/ver1/back_bottom.png"),
      ]);
      // 배경색
      ctx.fillStyle = "#2C1E5E";
      ctx.fillRect(0, 0, viewW, viewH);
      // cover (view 기준)
      drawCoverSquare(ctx, img, viewW);
      // 오버레이 (view 기준 환산)
      const hotX = viewW * (699 / 1024);
      const hotY = viewH * (636 / 1024);
      const hotW = viewW * (234 / 1024);
      const hotH = viewH * (234 / 1024);
      const topH = viewH * (423 / 1024);
      const btY  = viewH * (804 / 1024);
      const btH  = viewH * (220 / 1024);
      if (hotImg) ctx.drawImage(hotImg, hotX, hotY, hotW, hotH);
      if (topImg) ctx.drawImage(topImg, 0, 0, viewW, topH);
      if (btImg)  ctx.drawImage(btImg, 0, btY, viewW, btH);
    }

    // 2) DOM 텍스트 복제(편집 반영)
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, topRef.current,   containerRect);
    drawTextFromDOM(ctx, botRef.current,   containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current,  containerRect);

    // 3) 내보내기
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

  // RN/WebView 브리지
  useEffect(() => {
      const key = "template_event_1to1_1";
      if (!window.__templateExports) window.__templateExports = {};
      window.__templateExports[key] = exportAsImage;
      return () => { delete window.__templateExports[key]; };
    }, [exportAsImage]);

  return (
    <div
      id="template_event_1to1_1"
      ref={rootRef}
      className="relative"
      style={{ background: "#2C1E5E", aspectRatio: `${W} / ${H}`, width: "100%", overflow: "hidden" }}
    >
      {/* ✅ 최종 이미지 출력 */}
      {finalImage ? (
        <div className="photo-layer">
          <img
            src={finalImage}
            alt="Template 1"
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
          />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* ✅ 텍스트 오버레이 (기존 좌표/스타일 유지) */}
      <div className="absolute w-[77.73%] top-[13.3%] left-1/2 transform -translate-x-1/2">
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${55 * (365 / 1080)}px`,
            fontStyle: "normal",
            fontWeight: 600,
            lineHeight: `${60 * (365 / 1080)}px`,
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
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFFB00",
            fontFeatureSettings: "'case' on",
            fontFamily: "Jalnan2TTF",
            fontSize: `${76 * (365 / 1080)}px`,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: `${85 * (365 / 1080)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 하단 스토어/주소 (기존 퍼센트 계산 유지) */}
      <div
        className="absolute w-full"
        style={{ top: `${(870 / 1024) * 100}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        <p
          ref={storeRef}
          className="text-white text-center break-keep"
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${48 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 600,
            lineHeight: `${50 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            paddingBottom: "0.5vw",
          }}
        >
          {storeName}
        </p>
        <p
          ref={roadRef}
          className="text-white text-center break-keep"
          style={{
            color: "rgba(255, 255, 255, 0.80)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${36 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 300,
            lineHeight: `${50 * (365 / 1024)}px`,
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

export default Template1;
