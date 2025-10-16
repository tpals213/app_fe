import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;

const REGION_W = 664.6;
const REGION_H = 1180;
const REGION_TOP = 330;
const REGION_LEFT = (W - REGION_W) / 2;

const KEY = "template_event_4to7_6";

// 동일 출처 전제 로더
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

const Template6 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  // ✅ 아래 오버레이에서 쓰는 값/핸들러를 미리 정의 (no-undef 방지)
  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // ✅ 미리보기 합성: 배경색 → 메인 이미지(지정 영역)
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

  // ✅ iOS 저장/공유용 내보내기 API (이미지 합성만 포함; 텍스트 오버레이는 건드리지 않음)
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;

    const main = await loadImage(imageUrl);

    // 배경
    ctx.fillStyle = "rgba(24, 63, 46, 1)";
    ctx.fillRect(0, 0, W, H);

    // 메인 이미지 합성
    drawCoverIntoRegion(ctx, main, REGION_LEFT, REGION_TOP, REGION_W, REGION_H);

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

  // ✅ RN/WebView 브리지 노출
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
        <div
            id="template_event_4to7_6"
            className="relative"
            style={{
                background: "rgba(24, 63, 46, 1)"
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                 <div className="photo-layer">
                    <img
                        src={finalImage}
                        alt="Template 6"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}


            {/* ✅ 텍스트 오버레이 */}
            <div className="absolute w-[80.5%]"
                style={{ top: `${(638 / 1792) * 9}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p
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
                        paddingBottom: "1vw"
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
                <p>
                    {storeName}
                </p>
                <p>
                    {roadName}
                </p>
            </div>


            {/* ✅ Canvas (숨김 처리) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

// ✅ default export 추가
export default Template6;
