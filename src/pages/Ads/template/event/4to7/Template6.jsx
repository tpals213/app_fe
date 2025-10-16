// src/components/.../Template6.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;

const REGION_W = 664.6;
const REGION_H = 1180;
const REGION_TOP = 330;
const REGION_LEFT = (W - REGION_W) / 2;

const KEY = "template_event_4to7_6";

// 이미지 로더
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// object-cover로 특정 영역에 맞춰 그리기
function drawCoverIntoRegion(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const s = Math.max(dw / img.width, dh / img.height);
  const sw = Math.round(dw / s);
  const sh = Math.round(dh / s);
  const sx = Math.max(0, Math.floor((img.width - sw) / 2));
  const sy = Math.max(0, Math.floor((img.height - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

// ===== DOM → Canvas 텍스트 복제 유틸 =====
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

const Template6 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 화면 편집용 텍스트 refs (DOM 위치/스타일을 그대로 export에 복제)
  const topRef   = useRef(null); // editTopText
  const botRef   = useRef(null); // editBotText
  const storeRef = useRef(null);
  const roadRef  = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 미리보기 합성(배경 + 메인이미지)
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }

      const main = await loadImage(imageUrl);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W;
      cvs.height = H;

      // 템플릿 배경색
      ctx.fillStyle = "rgba(24, 63, 46, 1)"; // #183F2E
      ctx.fillRect(0, 0, W, H);

      // 메인 이미지 합성 (가운데 664.6×1180 영역)
      drawCoverIntoRegion(ctx, main, REGION_LEFT, REGION_TOP, REGION_W, REGION_H);

      try {
        setFinalImage(cvs.toDataURL("image/png"));
      } catch {
        setFinalImage(null);
      }
    })();

    return () => { canceled = true; };
  }, [imageUrl]);

  // 내보내기: 배경 + 메인 + DOM 텍스트 전체 캔버스 합성
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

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

    // 배경
    ctx.fillStyle = "rgba(24, 63, 46, 1)";
    ctx.fillRect(0, 0, viewW, viewH);

    // 메인 이미지 합성(뷰 기준 동일 영역 비율로 변환)
    const main = await loadImage(imageUrl);
    drawCoverIntoRegion(
      ctx,
      main,
      REGION_LEFT * (viewW / W),
      REGION_TOP  * (viewH / H),
      REGION_W    * (viewW / W),
      REGION_H    * (viewH / H)
    );

    // DOM 텍스트 복제(지금 화면 좌표/스타일 그대로)
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, topRef.current,   containerRect);
    drawTextFromDOM(ctx, botRef.current,   containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current,  containerRect);

    // 내보내기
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
  }, [imageUrl]);

  // RN/WebView 브리지
  useEffect(() => {
    const api = {
      getDataUrl: () => exportAsImage("dataUrl"),
      getBase64:  () => exportAsImage("rawBase64"),
      async share() {
        try {
          const res = await exportAsImage("rawBase64");
          if (!res) return { ok: false, error: "export failed" };
          const payload = JSON.stringify({
            type: "shareImage",
            filename: res.filename,
            mime: res.mime,
            base64: res.base64,
          });
          if (window?.ReactNativeWebView?.postMessage) {
            window.ReactNativeWebView.postMessage(payload);
            return { ok: true };
          }
          return { ok: false, error: "ReactNativeWebView.postMessage not found" };
        } catch (e) {
          return { ok: false, error: String(e) };
        }
      },
    };
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = api;
    return () => { if (window.__templateExports) delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  return (
    <div
      id="template_event_4to7_6"
      ref={rootRef}
      className="relative"
      style={{
        background: "rgba(24, 63, 46, 1)",
        aspectRatio: `${W} / ${H}`,
        width: "100%",
        overflow: "hidden",
      }}
    >
      {/* ✅ 최종 이미지 출력 */}
      {finalImage ? (
        <div className="photo-layer">
          <img
            src={finalImage}
            alt="Template 6"
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
          />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* ✅ 텍스트 오버레이 (화면용) */}
      <div
        className="absolute w-[80.5%]"
        style={{ top: `${(638 / 1792) * 9}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "rgba(255, 255, 255, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${35 * (365 / 1024)}px`,
            lineHeight: `${40 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 400,
            whiteSpace: "pre-line",
            paddingBottom: "1vw",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editTopText}
        </p>
      </div>

      <div
        className="absolute w-[80.5%]"
        style={{ top: `${(368 / 1792) * 95}%`, left: "50%", transform: "translate(-50%, -50%)" }}
      >
        <p
          ref={botRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${100 * (365 / 1024)}px`,
            lineHeight: `${95 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 900,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      <div
        className="absolute w-full text-white text-center break-keep left-1/2 transform -translate-x-1/2"
        style={{
          bottom: `${(638 / 1792) * 16}%`,
          fontSize: `${45 * (365 / 1024)}px`,
          lineHeight: `${50 * (365 / 1024)}px`,
          color: "rgba(255, 255, 255, 1)",
          fontFeatureSettings: "'case' on",
          fontFamily: "Pretendard",
          fontStyle: "normal",
          fontWeight: 300,
        }}
      >
        <p ref={storeRef}>{storeName}</p>
        <p ref={roadRef}>{roadName}</p>
      </div>

      {/* ✅ Canvas (숨김 처리) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template6;
