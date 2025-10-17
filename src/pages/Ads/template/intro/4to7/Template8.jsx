// src/components/.../Template3.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const KEY = "template_intro_4to7_8";

const BG_URL = "/assets/template_back/event/4to7/ver3/gray_image.png";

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
// cover 중앙 크롭 (dw×dh 프레임)
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const ir = img.width / img.height;
  const tr = dw / dh;
  let rw, rh;
  if (ir > tr) { rh = dh; rw = img.width * (dh / img.height); }
  else        { rw = dw; rh = img.height * (dw / img.width); }
  const off = document.createElement("canvas");
  off.width = Math.round(rw); off.height = Math.round(rh);
  off.getContext("2d").drawImage(img, 0, 0, rw, rh);
  const cx = Math.max(0, Math.round((rw - dw) / 2));
  const cy = Math.max(0, Math.round((rh - dh) / 2));
  ctx.drawImage(off, cx, cy, dw, dh, dx, dy, dw, dh);
}

const px = (v) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0);
function measureWithLetterSpacing(ctx, text, ls) {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  const val = Number.isFinite(ls) ? ls : 0;
  return base + Math.max(0, text.length - 1) * val;
}
function drawLineWithLetterSpacing(ctx, line, x, y, align, ls) {
  const val = Number.isFinite(ls) ? ls : 0;
  let startX = x;
  if (align === "center" || align === "right") {
    const w = measureWithLetterSpacing(ctx, line, val);
    startX = align === "center" ? x - w / 2 : x - w;
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    ctx.fillText(ch, startX, y);
    startX += ctx.measureText(ch).width + val;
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
  const fs = px(fontSize);
  const cssLH = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);
  const lineHeight = cssLH || Math.max(fs * 1.2, fs);
  const padT = px(cs.paddingTop), padL = px(cs.paddingLeft), padR = px(cs.paddingRight);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  ctx.textBaseline = "alphabetic";

  const r = el.getBoundingClientRect();
  const cx = containerRect.left, cy = containerRect.top;
  const xBox = r.left - cx + padL;
  const yBox = r.top  - cy + padT;
  const boxW = Math.max(0, r.width - padL - padR);

  const xLeft = xBox;
  const xCenter = xBox + boxW / 2;
  const xRight = xBox + boxW;

  const m = ctx.measureText("Mg");
  const ascent = m.actualBoundingBoxAscent || fs * 0.8;
  let y = yBox + ascent;

  const lines = String(text).split(/\n/).flatMap(raw => {
    const words = raw.split(" ");
    let cur = "", out = [];
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + " " + words[i] : words[i];
      const w = measureWithLetterSpacing(ctx, test, letterSpacing);
      if (w <= boxW) cur = test; else { if (cur) out.push(cur); cur = words[i]; }
    }
    out.push(cur);
    return out;
  });

  let baseX;
  if (textAlign === "left") baseX = xLeft;
  else if (textAlign === "right") baseX = xRight;
  else baseX = xCenter;

  for (const line of lines) {
    drawLineWithLetterSpacing(ctx, line, baseX, y, textAlign, letterSpacing);
    y += lineHeight;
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

// --------------------------------

const Template8 = ({ imageUrl, text, storeName, roadName, isCaptured, tag }) => {
  const canvasRef = useRef(null);
  const rootRef   = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // 레이아웃 상수 (논리 좌표)
  const wantWidth  = 1024;
  const wantHeight = 1080;
  const imgTop     = 402 / 1920 * 1792;
  const imgLeft    = (W - wantWidth) / 2;

  // DOM refs (텍스트 & 아이콘)
  const tagRef   = useRef(null);
  const storeRef = useRef(null);
  const bodyRef  = useRef(null);
  const roadRef  = useRef(null);
  const siteIconRef = useRef(null);

  const { editBotText, handleBot } = useTextExtraction(text);

  // ===== 미리보기(배경 + 메인 이미지) : 논리 좌표로만 합성 =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [bgImg, mainImg] = await Promise.all([
        loadImage(BG_URL),
        loadImage(imageUrl),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경
      if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

      // 메인 이미지 cover
      drawCoverToRect(ctx, mainImg, imgLeft, imgTop, wantWidth, wantHeight);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl, imgLeft, imgTop, wantWidth, wantHeight]);

  // ===== 저장용 합성 (DOM 텍스트/아이콘까지) =====
  const exportAsImage = useCallback(async () => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
    const r = await waitForLayout(rootRef.current);
    const viewW = r?.width || W;
    const viewH = r?.height || H;

    const [bgImg, mainImg] = await Promise.all([
      loadImage(BG_URL),
      loadImage(imageUrl),
    ]);

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // dpr만 적용

    // 0) 배경
    if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

    // 1) 메인 이미지
    drawCoverToRect(ctx, mainImg, imgLeft, imgTop, wantWidth, wantHeight);

    // 2) DOM 텍스트 복제 (화면 좌표 → 논리 좌표로 스케일)
    const sx = W / viewW;
    const sy = H / viewH;

    ctx.save();
    ctx.scale(sx, sy);
    drawTextFromDOM(ctx, tagRef.current,   r);
    drawTextFromDOM(ctx, storeRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current,  r);
    drawTextFromDOM(ctx, roadRef.current,  r);
    ctx.restore();

    // 3) 아이콘을 DOM 실제 크기/위치로 그림
    if (siteIconRef.current) {
      const rr = siteIconRef.current.getBoundingClientRect();
      const pr = r;
      // src 우선순위: DOM의 실제 src → 없으면 data-src 등
      const src = siteIconRef.current.currentSrc || siteIconRef.current.src;
      const icon = await loadImage(src);
      if (icon) {
        const x = rr.left - pr.left;
        const y = rr.top  - pr.top;
        const w = rr.width;
        const h = rr.height;
        ctx.save();
        ctx.scale(sx, sy);
        ctx.drawImage(icon, x, y, w, h);
        ctx.restore();
      }
    }

    try { return cvs.toDataURL("image/jpeg", 0.92); }
    catch { return cvs.toDataURL("image/png"); }
  }, [imageUrl, imgLeft, imgTop, wantWidth, wantHeight]);

  // 외부 호출 등록
  useEffect(() => {
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = exportAsImage;
    return () => { delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  const formatStoreName = (name = "") => {
    const chunkSize = 9;
    let result = "";
    for (let i = 0; i < name.length; i += chunkSize) result += name.slice(i, i + chunkSize) + "\n";
    return result.trim();
  };

  return (
    <div id="template_intro_4to7_8" ref={rootRef} className="relative" style={{ width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}>
      {/* 미리보기 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 3"
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : <p>이미지 로딩 중...</p>}

      {/* 상단 태그 + 상호 */}
      <div
        className="absolute w-full"
        style={{ top: `${(638/1792)*39}%`, left:"50%", transform:"translateX(-50%)" }}
      >
        <p
          ref={tagRef}
          contentEditable
          suppressContentEditableWarning
          className={`editable-text blinking-cursor pb-8 text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#7F624C",
            fontFamily: "Pretendard",
            fontSize: `${40 * (365 / 1024)}px`,
            fontWeight: 700,
            lineHeight: `${55 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
            letterSpacing: "0.11em",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {tag}
        </p>
        <p
          ref={storeRef}
          className="text-center break-keep"
          style={{
            color: "#7F624C",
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

      {/* 본문 */}
      <div
        className="absolute w-[80%]"
        style={{ top: `${(638/1792)*238}%`, left:"50%", transform:"translateX(-50%)" }}
      >
        <p
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#7F624C",
            fontFamily: "Pretendard",
            fontSize: `${37 * (365 / 1024)}px`,
            fontWeight: 500,
            lineHeight: `${48 * (365 / 1024)}px`,
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 하단 주소 + 아이콘 */}
      <div
        className="absolute w-full flex items-center justify-center gap-x-3"
        style={{ top: `${(638/1792)*83}%`, left:"50%", transform:"translateX(-50%)" }}
      >
        <img
          ref={siteIconRef}
          src={require("../../../../../assets/image/icon/site.png")}
          alt="위치 아이콘"
          style={{ width:"1.1em", height:"1.1em" }}
          draggable={false}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        />
        <p
          ref={roadRef}
          className="text-center"
          style={{
            color: "#7F624C",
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

      {/* 숨김 캔버스 */}
      <canvas ref={canvasRef} style={{ display:"none" }} />
    </div>
  );
};

export default Template8;
