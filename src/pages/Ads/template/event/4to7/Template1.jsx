// src/components/.../Template1.jsx
import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

// ---- 출력 해상도(세로형 9:16 근사) ------------------------------
const WANT_W = 1024;
const WANT_H = 1792;

// ---- 안전 로더: URL → Blob → data:URL (iOS WKWebView CORS/ATS 우회) ----
async function toDataURLSafe(url) {
    if (!url) throw new Error("empty url");

    // 이미 data: 또는 blob: 이면 변환 불필요
    if (/^(data:|blob:)/i.test(url)) return url;

    // http는 iOS ATS에 막힐 수 있음 → 가급적 https 사용
    const res = await fetch(url, {
        credentials: "omit",
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`fetch failed: ${res.status} ${res.statusText}`);
    const blob = await res.blob();

    // FileReader가 iOS에서 가장 호환성 좋음
    const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = reject;
        fr.readAsDataURL(blob);
    });
    return dataUrl;
}

function loadImageFromDataURL(dataUrl) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "sync"; // iOS 로드 타이밍 안정화
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = dataUrl;
    });
}

// ---- cover 방식 배치 계산 --------------------------------------
function coverFit(srcW, srcH, dstW, dstH) {
    const srcRatio = srcW / srcH;
    const dstRatio = dstW / dstH;
    let drawW, drawH;
    if (srcRatio > dstRatio) {
        // 가로가 더 긴 경우 → 높이에 맞춤
        drawH = dstH;
        drawW = Math.round(srcW * (dstH / srcH));
    } else {
        // 세로가 더 긴 경우 → 가로에 맞춤
        drawW = dstW;
        drawH = Math.round(srcH * (dstW / srcW));
    }
    const dx = Math.round((dstW - drawW) / 2);
    const dy = Math.round((dstH - drawH) / 2);
    return { dx, dy, drawW, drawH };
}

