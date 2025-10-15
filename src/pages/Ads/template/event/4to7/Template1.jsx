// src/pages/Ads/template/event/4to7/Template1.jsx
import React, { useEffect, useRef, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;
const KEY = "template_event_4to7_1";

/* -------------------- utils (Template5 스타일 + 안전 폴백) -------------------- */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error("empty src"));
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// iOS WKWebView CORS/ATS 우회: fetch→blob→dataURL→Image
async function loadImageSafe(src) {
  try {
    return await loadImage(src);
  } catch (e) {
    const res = await fetch(src, { credentials: "omit", cache: "no-store" });
    if (!res.ok) throw e;
    const blob = await res.blob();
    const dataUrl = await new Promise((ok, no) => {
      const fr = new FileReader();
      fr.onload = () => ok(fr.result);
      fr.onerror = no;
      fr.readAsDataURL(blob);
    });
    return await new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = no;
      img.src = dataUrl;
    });
  }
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
  if (!text) return;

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

// object-fit: cover 재현 (viewW×viewH 프레임에 딱 채우기)
function drawCoverToViewFrame(ctx, img, viewW, viewH) {
  const naturalW = img.width, naturalH = img.height;
  const scale = Math.max(viewW / naturalW, viewH / naturalH);
  const sw = Math.round(viewW / scale);
  const sh = Math.round(viewH / scale);
  const sx = Math.max(0, Math.floor((naturalW - sw) / 2));
  const sy = Math.max(0, Math.floor((naturalH - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}
/* ------------------------------------------------------------------ */

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  // 텍스트 refs
  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const storeRef = useRef(null);
  const roadRef = useRef(null);

  // 최신 export 함수를 보관해 '한 번 등록' + 최신 실행 보장
  const latestFnRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 저장/공유용 export 함수 (숨김/언마운트/0×0 방어 + 이미지 로드 안전)
  const exportAsImage = useCallback(async () => {
    if (!imageUrl) throw new Error("imageUrl is empty");
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const r = rootRef.current?.getBoundingClientRect?.();
    // 숨김/언마운트 등으로 0×0이면 캐시 폴백
    if (!r || r.width <= 0 || r.height <= 0) {
      const last = window.__templateLastDataURL?.[KEY];
      if (last) return last;
      // 캐시도 없다면 최소 사이즈로 강제 합성 시도
    }
    const viewW = (r?.width || WANT_W);
    const viewH = (r?.height || WANT_H);

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // 출력 해상도 고정
    canvas.width = Math.round(WANT_W * dpr);
    canvas.height = Math.round(WANT_H * dpr);

    // 화면→저장 스케일 (aspectRatio 유지 전제)
    const scale = WANT_W / viewW;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

    // 1) 배경 이미지 (안전 로더)
    const img = await loadImageSafe(imageUrl);
    drawCoverToViewFrame(ctx, img, viewW, viewH);

    // 2) 상단 그라데이션 (43.24%)
    {
      const h1 = viewH * 0.4324;
      const g = ctx.createLinearGradient(0, 0, 0, h1);
      g.addColorStop(0, "rgba(2, 2, 2, 0.40)");
      g.addColorStop(1, "rgba(8, 32, 85, 0.00)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, h1);
    }
    // 3) 하단 그라데이션 (top: 1450/1792, height: 19.08%)
    {
      const bottomTop = (1450 / WANT_H) * viewH;
      const h2 = viewH * 0.1908;
      const g = ctx.createLinearGradient(0, bottomTop, 0, bottomTop + h2);
      g.addColorStop(0, "rgba(41, 41, 41, 0.00)");
      g.addColorStop(1, "rgba(0, 0, 0, 0.40)");
      ctx.fillStyle = g;
      ctx.fillRect(0, bottomTop, viewW, h2);
    }

    // 4) 텍스트 (DOM 좌표/스타일 그대로)
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    return canvas.toDataURL("image/jpeg", 0.92);
  }, [imageUrl]);

  // 최신 함수 ref 갱신
  useEffect(() => {
    latestFnRef.current = exportAsImage;
  }, [exportAsImage]);

  // 전역 등록 (1회). 호출 시 최신 ref 실행 + 실패 시 캐시 폴백 → 공유/저장 항상 가능
  useEffect(() => {
    window.__templateExports ??= {};
    window.__templateExports[KEY] = async () => {
      try {
        if (latestFnRef.current) return await latestFnRef.current();
      } catch (e) {
        console.warn("[Template1] live export failed, fallback to last:", e);
      }
      const last = window.__templateLastDataURL?.[KEY];
      if (last) return last;
      throw new Error("No export function and no last dataURL");
    };
    // 언마운트해도 등록은 유지 (다른 화면에서 공유 눌러도 동작)
  }, []);

  // 편집 변화 시마다 최신 합성본을 전역에 저장(팝업/공유/Result에서 즉시 사용)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }
        const dataUrl = await exportAsImage();
        if (!alive) return;
        window.__templateLastDataURL ??= {};
        window.__templateLastDataURL[KEY] = dataUrl;
      } catch (e) {
        console.error("[Template1] preview compose failed:", e);
      }
    })();
    // 텍스트/가게명/주소 변경 시 재합성
  }, [exportAsImage, editTopText, editBotText, storeName, roadName]);

  /* -------------------- 화면 렌더 (Template5 형식) -------------------- */
  return (
    <div
      id={KEY}
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${WANT_W} / ${WANT_H}`,
        background: "#6A57FF",
        overflow: "hidden",
      }}
    >
      {/* 편집용 배경 이미지(화면) */}
      <img
        src={imageUrl}
        alt="bg"
        crossOrigin="anonymous"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />

      {/* 상단 그라데이션(화면) */}
      <div
        className="absolute top-0 left-0 w-full"
        style={{
          height: "43.24%",
          background:
            "linear-gradient(180deg, rgba(2, 2, 2, 0.40) 0%, rgba(8, 32, 85, 0.00) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 하단 그라데이션(화면) */}
      <div
        className="absolute left-0 w-full"
        style={{
          top: `${(1450 / WANT_H) * 100}%`,
          height: "19.08%",
          background:
            "linear-gradient(180deg, rgba(41, 41, 41, 0.00) 0%, rgba(0, 0, 0, 0.40) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 제목/본문 */}
      <div
        className="absolute w-[80.5%]"
        style={{ top: `${(160 / WANT_H) * 90}%`, left: `${(70 / WANT_W) * 100}%` }}
      >
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${90 * (431 / 1024)}px`,
            lineHeight: `${95 * (431 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 800,
            whiteSpace: "pre-line",
            paddingBottom: "4.5vw",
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
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${64 * (431 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 550,
            lineHeight: `${70 * (431 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 하단 매장/도로명 */}
      <div
        className="absolute w-full text-white text-center break-keep left-1/2 transform -translate-x-1/2"
        style={{
          bottom: `${(100 / WANT_H) * 100}%`,
          fontSize: `${39 * (431 / 1024)}px`,
          lineHeight: `${43 * (431 / 1024)}px`,
          color: "rgba(255, 255, 255, 1)",
          fontFeatureSettings: "'case' on",
          fontFamily: "Pretendard",
          fontStyle: "normal",
          fontWeight: 500,
        }}
      >
        <p ref={storeRef}>{storeName}</p>
        <p ref={roadRef}>{roadName}</p>
      </div>

      {/* 합성용 숨김 캔버스 */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template1;
