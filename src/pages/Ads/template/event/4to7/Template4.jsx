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
    img.src = src; // crossOrigin 세팅 후 src 지정(순서 중요)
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

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null); // 미리보기 스냅샷(dataURL) - 메인 포함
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
      if (!main) console.warn("[Template4][preview] main is NULL. imageUrl:", imageUrl);
      drawObjectCover(ctx, main, 0, 0, W, H);
      if (top) ctx.drawImage(top, 0, 0, 1024, 415);
      if (bottom) ctx.drawImage(bottom, 0, 970, 1024, 822);

      const dataUrl = safeToDataURL(cvs);
      setFinalImage(dataUrl || null);
      console.log("[Template4][preview] finalImage ready:", !!dataUrl);
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ========== 캔버스 내보내기 ==========
  // 핵심: 미리보기 스냅샷(finalImage dataURL)을 베이스로 사용 → blob URL revoke/CORS 이슈 차단
  const exportAsImage = useCallback(async (as = "rawBase64") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    const dpr = Math.min(2, Math.max(1, Math.floor(window.devicePixelRatio || 1)));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = W * dpr; cvs.height = H * dpr; ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;

    // 1) 우선 finalImage(dataURL)를 베이스로 사용
    let base = null;
    if (finalImage) {
      base = await loadImage(finalImage);
      if (!base) console.warn("[Template4][export] failed to load finalImage dataURL (unexpected).");
    }

    // 2) finalImage가 아직 없다면(초기 로딩 순간), 기존 방식으로 재합성(폴백)
    if (!base) {
      console.warn("[Template4][export] fallback: rebuild base with imageUrl/TOP/BTM");
      const [main, top, bottom] = await Promise.all([
        loadImage(imageUrl), loadImage(TOP_URL), loadImage(BTM_URL)
      ]);
      // 보라 배경 + 메인 + 템플릿 PNG
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#6A57FF"; ctx.fillRect(0, 0, W, H);
      if (!main) console.warn("[Template4][export][fallback] main is NULL. imageUrl:", imageUrl);
      drawObjectCover(ctx, main, 0, 0, W, H);
      if (top) ctx.drawImage(top, 0, 0, 1024, 415);
      if (bottom) ctx.drawImage(bottom, 0, 970, 1024, 822);
    } else {
      // finalImage를 통째로 그려 베이스 구성
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0, W, H);
    }

    // === 그라디언트(화면과 동일 효과) ===
    const topGradH = Math.round(H * 0.4324);
    const gTop = ctx.createLinearGradient(0, 0, 0, topGradH);
    gTop.addColorStop(0, "rgba(0,0,0,0.8)");
    gTop.addColorStop(1, "rgba(41,41,41,0)");
    ctx.fillStyle = gTop;
    ctx.fillRect(0, 0, W, topGradH);

    const btmY = Math.round(H * 0.7751);
    const btmH = Math.round(H * 0.2248);
    const gBtm = ctx.createLinearGradient(0, btmY + btmH, 0, btmY);
    gBtm.addColorStop(0, "rgba(0,0,0,0.8)");
    gBtm.addColorStop(1, "rgba(41,41,41,0)");
    ctx.fillStyle = gBtm;
    ctx.fillRect(0, btmY, W, btmH);

    // === 텍스트 ===
    ctx.textBaseline = "alphabetic";

    // 헤드라인
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    const HL_X = 266, HL_Y = 1218;
    ctx.font = `700 64px Pretendard`;
    (String(editTopText || "")).split("\n").forEach((line, i) => {
      ctx.fillText(line, HL_X, HL_Y + i * 64);
    });

    // 본문
    const BODY_Y0 = HL_Y + 64 + Math.round(0.6 * 64);
    ctx.font = `500 40px Pretendard`;
    (String(editBotText || "")).split("\n").forEach((line, i) => {
      ctx.fillText(line, HL_X, BODY_Y0 + i * 52);
    });

    // 스토어명 + 라인
    ctx.textAlign = "center";
    const CENTER_X = W / 2;
    const STORE_Y = 95;
    const storeLines = String(storeName || "").replace(/\r/g, "").split("\n");
    ctx.font = `700 56px Pretendard`;
    storeLines.forEach((line, i) => {
      const y = STORE_Y + i * 60;
      ctx.fillText(line, CENTER_X, y);
    });
    if (storeLines.length > 0) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1;
      const firstY = STORE_Y - 56;
      const lastY = STORE_Y + (storeLines.length - 1) * 60 + 12;
      const lineW = Math.round(W * 0.55);
      const x1 = CENTER_X - lineW / 2, x2 = CENTER_X + lineW / 2;
      ctx.beginPath(); ctx.moveTo(x1, firstY); ctx.lineTo(x2, firstY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, lastY); ctx.lineTo(x2, lastY); ctx.stroke();
    }

    // 하단 주소
    ctx.font = `500 32px Pretendard`;
    ctx.fillStyle = "rgba(255,255,255,0.80)";
    const ADDR_Y = H - 60;
    ctx.fillText(String(roadName || ""), W / 2, ADDR_Y);

    const dataUrl = safeToDataURL(cvs);
    if (!dataUrl) throw new Error("toDataURL_failed");

    const base64 = (dataUrl.split(",")[1] || "");
    const filename = `${KEY}.jpg`;
    const mime = dataUrl.startsWith("data:image/png") ? "image/png" : "image/jpeg";

    // 디버그: 마지막 결과 확인
    window.__debug_last_export = { dataUrl, base64, filename, mime };
    console.log("[Template4][export] done. mime:", mime, "base64_len:", base64.length);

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
          type: "DOWNLOAD_IMAGE",    // 필요 시 SAVE_IMAGE 등으로 조정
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
          type: "SHARE_IMAGE",       // 필요 시 shareImage 등으로 조정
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

  // ===== 렌더 =====
  return (
    <div
      id="template_event_4to7_4"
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

      {/* 상단 배지 */}
      <div className="absolute top-[64.22%] left-[10%]">
        <div className="bg-[#09C5FE] px-1.5 flex items-center justify-center">
          <p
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

      {/* 스토어명(미리보기용) */}
      <div className="absolute w-[65%] text-center" style={{ top: `${(638 / 1792) * 15}%`, left: "50%", transform: "translateX(-50%)" }}>
        {formatTop(storeName).split("\n").map((line, index, array) => (
          <span
            key={index}
            style={{
              display: "block",
              borderTop: index === 0 ? "1px solid white" : "none",
              borderBottom: index === array.length - 1 ? "1px solid white" : "none",
              fontSize: `${56 * (365 / 1024)}px`, fontWeight: 700, lineHeight: `${60 * (365 / 1024)}px`,
              paddingTop: index === 0 ? "6px" : "0", paddingBottom: index === array.length - 1 ? "5px" : "0",
            }}
          >
            {line}
          </span>
        ))}
      </div>

      {/* 하단 주소(미리보기용) */}
      <div className="absolute w-full" style={{ bottom: `${(638 / 1792) * 10}%`, left: "50%", transform: "translateX(-50%)" }}>
        <p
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
