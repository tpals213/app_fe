// src/components/.../Template5.jsx
import React, { useEffect, useRef } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;

// 이미지 로더(교차 출처 허용)
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // CORS 헤더 필요
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// 문자열 px → number
const px = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

// 글자폭 + letter-spacing을 반영한 총 너비
function measureWithLetterSpacing(ctx, text, letterSpacing) {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  const ls = Number.isFinite(letterSpacing) ? letterSpacing : 0;
  // 글자 수 - 1 만큼 letter-spacing 적용
  return base + Math.max(0, text.length - 1) * ls;
}

// 한 줄을 letter-spacing 포함하여 그리기(정렬 반영)
function drawLineWithLetterSpacing(ctx, line, x, y, align, letterSpacing) {
  const ls = Number.isFinite(letterSpacing) ? letterSpacing : 0;
  let startX = x;

  if (align === "center" || align === "right") {
    const w = measureWithLetterSpacing(ctx, line, ls);
    if (align === "center") startX = x - w / 2;
    else if (align === "right") startX = x - w;
  }

  // 캔버스는 letterSpacing 미지원 → 문자 단위로 배치
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    ctx.fillText(ch, startX, y);
    startX += ctx.measureText(ch).width + ls;
  }
}

// DOM 스타일/좌표를 그대로 복제하여 멀티라인 그리기
function drawTextFromDOM(ctx, el, containerRect) {
  const text = el?.textContent ?? "";
  if (!text) return;

  const cs = getComputedStyle(el);

  // ★ 폰트/정렬/색/투명도 복제
  const fontStyle = cs.fontStyle || "normal";
  const fontWeight = cs.fontWeight || "400";
  const fontSize = cs.fontSize || "16px";
  const fontFamily = cs.fontFamily || "sans-serif";
  const textAlign = (cs.textAlign || "center").toLowerCase(); // left|center|right
  const color = cs.color || "rgba(255,255,255,1)";
  const opacity = px(cs.opacity) || 1;
  const letterSpacing = cs.letterSpacing === "normal" ? 0 : px(cs.letterSpacing);
  let lineHeight = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  // textBaseline은 DOM과 가장 근접한 'alphabetic' 사용
  ctx.textBaseline = "alphabetic";

  // ★ 위치/폭은 DOM의 실제 렌더 결과를 사용
  const r = el.getBoundingClientRect();
  const cx = containerRect.left;
  const cy = containerRect.top;

  const boxLeft = r.left - cx;                   // 요소의 좌측 x(px)
  const boxTop = r.top - cy;                     // 요소의 상단 y(px)
  const boxWidth = r.width;                      // 줄바꿈 기준 폭(px)
  const xLeft = boxLeft;
  const xCenter = boxLeft + boxWidth / 2;
  const xRight = boxLeft + boxWidth;

  // 베이스라인 보정: 폰트 메트릭 사용(없으면 폰트크기 추정치)
  const m = ctx.measureText("Mg");
  const ascent = m.actualBoundingBoxAscent || px(fontSize) * 0.8;
  const computedLineHeight = lineHeight || Math.max(px(fontSize) * 1.2, ascent * 1.2);
  let y = boxTop + ascent; // 첫 줄 베이스라인

  // white-space: pre-line 기준으로 줄 분해(수동 줄바꿈 유지)
  const rawLines = String(text).split(/\n/);

  // 단어 단위 래핑(DOM 폭(boxWidth)과 동일 폭으로 감기)
  const lines = [];
  for (const raw of rawLines) {
    const words = raw.split(" ");
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + " " + words[i] : words[i];
      const w = measureWithLetterSpacing(ctx, test, letterSpacing);
      if (w <= boxWidth) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
  }

  // 정렬별 기준 x 결정
  let x;
  if (textAlign === "left") x = xLeft;
  else if (textAlign === "right") x = xRight;
  else x = xCenter;

  for (const line of lines) {
    drawLineWithLetterSpacing(ctx, line, x, y, textAlign, letterSpacing);
    y += computedLineHeight;
  }

  ctx.restore();
}

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const rootRef = useRef(null);        // ★ 템플릿 루트
  const topRef = useRef(null);         // ★ 상단 타이틀 DOM
  const bodyRef = useRef(null);        // ★ 본문 DOM
  const storeRef = useRef(null);       // ★ 매장명 DOM
  const roadRef = useRef(null);        // ★ 도로명 DOM

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 저장용: 배경 + 그라데이션 + 선 + (DOM 텍스트 3종) 캔버스 합성
  const exportAsImage = async (opts = {}) => {
    if (!imageUrl) throw new Error("imageUrl is empty");

    // 폰트 100% 로딩
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = WANT_W * dpr;
    canvas.height = WANT_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 배경 리사이즈/크롭
    const img = await loadImage(imageUrl);
    const targetW = WANT_W, targetH = WANT_H;
    const origW = img.width, origH = img.height;
    const origRatio = origW / origH, targetRatio = targetW / targetH;

    let newW, newH;
    if (origRatio > targetRatio) { newH = targetH; newW = Math.round(origW * (targetH / origH)); }
    else { newW = targetW; newH = Math.round(origH * (targetW / origW)); }

    const cropX = Math.max(0, Math.round((newW - targetW) / 2));
    const cropY = Math.max(0, Math.round((newH - targetH) / 2));

    const off = document.createElement("canvas");
    off.width = newW; off.height = newH;
    off.getContext("2d").drawImage(img, 0, 0, newW, newH);
    ctx.drawImage(off, cropX, cropY, targetW, targetH, 0, 0, targetW, targetH);

    // 라인 2개
    ctx.beginPath(); ctx.moveTo(267, 314); ctx.lineTo(267 + 512, 314);
    ctx.lineWidth = 2; ctx.strokeStyle = "#FFFFFF"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(267, 504); ctx.lineTo(267 + 512, 504);
    ctx.lineWidth = 2; ctx.strokeStyle = "#FFFFFF"; ctx.stroke();

    // 상단 그라데이션
    { const h1 = Math.round(targetH * 0.4324);
      const g = ctx.createLinearGradient(0, 0, 0, h1);
      g.addColorStop(0, "rgba(0,0,0,0.80)"); g.addColorStop(1, "rgba(41,41,41,0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, targetW, h1);
    }
    // 하단 그라데이션
    { const h2 = Math.round(targetH * 0.2248), y2 = targetH - h2;
      const g = ctx.createLinearGradient(0, targetH, 0, y2);
      g.addColorStop(0, "rgba(0,0,0,0.80)"); g.addColorStop(1, "rgba(41,41,41,0.00)");
      ctx.fillStyle = g; ctx.fillRect(0, y2, targetW, h2);
    }

    // ★ 여기서부터 “DOM 그대로” 복제
    const containerRect = rootRef.current.getBoundingClientRect();
    drawTextFromDOM(ctx, topRef.current, containerRect);
    drawTextFromDOM(ctx, bodyRef.current, containerRect);
    drawTextFromDOM(ctx, storeRef.current, containerRect);
    drawTextFromDOM(ctx, roadRef.current, containerRect);

    // (선택) 쿠폰 아이콘 캔버스 합성 – opts.checked/opts.couponImgUrl 로 처리
    if (opts.checked && opts.couponImgUrl) {
      try {
        const ic = await loadImage(opts.couponImgUrl);
        // DOM 위치를 쓰려면 해당 아이콘 DOM의 rect를 읽어 동일하게 배치
        // 여기선 우측하단 예시(필요시 DOM기준으로 수정)
        const size = 64; // px
        ctx.drawImage(ic, targetW - size - 20, targetH - size - 28, size, size);
      } catch {}
    }

    return canvas.toDataURL("image/jpeg", 0.92);
  };

  // 전역 등록 → onSave에서 호출
  useEffect(() => {
    const key = "template_event_4to7_5";
    if (!window.__templateExports) window.__templateExports = {};
    window.__templateExports[key] = exportAsImage;
    return () => { delete window.__templateExports[key]; };
  }, [imageUrl, editTopText, editBotText, storeName, roadName]);

  return (
    <div
      id="template_event_4to7_5"
      ref={rootRef}                           // ★ 루트 ref
      className="relative"
      style={{ background: "#6A57FF" }}
    >
      {/* 그라데이션 박스는 '시각적만' 필요하면 두되, 저장은 캔버스가 처리 */}
      <div className="absolute top-0 left-0 w-[100%] h-[43.24%]" style={{ pointerEvents: "none" }} />
      <div className="absolute top-[77.51%] left-0 w-[100%] h-[22.48%]" style={{ pointerEvents: "none" }} />

      {/* 편집용 DOM 텍스트들 (저장 시 이 좌표/스타일을 그대로 복제) */}
      <div className="absolute h-[9.5%] w-[70%] text-white text-center top-[18%] left-1/2 transform -translate-x-1/2 flex items-center justify-center">
        <p
          ref={topRef}                         // ★ ref
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTop}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "rgba(215, 215, 215, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${63 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 800,
            lineHeight: `${66 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {editTopText}
        </p>
      </div>

      <div className="absolute h-[30%] w-[70%] text-white text-center top-[30.2%] left-1/2 transform -translate-x-1/2">
        <p
          ref={bodyRef}                         // ★ ref
          contentEditable
          suppressContentEditableWarning
          onBlur={handleBot}
          className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
          style={{
            color: "rgba(255, 255, 255, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${35 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${40 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {editBotText}
        </p>
      </div>

      <div className="absolute h-[10.9%] text-white text-center left-1/2 transform -translate-x-1/2" style={{ top: `${(638 / 1792) * 29}%` }}>
        <p
          ref={storeRef}                        // ★ ref
          className="text-white text-left break-keep pb-12"
          style={{
            color: "rgba(215, 215, 215, 1)",
            fontFeatureSettings: "'case' on",
            fontFamily: "BMYEONSUNG",
            fontSize: `${63 * (365 / 1024)}px`,
            fontStyle: "normal",
            lineHeight: `${66 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {storeName}
        </p>
      </div>

      <div className="absolute top-[92.7%] w-[80%] text-white text-center left-1/2 transform -translate-x-1/2">
        <p
          ref={roadRef}                         // ★ ref
          className="text-white text-center break-keep pb-12"
          style={{
            color: "rgba(255, 255, 255, 0.8)",
            fontFeatureSettings: "'case' on",
            fontFamily: "Pretendard",
            fontSize: `${37 * (365 / 1024)}px`,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: `${50 * (365 / 1024)}px`,
            whiteSpace: "pre-line",
          }}
        >
          {roadName}
        </p>
      </div>

      {/* 숨김 캔버스(합성 용) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template5;
