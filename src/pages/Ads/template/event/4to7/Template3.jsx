// src/components/.../Template3.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const MAIN_W = 1024;
const MAIN_H = 1080;
const MAIN_TOP = 402;
const MAIN_LEFT = (W - MAIN_W) / 2;



const COLOR = "#7F624C";
const KEY = "template_event_4to7_3";
const BG_URL = process.env.PUBLIC_URL + "/assets/template_back/event/4to7/ver3/gray_image.png";
// const ICON_URL = process.env.PUBLIC_URL + "/assets/image/icon/site.png";

// ---------- helpers ----------
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    try { if (/^https?:\/\//i.test(src)) img.crossOrigin = "anonymous"; } catch { }
    img.src = src;
  });
}
function drawCoverIntoRegion(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const s = Math.max(dw / img.width, dh / img.height);
  const sw = Math.round(dw / s);
  const sh = Math.round(dh / s);
  const sx = Math.max(0, Math.floor((img.width - sw) / 2));
  const sy = Math.max(0, Math.floor((img.height - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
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
async function waitForLayout(el, timeoutMs = 1000) {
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
const formatStoreName = (name = "") => {
  const chunk = 9, out = [];
  for (let i = 0; i < name.length; i += chunk) out.push(name.slice(i, i + chunk));
  return out.join("\n");
};

const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // ✅ DOM 텍스트/아이콘 위치 읽기용 refs (Template2와 동일 패턴)
  const topRef = useRef(null);  // 소제목
  const storeRef = useRef(null); // 매장명
  const bodyRef = useRef(null);  // 본문(editBotText)
  const roadRef = useRef(null);  // 주소 텍스트
  const iconRef = useRef(null);  // 주소 아이콘

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // ===== 미리보기 합성 (배경 + 메인만) =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [bg, main] = await Promise.all([loadImage(BG_URL), loadImage(imageUrl)]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경색
      const bgColor = getComputedStyle(rootRef.current)?.backgroundColor || "#E7E1DC";
      ctx.fillStyle = bgColor; ctx.fillRect(0, 0, W, H);

      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      if (main) drawCoverIntoRegion(ctx, main, MAIN_LEFT, MAIN_TOP, MAIN_W, MAIN_H);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ===== 저장/공유: 배경+그라데이션+메인+DOM텍스트/아이콘 전부 캔버스 합성 =====
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch { }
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

    // 1) 배경색
    const bgColor = getComputedStyle(rootRef.current)?.backgroundColor || "#E7E1DC";
    ctx.fillStyle = bgColor; ctx.fillRect(0, 0, viewW, viewH);

    // 2) 배경 PNG + 메인 cover
    const [bg, main] = await Promise.all([loadImage(BG_URL), loadImage(imageUrl)]);
    if (bg) ctx.drawImage(bg, 0, 0, viewW, viewH);
    drawCoverIntoRegion(
      ctx,
      main,
      MAIN_LEFT * (viewW / W),
      MAIN_TOP * (viewH / H),
      MAIN_W * (viewW / W),
      MAIN_H * (viewH / H)
    );

    // 3) (선택) 그라데이션 - 저장물에도 반영
    {
      const h1 = viewH * 0.18;
      const g1 = ctx.createLinearGradient(0, 0, 0, h1);
      g1.addColorStop(0, "rgba(0,0,0,0.20)");
      g1.addColorStop(1, "rgba(0,0,0,0.00)");
      ctx.fillStyle = g1; ctx.fillRect(0, 0, viewW, h1);
    }
    {
      const h2 = viewH * 0.18;
      const y2 = viewH - h2;
      const g2 = ctx.createLinearGradient(0, viewH, 0, y2);
      g2.addColorStop(0, "rgba(0,0,0,0.20)");
      g2.addColorStop(1, "rgba(0,0,0,0.00)");
      ctx.fillStyle = g2; ctx.fillRect(0, y2, viewW, h2);
    }

    // 4) DOM 텍스트 합성 (=> 네가 배치한 그대로 캔버스에 복제)
    const containerRect = r || { left: 0, top: 0, width: viewW, height: viewH };
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // 5) 아이콘도 DOM 위치대로 합성
    if (iconRef.current) {
      const ir = iconRef.current.getBoundingClientRect();
      // const dx = ir.left - containerRect.left;
      // const dy = ir.top - containerRect.top;
      // ctx.drawImage(iconImg, dx, dy, ir.width, ir.height);
      const src = iconRef.current.currentSrc || iconRef.current.src;
      const icon = await loadImage(src);
      if (icon) {
        const dx = ir.left - containerRect.left;
        const dy = ir.top  - containerRect.top;
        ctx.drawImage(icon, dx, dy, ir.width, ir.height);
        ctx.restore();
      }
    }

    // 6) 출력
    let dataUrl;
    try { dataUrl = cvs.toDataURL("image/jpeg", 0.92); }
    catch { dataUrl = cvs.toDataURL("image/png"); }

    if (as === "dataUrl") return dataUrl;
    const base64 = (dataUrl.split(",")[1] || "");
    const mime = dataUrl.startsWith("data:image/png") ? "image/png" : "image/jpeg";
    const ab = Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer;
    return { dataUrl, blob: new Blob([ab], { type: mime }), filename: `${KEY}.jpg` };
  }, [imageUrl]);


  // RN/외부 호출 노출 (onSave가 함수 호출을 기대하므로 함수로 등록)
  useEffect(() => {
      const key = "template_event_4to7_3";
      if (!window.__templateExports) window.__templateExports = {};
      window.__templateExports[key] = exportAsImage;
      return () => { delete window.__templateExports[key]; };
    }, [exportAsImage]);

  return (
    <div id="template_event_4to7_3" ref={rootRef} className="relative" style={{ width: "100%", aspectRatio: `${W}/${H}`, background: "#E7E1DC", overflow: "hidden" }}>
      {/* ✅ 최종 이미지(배경+메인) */}
      {finalImage ? (
        <div className="photo-layer">
          <img src={finalImage} alt="Template 3" className="w-full h-full object-cover select-none pointer-events-none" draggable={false} />
        </div>
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* ✅ 텍스트 오버레이 (기존 위치 계산식을 그대로 유지) */}
      <div className="absolute w-full"
        style={{ bottom: `${(638 / 1792) * 207.5}%`, left: "50%", transform: "translateX(-50%)" }}>
        <p
          ref={topRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor pb-8 text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: COLOR,
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${40 * (365 / 1024)}px`,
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
            color: COLOR,
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${110 * (365 / 1024)}px`,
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

      <div className="absolute w-[80%]"
        style={{ top: `${(638 / 1792) * 238}%`, left: "50%", transform: "translateX(-50%)" }}>
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: COLOR,
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${37 * (365 / 1024)}px`,
            fontWeight: 500,
            lineHeight: `${48 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      <div className="absolute w-full flex items-center justify-center gap-x-3"
        style={{ top: `${(638 / 1792) * 83}%`, left: "50%", transform: "translateX(-50%)" }}>
        <img
          ref={iconRef}
          src={require("../../../../../assets/image/icon/site.png")}
          alt="위즈 아이콘"
          style={{ width: "1.1em", height: "1.1em" }}
        />
        <p
          ref={roadRef}
          className="text-center"
          style={{
            color: COLOR,
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${38 * (365 / 1024)}px`,
            fontWeight: 500,
            lineHeight: `${40 * (365 / 1024)}px`,
            margin: 0,
          }}
        >
          {roadName}
        </p>
      </div>

      {/* ✅ Canvas (미리보기 생성용, 숨김) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template3;
