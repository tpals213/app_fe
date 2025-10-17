// src/components/.../Template5.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1024;
const KEY = "template_intro_1to1_5";

// ---------- utils ----------
function loadImage(src) {
    return new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        try { img.crossOrigin = "anonymous"; } catch { }
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}
function drawCoverSquare(ctx, img, size) {
    if (!img) return;
    const ow = img.width, oh = img.height;
    const or = ow / oh;
    let rw, rh;
    if (or > 1) { rh = size; rw = Math.round(ow * (size / oh)); }
    else { rw = size; rh = Math.round(oh * (size / ow)); }
    const off = document.createElement("canvas");
    off.width = rw; off.height = rh;
    off.getContext("2d").drawImage(img, 0, 0, rw, rh);
    const cx = Math.max(0, Math.round((rw - size) / 2));
    const cy = Math.max(0, Math.round((rh - size) / 2));
    ctx.drawImage(off, cx, cy, size, size, 0, 0, size, size);
}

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
    const color = cs.color || "rgba(255,255,255,1)";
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
            if (performance.now() - t0 > timeoutMs) return resolve(r || { left: 0, top: 0, width: W, height: H });
            requestAnimationFrame(loop);
        };
        loop();
    });
}
async function ensureFontsLoaded() {
    try {
        await document.fonts?.ready;
        // 필요한 폰트 미리 로드
        await Promise.all([
            document.fonts.load('100 76px "Pretendard"'),
            document.fonts.load('400 25px "Montserrat"'),
            document.fonts.load('400 32.5px "DoHyeon"'),
        ]);
    } catch { }
}

// ---------- component ----------
const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    // 화면 텍스트 refs
    const titleRef = useRef(null);  // 상단 큰 상호명
    const bodyRef = useRef(null);  // 중앙 파란 풍선 영역 텍스트
    const roadRef = useRef(null);  // 하단 주소

    const { editBotText, handleBot } = useTextExtraction(text);

    const formatStoreName = (name = "") => {
        const chunk = 11; let out = "";
        for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
        return out.trim();
    };

    // 미리보기 합성(배경+cover+그라데이션+오버레이들)
    useEffect(() => {
        let canceled = false;
        (async () => {
            if (!imageUrl) { setFinalImage(null); return; }

            const [main, blue, bubble] = await Promise.all([
                loadImage(imageUrl),
                loadImage("/assets/template_back/intro/1to1/ver5/blue.png"),
                loadImage("/assets/template_back/intro/1to1/ver5/bubble.png"),
            ]);
            if (canceled) return;

            const cvs = canvasRef.current;
            const ctx = cvs.getContext("2d");
            cvs.width = W; cvs.height = H;

            // 베이스: cover + 상단 그라데이션
            ctx.clearRect(0, 0, W, H);
            ctx.fillStyle = "#2C1E5E";     // ← 단색 배경 먼저
            ctx.fillRect(0, 0, W, H);
            drawCoverSquare(ctx, main, W);

            const g = ctx.createLinearGradient(0, 0, 0, H * 0.32);
            g.addColorStop(0, "rgba(0,0,0,0.8)");
            g.addColorStop(1, "rgba(41,41,41,0)");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H * 0.32);

            // 오버레이 PNG
            if (bubble) ctx.drawImage(bubble, 122, 512, 447, 427);
            if (blue) {
                const w = blue.naturalWidth, h = blue.naturalHeight;
                ctx.drawImage(blue, W - w, 0, w, h);
            }

            try { setFinalImage(cvs.toDataURL("image/png")); }
            catch { setFinalImage(null); }
        })();
        return () => { canceled = true; };
    }, [imageUrl]);

    // 저장용 합성 (DOM 좌표/스타일 그대로 복제)
    const exportAsImage = useCallback(async () => {
        await ensureFontsLoaded();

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

        // 1) 베이스(미리보기 스냅샷 우선)
        if (finalImage) {
            const base = await loadImage(finalImage);
            if (base) ctx.drawImage(base, 0, 0, viewW, viewH);
        } else {
            const [main, blue, bubble] = await Promise.all([
                loadImage(imageUrl),
                loadImage("/assets/template_back/intro/1to1/ver5/blue.png"),
                loadImage("/assets/template_back/intro/1to1/ver5/bubble.png"),
            ]);
            ctx.fillStyle = "#2C1E5E";      // ← 단색 배경 먼저
            ctx.fillRect(0, 0, viewW, viewH);
            drawCoverSquare(ctx, main, viewW);
            drawCoverSquare(ctx, main, viewW);
            const g = ctx.createLinearGradient(0, 0, 0, viewH * 0.32);
            g.addColorStop(0, "rgba(0,0,0,0.8)");
            g.addColorStop(1, "rgba(41,41,41,0)");
            ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH * 0.32);
            if (bubble) ctx.drawImage(bubble, 122, 512, 447, 427);
            if (blue) {
                const w = blue.naturalWidth, h = blue.naturalHeight;
                ctx.drawImage(blue, viewW - w, 0, w, h);
            }
        }

        // 2) DOM 텍스트 복제
        drawTextFromDOM(ctx, titleRef.current, r);
        drawTextFromDOM(ctx, bodyRef.current, r);
        drawTextFromDOM(ctx, roadRef.current, r);

        // 3) export
        try { return cvs.toDataURL("image/jpeg", 0.92); }
        catch { return cvs.toDataURL("image/png"); }
    }, [finalImage, imageUrl]);

    // 외부(onSave)에서 호출할 키 등록
    useEffect(() => {
        if (!window.__templateExports) window.__templateExports = {};
        window.__templateExports[KEY] = exportAsImage;
        return () => { delete window.__templateExports[KEY]; };
    }, [exportAsImage]);

    return (
        <div
            id="template_intro_1to1_5"
            ref={rootRef}
            className="relative"
            style={{ background: "#2C1E5E", width: "100%", aspectRatio: `${W}/${H}`, overflow: "hidden" }}
        >
            {/* 미리보기 이미지 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 5"
                    className="w-full h-full object-cover select-none pointer-events-none"
                    draggable={false}
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* 상단 큰 상호명 */}
            <div className="absolute text-white text-left top-[7.7%] left-[9.4%] w-[80%]">
                <p
                    ref={titleRef}
                    className="text-white text-left break-keep pb-8"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${76 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        lineHeight: "normal",
                        whiteSpace: "pre-line",
                    }}
                >
                    {formatStoreName(storeName)}
                </p>
            </div>

            {/* 중앙 풍선 안 카피 */}
            <div
                className="absolute text-white text-center"
                style={{
                    top: `${(720 / 1024) * 100}%`,
                    left: `${(171 / 1024) * 100}%`,
                    width: `${(330 / 1024) * 100}%`,
                    textAlign: "center",
                    pointerEvents: "auto",
                }}
            >
                <p
                    ref={bodyRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#5697D8",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Montserrat",
                        fontSize: `${25 * (431 / 1024)}px`,
                        fontWeight: 400,
                        // lineHeight: "normal",
                        lineHeight: `${25 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            {/* 하단 주소 */}
            <div
                className="absolute text-white text-center w-full"
                style={{ top: `${(926 / 1024) * 100}%`, left: "50%", transform: "translateX(-50%)" }}
            >
                <p
                    ref={roadRef}
                    className="text-white text-center overflow-hidden"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'DoHyeon', sans-serif",
                        fontSize: `${32.5 * (431 / 1024)}px`,
                        fontWeight: 400,
                        lineHeight: `${42 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                >
                    {roadName}
                </p>
            </div>

            {/* 숨김 캔버스(미리보기 합성용) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template5;
