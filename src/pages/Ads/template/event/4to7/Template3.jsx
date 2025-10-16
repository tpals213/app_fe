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

const POS = {
  titleTop: 180,    // 상단 소제목 y
  addressTop: 250,  // 주소줄 y
  storeTop: 310,    // 매장명 y
};

const COLOR = "#7F624C";
const KEY = "template_event_4to7_3";
const BG_URL   = process.env.PUBLIC_URL + "/assets/template_back/event/4to7/ver3/gray_image.png";
const ICON_URL = process.env.PUBLIC_URL + "/assets/image/icon/site.png";

// ---------- helpers ----------
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    try {
      if (/^https?:\/\//i.test(src)) {
        img.crossOrigin = "anonymous";
      }
    } catch {}
    img.src = src;
  });
}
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
    else startX = x - w;
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    ctx.fillText(ch, startX, y);
    startX += ctx.measureText(ch).width + ls;
  }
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
const formatStoreName = (name = "") => {
  const chunk = 9, out = [];
  for (let i = 0; i < name.length; i += chunk) out.push(name.slice(i, i + chunk));
  return out.join("\n");
};

const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);
  const [scale, setScale] = useState(1);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // ===== 미리보기 합성 (배경 + 메인만) =====
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (!imageUrl) { setFinalImage(null); return; }
      const [bg, main] = await Promise.all([
        loadImage(BG_URL),
        loadImage(imageUrl),
      ]);
      if (canceled) return;

      const cvs = canvasRef.current;
      const ctx = cvs.getContext("2d");
      cvs.width = W; cvs.height = H;

      // 바닥 배경색 (투명 PNG 대비)
      const bgColor = getComputedStyle(rootRef.current)?.backgroundColor || "#E7E1DC";
      ctx.fillStyle = bgColor; ctx.fillRect(0, 0, W, H);

      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      if (main) drawCoverIntoRegion(ctx, main, MAIN_LEFT, MAIN_TOP, MAIN_W, MAIN_H);

      try { setFinalImage(cvs.toDataURL("image/png")); }
      catch { setFinalImage(null); }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // ===== 화면 스케일 =====
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const spx = (v) => Math.round(v * scale); // (리턴부에서 사용 중)

  // ===== 저장/공유용: 텍스트까지 포함해 평면화 =====
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;

    const [bg, main, icon] = await Promise.all([
      loadImage(BG_URL),
      loadImage(imageUrl),
      loadImage(ICON_URL),
    ]);

    // 0) 배경색
    const bgColor = getComputedStyle(rootRef.current)?.backgroundColor || "#E7E1DC";
    ctx.fillStyle = bgColor; ctx.fillRect(0, 0, W, H);

    // 1) 배경 + 메인
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    if (main) drawCoverIntoRegion(ctx, main, MAIN_LEFT, MAIN_TOP, MAIN_W, MAIN_H);

    // 2) 텍스트
    ctx.fillStyle = COLOR;
    ctx.textBaseline = "alphabetic";
    const cx = W / 2;

    // 상단 소제목
    ctx.textAlign = "center";
    ctx.font = `700 40px Pretendard`;
    drawLineWithLetterSpacing(ctx, String(editTopText || ""), cx, POS.titleTop, "center", 0.11 * 40); // 0.11em

    // 매장명 여러 줄
    ctx.font = `800 110px Pretendard`;
    String(formatStoreName(storeName || "")).split("\n").forEach((line, i) => {
      const y = POS.storeTop + i * 120;
      drawLineWithLetterSpacing(ctx, line, cx, y, "center", 0.10 * 110);
    });

    // 주소 (아이콘 + 텍스트 중앙정렬)
    ctx.textAlign = "left";
    ctx.font = `500 38px Pretendard`;
    const addr = String(roadName || "");
    const textW = ctx.measureText(addr).width;
    const iconSize = 38, gap = 12;
    const totalW = (icon ? iconSize + gap : 0) + textW;
    let startX = cx - totalW / 2;
    const yAddr = POS.addressTop;
    if (icon) { ctx.drawImage(icon, startX, yAddr - iconSize + 10, iconSize, iconSize); startX += iconSize + gap; }
    ctx.fillText(addr, startX, yAddr);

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
  }, [imageUrl, editTopText, storeName, roadName]);

  // RN 브리지 노출
  useEffect(() => {
    const api = {
      getDataUrl: () => exportAsImage("dataUrl"),
      getBase64: () => exportAsImage("rawBase64"),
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
        <div id="template_event_4to7_3"  ref={rootRef} className="relative">
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <div className="photo-layer">
                    <img
                        src={finalImage}
                        alt="Template 3"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 텍스트 오버레이 */}
            <div className="absolute w-full"
                style={{ bottom: `${(638 / 1792) * 207.5}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p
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
                        letterSpacing: "0.11em"
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
                <p className="text-white text-center break-keep"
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
                    }}>
                    {formatStoreName(storeName)}
                </p>
            </div>
            <div className="absolute w-[80%]"
                style={{ top: `${(638 / 1792) * 238}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p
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
                style={{
                    top: `${(638 / 1792) * 83}%`,
                    left: "50%",
                    transform: "translateX(-50%)"
                }}
            >
                <img
                    src={require("../../../../../assets/image/icon/site.png")}
                    alt="위즈 아이콘"
                    style={{
                        width: "1.1em",  // 글자 크기 기준
                        height: "1.1em", // 텍스트와 동일 높이
                    }}
                />

                <p
                    className="text-white text-center"
                    style={{
                        color: "#7F624C",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${38 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${40 * (365 / 1024)}px`,
                        margin: 0, // 기본 마진 제거
                    }}
                >
                    {roadName}
                </p>
            </div>



            {/* ✅ Canvas (숨김 처리) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template3;
