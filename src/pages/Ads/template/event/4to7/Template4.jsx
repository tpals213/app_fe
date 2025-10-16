// src/components/.../Template4.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const KEY = "template_event_4to7_4";

// public/assets 기준 정적 경로
const TOP_URL = process.env.PUBLIC_URL + "/assets/template_back/event/4to7/ver4/back_top.png";
const BTM_URL = process.env.PUBLIC_URL + "/assets/template_back/event/4to7/ver4/back_bottom.png";

// ---------- helpers ----------
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    try { img.crossOrigin = "anonymous"; } catch {}
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn("[Template4] image load failed:", src);
      resolve(null);
    };
    img.src = src;
  });
}
function drawObjectCover(ctx, img, dx, dy, dw, dh) {
  if (!img) return;
  const s = Math.max(dw / img.width, dh / img.height);
  const sw = Math.round(dw / s);
  const sh = Math.round(dh / s);
  const sx = Math.max(0, Math.floor((img.width - sw) / 2));
  const sy = Math.max(0, Math.floor((img.height - sh) / 2));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}
function safeToDataURL(cvs) {
  try { return cvs.toDataURL("image/jpeg", 0.92); }
  catch (e1) {
    try { return cvs.toDataURL("image/png"); }
    catch (e2) { return null; }
  }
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

async function waitForLayout(el, timeoutMs = 1000) {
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

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // DOM refs (화면 편집 그대로 유지)
  const headlineRef = useRef(null);
  const bodyRef = useRef(null);
  const storeWrapRef = useRef(null);
  const addrRef = useRef(null);
  const badgeWrapRef = useRef(null);
  const badgeTextRef = useRef(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  const formatTop = (name = "") => {
    const chunkSize = 11;
    const out = [];
    for (let i = 0; i < name.length; i += chunkSize) out.push(name.slice(i, i + chunkSize));
    return out.join("\n");
  };

  // ========== 미리보기 합성(메인 + 템플릿 PNG) ==========
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }

      const [main, top, bottom] = await Promise.all([
        loadImage(imageUrl), loadImage(TOP_URL), loadImage(BTM_URL)
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 배경(보라)
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#6A57FF";
      ctx.fillRect(0, 0, W, H);

      // 메인 + 템플릿 PNG
      drawObjectCover(ctx, main, 0, 0, W, H);
      if (top) ctx.drawImage(top, 0, 0, 1024, 415);
      if (bottom) ctx.drawImage(bottom, 0, 970, 1024, 822);

      const dataUrl = safeToDataURL(cvs);
      setFinalImage(dataUrl || null);
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ========== 내보내기: 화면과 동일 배치로 캔버스 합성 ==========
  const exportAsImage = useCallback(async (as = "rawBase64") => {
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

    // 1) 베이스(미리보기 스냅샷 또는 폴백 재합성)
    if (finalImage) {
      const base = await loadImage(finalImage);
      ctx.clearRect(0, 0, viewW, viewH);
      if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
    } else {
      const [main, top, bottom] = await Promise.all([
        loadImage(imageUrl), loadImage(TOP_URL), loadImage(BTM_URL)
      ]);
      ctx.clearRect(0, 0, viewW, viewH);
      ctx.fillStyle = "#6A57FF"; ctx.fillRect(0, 0, viewW, viewH);
      drawObjectCover(ctx, main, 0, 0, viewW, viewH);
      if (top) ctx.drawImage(top, 0, 0, viewW, (415/1024)*viewW);
      if (bottom) ctx.drawImage(bottom, 0, (970/1792)*viewH, viewW, (822/1792)*viewH);
    }

    // 2) 그라디언트(저장물에도 반영)
    {
      const topGradH = Math.round(viewH * 0.4324);
      const gTop = ctx.createLinearGradient(0, 0, 0, topGradH);
      gTop.addColorStop(0, "rgba(0,0,0,0.8)");
      gTop.addColorStop(1, "rgba(41,41,41,0)");
      ctx.fillStyle = gTop;
      ctx.fillRect(0, 0, viewW, topGradH);
    }
    {
      const btmY = Math.round(viewH * 0.7751);
      const btmH = Math.round(viewH * 0.2248);
      const gBtm = ctx.createLinearGradient(0, btmY + btmH, 0, btmY);
      gBtm.addColorStop(0, "rgba(0,0,0,0.8)");
      gBtm.addColorStop(1, "rgba(41,41,41,0)");
      ctx.fillStyle = gBtm;
      ctx.fillRect(0, btmY, viewW, btmH);
    }

    // 3) 배지(배경박스 + 텍스트) 복제
    if (badgeWrapRef.current) {
      const br = badgeWrapRef.current.getBoundingClientRect();
      const pr = r;
      const x = br.left - pr.left;
      const y = br.top  - pr.top;
      // 배지 배경(단색)
      ctx.fillStyle = "#09C5FE";
      ctx.fillRect(x, y, br.width, br.height);
      // 배지 텍스트
      if (badgeTextRef.current) {
        drawTextFromDOM(ctx, badgeTextRef.current, r);
      }
    }

    // 4) 헤드라인/본문/주소 DOM 텍스트 복제
    drawTextFromDOM(ctx, headlineRef.current, r);
    drawTextFromDOM(ctx, bodyRef.current, r);
    drawTextFromDOM(ctx, addrRef.current, r);

    // 5) 스토어명 줄별 복제 + 상/하단 라인
    if (storeWrapRef.current) {
      const spans = storeWrapRef.current.querySelectorAll("span");
      if (spans.length > 0) {
        // 각각 span 텍스트를 현재 위치/스타일로 캔버스에 그림
        spans.forEach((span) => drawTextFromDOM(ctx, span, r));
        // 첫 줄 상단, 마지막 줄 하단 border 라인 재현
        const firstRect = spans[0].getBoundingClientRect();
        const lastRect  = spans[spans.length - 1].getBoundingClientRect();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1;
        // 화면에서 중앙 정렬로 보이므로 span 너비 기준으로 중앙선에 맞춰 그림
        const lineLeft  = firstRect.left - r.left;
        const lineRight = firstRect.right - r.left;
        const topY = firstRect.top - r.top;
        const botY = lastRect.bottom - r.top;
        ctx.beginPath(); ctx.moveTo(lineLeft,  topY); ctx.lineTo(lineRight, topY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(lineLeft,  botY); ctx.lineTo(lineRight, botY); ctx.stroke();
      }
    }

    // 6) toDataURL
    const dataUrl = safeToDataURL(cvs);
    if (!dataUrl) throw new Error("toDataURL_failed");

    const base64 = (dataUrl.split(",")[1] || "");
    const filename = `${KEY}.jpg`;
    const mime = dataUrl.startsWith("data:image/png") ? "image/png" : "image/jpeg";

    if (as === "dataUrl") return dataUrl;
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
  }, [finalImage, imageUrl, editTopText, editBotText, storeName, roadName]);

  // ===== RN에서 호출할 API =====
  useEffect(() => {
    const api = {
      async save() {
        const res = await exportAsImage("rawBase64");
        if (!res) return { ok: false, error: "export failed" };
        const payload = JSON.stringify({
          type: "DOWNLOAD_IMAGE",
          filename: res.filename,
          mime: res.mime,
          base64: res.base64,
        });
        if (window?.ReactNativeWebView?.postMessage) {
          window.ReactNativeWebView.postMessage(payload);
          return { ok: true };
        }
        return { ok: false, error: "ReactNativeWebView.postMessage not found" };
      },
      async share() {
        const res = await exportAsImage("rawBase64");
        if (!res) return { ok: false, error: "export failed" };
        const payload = JSON.stringify({
          type: "SHARE_IMAGE",
          filename: res.filename,
          mime: res.mime,
          base64: res.base64,
        });
        if (window?.ReactNativeWebView?.postMessage) {
          window.ReactNativeWebView.postMessage(payload);
          return { ok: true };
        }
        return { ok: false, error: "ReactNativeWebView.postMessage not found" };
      },
      getBase64: () => exportAsImage("rawBase64"),
      getDataUrl: () => exportAsImage("dataUrl"),
    };
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[KEY] = api;
    return () => { if (window.__templateExports) delete window.__templateExports[KEY]; };
  }, [exportAsImage]);

  // ===== 렌더 (DOM 위치 계산은 기존 % 식 그대로 유지) =====
  return (
    <div
      id="template_event_4to7_4"
      ref={rootRef}
      className="relative"
      style={{ background: "#6A57FF", aspectRatio: `${W} / ${H}`, width: "100%", overflow: "hidden" }}
    >
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 4"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (
        <p>이미지 로딩 중...</p>
      )}

      {/* 화면용 그라디언트 */}
      <div
        className="absolute top-0 left-0 w-[100%] h-[43.24%]"
        style={{ background: "linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, rgba(41, 41, 41, 0) 107.59%)" }}
      />
      <div
        className="absolute top-[77.51%] left-0 w-[100%] h-[22.48%]"
        style={{ background: "linear-gradient(0deg, rgba(0, 0, 0, 0.8) 0%, rgba(41, 41, 41, 0) 100%)" }}
      />

      {/* 상단 배지 (배경+텍스트 모두 export에 반영됨) */}
      <div ref={badgeWrapRef} className="absolute top-[64.22%] left-[10%]">
        <div className="px-1.5 flex items-center justify-center" style={{ background:"#09C5FE" }}>
          <p
            ref={badgeTextRef}
            className="text-white text-center font-pretendard font-normal leading-[16px]"
            style={{ fontFamily: "DoHyeon", fontSize: `${34 * (365 / 1024)}px`, fontWeight: 10, lineHeight: `${50 * (365 / 1024)}px` }}
          >
            이벤트
          </p>
        </div>
      </div>

      {/* 헤드라인/본문(편집) */}
      <div className="absolute w-[70%]" style={{ top: `${(638 / 1792) * 191}%`, left: `${(365 / 1024) * 26}%` }}>
        <p
          ref={headlineRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "#FFF", fontFeatureSettings: "'case' on", fontFamily: "Pretendard",
            fontSize: `${64 * (365 / 1024)}px`, fontWeight: 700, lineHeight: `${64 * (365 / 1024)}px`,
            whiteSpace: "pre-line", paddingBottom: "3vw",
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
          className={`editable-text blinking-cursor pb-8 text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            paddingTop: "0.6em", color: "#FFF", fontFeatureSettings: "'case' on", fontFamily: "Pretendard",
            fontSize: `${40 * (365 / 1024)}px`, fontWeight: 500, lineHeight: `${52 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
          data-html2canvas-ignore={isCaptured ? "true" : "false"}
        >
          {editBotText}
        </p>
      </div>

      {/* 스토어명(미리보기용 DOM) */}
      <div
        ref={storeWrapRef}
        className="absolute w-[65%] text-center"
        style={{ top: `${(638 / 1792) * 15}%`, left: "50%", transform: "translateX(-50%)" }}
      >
        {formatTop(storeName).split("\n").map((line, index, array) => (
          <span
            key={index}
            style={{
              display: "block",
              borderTop: index === 0 ? "1px solid white" : "none",
              borderBottom: index === array.length - 1 ? "1px solid white" : "none",
              fontSize: `${56 * (365 / 1024)}px`, fontWeight: 700, lineHeight: `${60 * (365 / 1024)}px`,
              paddingTop: index === 0 ? "6px" : "0", paddingBottom: index === array.length - 1 ? "5px" : "0",
              color: "#FFFFFF", fontFamily: "Pretendard",
            }}
          >
            {line}
          </span>
        ))}
      </div>

      {/* 하단 주소(미리보기용 DOM) */}
      <div className="absolute w-full" style={{ bottom: `${(638 / 1792) * 10}%`, left: "50%", transform: "translateX(-50%)" }}>
        <p
          ref={addrRef}
          className="text-white text-center overflow-hidden text-ellipsis"
          style={{
            color: "rgba(255, 255, 255, 0.80)", fontFeatureSettings: "'case' on", fontFamily: "Pretendard",
            fontSize: `${32 * (365 / 1024)}px`, fontWeight: 500, lineHeight: `${35 * (365 / 1024)}px`,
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

export default Template4;
