import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const KEY = "template_event_4to7_4";

// public/assets 기준 정적 경로
const TOP_URL = process.env.PUBLIC_URL + "/assets/template_back/event/4to7/ver4/back_top.png";
const BTM_URL = process.env.PUBLIC_URL + "/assets/template_back/event/4to7/ver4/back_bottom.png";

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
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

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const canvasRef = useRef(null);
  const rootRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

   const formatTop = (name = "") => {
    const chunkSize = 11;
    const out = [];
    for (let i = 0; i < name.length; i += chunkSize) out.push(name.slice(i, i + chunkSize));
    return out.join("\n");
  };
  
  // 미리보기 합성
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

      ctx.clearRect(0, 0, W, H);
      drawObjectCover(ctx, main, 0, 0, W, H);
      if (top) ctx.drawImage(top, 0, 0, 1024, 415);
      if (bottom) ctx.drawImage(bottom, 0, 970, 1024, 822);

      try {
        setFinalImage(cvs.toDataURL("image/png"));
      } catch {
        setFinalImage(null);
      }
    })();
    return () => { canceled = true; };
  }, [imageUrl]);

  // 캔버스 내보내기 (합성 + 텍스트 포함)
  const exportAsImage = useCallback(async (as = "dataUrl") => {
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");
    cvs.width = W * dpr; cvs.height = H * dpr; ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;

    const [main, top, bottom] = await Promise.all([
      loadImage(imageUrl), loadImage(TOP_URL), loadImage(BTM_URL)
    ]);

    ctx.clearRect(0, 0, W, H);
    drawObjectCover(ctx, main, 0, 0, W, H);
    if (top) ctx.drawImage(top, 0, 0, 1024, 415);
    if (bottom) ctx.drawImage(bottom, 0, 970, 1024, 822);

    // 텍스트(픽셀 고정 좌표)
    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    // 상단 카피(헤드라인) 좌상단 x= (DOM의 left 26% 기준으로 약 266px 근처), y ≈ 1218px
    const HL_X = 266, HL_Y = 1218;
    ctx.font = `700 64px Pretendard`;
    (String(editTopText || "")).split("\n").forEach((line, i) => {
      ctx.fillText(line, HL_X, HL_Y + i * 64);
    });

    // 본문(헤드라인 아래 0.6em)
    const BODY_Y0 = HL_Y + 64 + Math.round(0.6 * 64);
    ctx.font = `500 40px Pretendard`;
    ctx.fillStyle = "#FFFFFF";
    (String(editBotText || "")).split("\n").forEach((line, i) => {
      ctx.fillText(line, HL_X, BODY_Y0 + i * 52);
    });

    // 스토어명(중앙, 상/하 라인)
    ctx.textAlign = "center";
    const CENTER_X = W / 2;
    const STORE_Y = 95; // 첫 줄 기준 시작 y
    const storeLines = String(storeName || "").replace(/\r/g, "").split("\n");
    ctx.font = `700 56px Pretendard`;
    storeLines.forEach((line, i) => {
      const y = STORE_Y + i * 60;
      ctx.fillText(line, CENTER_X, y);
    });
    // 라인
    if (storeLines.length > 0) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1;
      const firstY = STORE_Y - 56;  // 글자 상단 근처에서 약간 여백
      const lastY = STORE_Y + (storeLines.length - 1) * 60 + 12;
      // 중앙 가로 라인 길이를 텍스트 폭의 적당한 비율로 잡아도 되지만 여기선 고정폭
      const lineW = Math.round(W * 0.55);
      const x1 = CENTER_X - lineW / 2, x2 = CENTER_X + lineW / 2;
      ctx.beginPath(); ctx.moveTo(x1, firstY); ctx.lineTo(x2, firstY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, lastY); ctx.lineTo(x2, lastY); ctx.stroke();
    }

    // 하단 주소(중앙)
    ctx.font = `500 32px Pretendard`;
    ctx.fillStyle = "rgba(255,255,255,0.80)";
    const ADDR_Y = H - 60;
    ctx.fillText(String(roadName || ""), CENTER_X, ADDR_Y);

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
  }, [imageUrl, editTopText, editBotText, storeName, roadName]);

  // RN에서 호출할 수 있도록 노출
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

  // 미리보기 DOM(텍스트는 DOM으로 보이되, 실제 저장은 캔버스에서 그려짐)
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

            {/* ✅ 오버레이 (linear-gradient 적용) */}
            <div
                className="absolute top-0 left-0 w-[100%] h-[43.24%]"
                style={{
                    background: "linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, rgba(41, 41, 41, 0) 107.59%)"
                }}
            ></div>

            <div
                className="absolute top-[77.51%] left-0 w-[100%] h-[22.48%]"
                style={{
                    background: "linear-gradient(0deg, rgba(0, 0, 0, 0.8) 0%, rgba(41, 41, 41, 0) 100%)"

                }}
            ></div>

            <div className="absolute top-[64.22%] left-[10%]">
                {/* ✅ 파란색 배경 (글씨보다 위아래 4px, 양옆 8px 크게 설정) */}
                <div className="bg-[#09C5FE] px-1.5  flex items-center justify-center">
                    {/* ✅ 텍스트 */}
                    <p
                        className="text-white text-center font-pretendard font-normal leading-[16px]"
                        style={{
                            fontFamily: "DoHyeon",
                            fontSize: `${34 * (365 / 1024)}px`,
                            fontWeight: 10,
                            lineHeight: `${50 * (365 / 1024)}px`,
                        }}
                    >
                        이벤트
                    </p>
                </div>
            </div>

            <div
                className="absolute w-[70%]"
                style={{ top: `${(638 / 1792) * 191}%`, left: `${(365 / 1024) * 26}%` }}
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${64 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 700,
                        lineHeight: `${64 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        paddingBottom: "3vw"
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
                        paddingTop: "0.6em",
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${40 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${52 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>


            {/* ✅ 상하좌우 50px 더 큰 배경 div */}
            <div className="absolute w-[65%] text-center"
                style={{ top: `${(638 / 1792) * 15}%`, left: "50%", transform: "translateX(-50%)" }}>

                {formatTop(storeName).split("\n").map((line, index, array) => (
                        <span key={index}
                            style={{
                                display: "block",
                                borderTop: index === 0 ? "1px solid white" : "none", // 첫 줄 위에 선 추가
                                borderBottom: index === array.length - 1 ? "1px solid white" : "none", // 마지막 줄 아래에 선 추가
                                fontSize: `${56 * (365 / 1024)}px`, //
                                fontWeight: 700,
                                lineHeight: `${60 * (365 / 1024)}px`, // ✅ 줄 간격 유지
                                paddingTop: index === 0 ? "6px" : "0",         // ✅ 첫 줄 위 막대 아래 여백
                                paddingBottom: index === array.length - 1 ? "5px" : "0", // ✅ 마지막 줄 아래 막대 위 여백
                            }}>
                            {line}
                        </span>
                ))}
            </div>

            <div className="absolute w-full"
                style={{ bottom: `${(638 / 1792) * 10}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "rgba(255, 255, 255, 0.80)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${32 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${35 * (365 / 1024)}px`,
                    }}>
                    {roadName}
                </p>
            </div>

            {/* ✅ Canvas (숨김 처리) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

// ✅ default export 추가
export default Template4;