// ---- 줄바꿈 텍스트 ---------------------------------------------
function drawMultilineText(ctx, text, x, y, lineHeight) {
    if (!text) return;
    const lines = String(text).split(/\n/);
    lines.forEach((line, i) => {
        ctx.fillText(line, x, y + i * lineHeight);
    });
}

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    const {
        editTopText,
        editBotText,
        handleTop,
        handleBot
    } = useTextExtraction(text);

    // 핵심: fetch→blob→dataURL → Image → 캔버스에 사진/그라디언트/텍스트를 모두 그려서 합성
    useEffect(() => {
        let canceled = false;

        (async () => {
            try {
                if (!imageUrl) return;

                // 1) 이미지 안전 로드 (CORS/ATS 무력화)
                const safeDataURL = await toDataURLSafe(imageUrl);
                if (canceled) return;
                const img = await loadImageFromDataURL(safeDataURL);
                if (canceled) return;

                // 2) 캔버스/컨텍스트
                const canvas = canvasRef.current;
                const ctx = canvas.getContext("2d");
                canvas.width = WANT_W;
                canvas.height = WANT_H;

                // 3) 배경(사진) 그리기 - cover
                const { dx, dy, drawW, drawH } = coverFit(img.width, img.height, WANT_W, WANT_H);
                ctx.clearRect(0, 0, WANT_W, WANT_H);
                ctx.drawImage(img, dx, dy, drawW, drawH);

                // 4) 상단 그라디언트
                const topH = Math.round(0.4324 * WANT_H); // 43.24%
                const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
                topGrad.addColorStop(0, "rgba(2, 2, 2, 0.40)");
                topGrad.addColorStop(1, "rgba(8, 32, 85, 0.00)");
                ctx.fillStyle = topGrad;
                ctx.fillRect(0, 0, WANT_W, topH);

                // 5) 하단 그라디언트
                const bottomY = Math.round((1450 / 1792) * WANT_H);
                const bottomH = Math.round(0.1908 * WANT_H); // 19.08%
                const bottomGrad = ctx.createLinearGradient(0, bottomY, 0, bottomY + bottomH);
                bottomGrad.addColorStop(0, "rgba(41, 41, 41, 0.00)");
                bottomGrad.addColorStop(1, "rgba(0, 0, 0, 0.40)");
                ctx.fillStyle = bottomGrad;
                ctx.fillRect(0, bottomY, WANT_W, bottomH);

                // 6) 텍스트 영역 (좌측 상단)
                const textLeft = Math.round((70 / 1024) * WANT_W);
                // 기존 코드의 top: (160/1792)*90% 보정 반영
                const textTop = Math.round((160 / 1792) * WANT_H * 0.9);

                // 제목
                ctx.fillStyle = "#FFFFFF";
                ctx.textAlign = "left";
                ctx.textBaseline = "top";
                const titleFontSize = Math.round(90 * (431 / 1024));
                const titleLineH = Math.round(95 * (431 / 1024));
                ctx.font = `800 ${titleFontSize}px Pretendard`;
                drawMultilineText(ctx, editTopText, textLeft, textTop, titleLineH);

                // 본문 (제목 아래 paddingBottom 근사: 4.5vw)
                const titleBlockPad = Math.round((4.5 / 100) * WANT_W);
                const bodyTop = textTop + titleLineH + titleBlockPad;
                const bodyFontSize = Math.round(64 * (431 / 1024));
                const bodyLineH = Math.round(70 * (431 / 1024));
                ctx.font = `550 ${bodyFontSize}px Pretendard`;
                drawMultilineText(ctx, editBotText, textLeft, bodyTop, bodyLineH);

                // 7) 하단 점포명/도로명 (중앙 정렬, 두 줄)
                const bottomBlockBottom = Math.round((100 / 1792) * WANT_H);
                const bottomFontSize = Math.round(39 * (431 / 1024));
                const bottomLineH2 = Math.round(43 * (431 / 1024));
                ctx.textAlign = "center";
                ctx.textBaseline = "alphabetic";
                ctx.font = `500 ${bottomFontSize}px Pretendard`;

                const centerX = Math.round(WANT_W / 2);
                const line2Y = WANT_H - bottomBlockBottom; // roadName
                const line1Y = line2Y - bottomLineH2;       // storeName

                ctx.fillText(String(storeName || ""), centerX, line1Y);
                ctx.fillText(String(roadName || ""), centerX, line2Y);

                // 8) 최종 이미지 (iOS 안정성 위해 jpeg 권장)
                const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
                if (!canceled) setFinalImage(dataUrl);
            } catch (e) {
                console.error("[Template1] compose error:", e);
                // 실패 시 단색 배경으로라도 한 장 생성
                const canvas = canvasRef.current;
                const ctx = canvas.getContext("2d");
                canvas.width = WANT_W;
                canvas.height = WANT_H;
                ctx.fillStyle = "#6A57FF";
                ctx.fillRect(0, 0, WANT_W, WANT_H);
                const fallback = canvas.toDataURL("image/jpeg", 0.92);
                if (!canceled) setFinalImage(fallback);
            }
        })();

        return () => {
            canceled = true;
        };
    }, [imageUrl, editTopText, editBotText, storeName, roadName, isCaptured]);

    return (
        <div
            id="template_event_4to7_1"
            className="relative"
            style={{ background: "#6A57FF" }}
        >
            {/* ✅ 합성된 최종 한 장 (이걸 RN 브리지로 저장/공유) */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 1"
                    className="w-full h-full object-cover"
                    draggable={false}
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 편집용 시각 오버레이 (저장은 캔버스 결과 사용) */}
            <div
                className="absolute top-0 left-0 w-[100%] h-[43.24%] pointer-events-none"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(2, 2, 2, 0.40) 0%, rgba(8, 32, 85, 0.00) 100%)",
                }}
            />
            <div
                className="absolute left-0 w-[100%] h-[19.08%] pointer-events-none"
                style={{
                    top: `${(1450 / 1792) * 100}%`,
                    background:
                        "linear-gradient(180deg, rgba(41, 41, 41, 0.00) 0%, rgba(0, 0, 0, 0.40) 100%)",
                }}
            />
            <div
                className="absolute w-[80.5%]"
                style={{ top: `${(160 / 1792) * 90}%`, left: `${(70 / 1024) * 100}%` }}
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

            <div
                className="absolute w-full text-white text-center break-keep left-1/2 transform -translate-x-1/2 pointer-events-none"
                style={{
                    bottom: `${(100 / 1792) * 100}%`,
                    fontSize: `${39 * (431 / 1024)}px`,
                    lineHeight: `${43 * (431 / 1024)}px`,
                    color: "rgba(255, 255, 255, 1)",
                    fontFeatureSettings: "'case' on",
                    fontFamily: "Pretendard",
                    fontStyle: "normal",
                    fontWeight: 500,
                }}
            >
                <p>{storeName}</p>
                <p>{roadName}</p>
            </div>

            {/* 합성 전용 캔버스(숨김) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template1;
