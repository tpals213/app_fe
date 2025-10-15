// src/components/.../Template1.jsx
import React, { useEffect, useRef } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

// ---- 출력 해상도(정사각형) -----------------------------------
const WANT_W = 1024;
const WANT_H = 1024;

// ---- utils ---------------------------------------------------
function loadImage(src) {
    return new Promise((resolve, reject) => {
        if (!src) return reject(new Error("empty src"));
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}
const px = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
};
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
        else if (align === "right") startX = x - w;
    }
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        ctx.fillText(ch, startX, y);
        startX += ctx.measureText(ch).width + ls;
    }
}
// DOM 텍스트를 캔버스에 동일 렌더
function drawTextFromDOM(ctx, el, containerRect) {
    const text = el?.textContent ?? "";
    if (!text) return;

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
// object-fit: cover
function drawCoverToViewFrame(ctx, img, viewW, viewH) {
    const naturalW = img.width, naturalH = img.height;
    const scale = Math.max(viewW / naturalW, viewH / naturalH);
    const sw = Math.round(viewW / scale);
    const sh = Math.round(viewH / scale);
    const sx = Math.max(0, Math.floor((naturalW - sw) / 2));
    const sy = Math.max(0, Math.floor((naturalH - sh) / 2));
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, viewW, viewH);
}

// ---- Component ----------------------------------------------
const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);

    // 텍스트 refs
    const topRef = useRef(null);
    const botRef = useRef(null);
    const storeRef = useRef(null);
    const roadRef = useRef(null);

    // 🔥 아이콘(미리보기용 DOM, 캔버스 합성에선 이미지로 그림)
    const hotRef = useRef(null);

    const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

    // 내보내기: 화면 좌표계를 기준으로 캔버스에서 직접 합성
    const exportAsImage = async () => {
        if (!imageUrl) throw new Error("imageUrl is empty");
        if (document.fonts?.ready) { try { await document.fonts.ready; } catch { } }

        const containerRect = rootRef.current.getBoundingClientRect();
        const viewW = containerRect.width;
        const viewH = containerRect.height;

        const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
        const canvas = canvasRef.current || document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // 출력 해상도 + 스케일 매핑
        canvas.width = Math.round(WANT_W * dpr);
        canvas.height = Math.round(WANT_H * dpr);
        const scale = WANT_W / viewW; // aspectRatio 1:1 가정
        ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

        // 1) 배경 이미지 (cover)
        const baseImg = await loadImage(imageUrl);
        drawCoverToViewFrame(ctx, baseImg, viewW, viewH);

        // 2) 상/하단 오버레이 PNG 합성
        const topImg = await loadImage("/assets/template_back/event/1to1/ver1/back_top.png");
        const btImg = await loadImage("/assets/template_back/event/1to1/ver1/back_bottom.png");
        const topH = (423 / WANT_H) * viewH;
        const btY = (804 / WANT_H) * viewH;
        const btH = (220 / WANT_H) * viewH;
        ctx.drawImage(topImg, 0, 0, viewW, topH);
        ctx.drawImage(btImg, 0, btY, viewW, btH);

        // 3) 🔥 아이콘 합성 (좌표/크기 비율 동일)
        const hotImg = await loadImage("/assets/template_back/event/1to1/ver1/hot_icon.png");
        const hotX = (699 / WANT_W) * viewW;
        const hotY = (636 / WANT_H) * viewH;
        const hotW = (234 / WANT_W) * viewW;
        const hotH = (234 / WANT_H) * viewH;
        ctx.drawImage(hotImg, hotX, hotY, hotW, hotH);

        // 4) 텍스트(상단/본문/가게/도로명) → DOM 스타일/좌표 그대로
        drawTextFromDOM(ctx, topRef.current, containerRect);
        drawTextFromDOM(ctx, botRef.current, containerRect);
        drawTextFromDOM(ctx, storeRef.current, containerRect);
        drawTextFromDOM(ctx, roadRef.current, containerRect);

        return canvas.toDataURL("image/png");
    };

    // 외부(onSave 등)에서 부를 수 있게 export 등록
    useEffect(() => {
        const key = "template_event_1to1_1";
        if (!window.__templateExports) window.__templateExports = {};
        window.__templateExports[key] = exportAsImage;
        return () => { delete window.__templateExports[key]; };
    }, [imageUrl, editTopText, editBotText, storeName, roadName]);

    // 화면 편집용 렌더(정사각형 비율 고정)
    return (
        <div
            id="template_event_1to1_1"
            ref={rootRef}
            className="relative"
            style={{
                width: "100%",
                aspectRatio: `${WANT_W} / ${WANT_H}`,
                background: "#2C1E5E",
                overflow: "hidden",
            }}
        >
            {/* 배경 이미지(편집용) */}
            <img
                src={imageUrl}
                alt="bg"
                crossOrigin="anonymous"
                className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                draggable={false}
            />

            {/* 상단/하단 오버레이 PNG(편집용) */}
            <img
                src="/assets/template_back/event/1to1/ver1/back_top.png"
                alt="top overlay"
                crossOrigin="anonymous"
                className="absolute left-0 w-full"
                style={{ top: 0, height: `${(423 / WANT_H) * 100}%`, objectFit: "cover", pointerEvents: "none" }}
                draggable={false}
            />
            <img
                src="/assets/template_back/event/1to1/ver1/back_bottom.png"
                alt="bottom overlay"
                crossOrigin="anonymous"
                className="absolute left-0 w-full"
                style={{ top: `${(804 / WANT_H) * 100}%`, height: `${(220 / WANT_H) * 100}%`, objectFit: "cover", pointerEvents: "none" }}
                draggable={false}
            />

            {/* 🔥 아이콘(편집용) */}
            <img
                ref={hotRef}
                src="/assets/template_back/event/1to1/ver1/hot_icon.png"
                alt="hot"
                crossOrigin="anonymous"
                className="absolute"
                style={{
                    left: `${(699 / WANT_W) * 100}%`,
                    top: `${(636 / WANT_H) * 100}%`,
                    width: `${(234 / WANT_W) * 100}%`,
                    height: `${(234 / WANT_H) * 100}%`,
                    objectFit: "contain",
                    pointerEvents: "none"
                }}
                draggable={false}
            />

            {/* 상단 제목 + 본문 */}
            <div className="absolute w-[77.73%] top-[13.3%] left-1/2 -translate-x-1/2 transform">
                <p
                    ref={topRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text pb-1 blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${55 * (365 / 1080)}px`,
                        fontStyle: "normal",
                        fontWeight: 600,
                        lineHeight: `${60 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                        textAlign: "center",
                    }}
                >
                    {editTopText}
                </p>
                <p
                    ref={botRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFFB00",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Jalnan2TTF",
                        fontSize: `${76 * (365 / 1080)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${85 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                        textAlign: "center",
                    }}
                >
                    {editBotText}
                </p>
            </div>

            {/* 하단 가게명/도로명 */}
            <div className="absolute w-full" style={{ top: `${(870 / 1024) * 94}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p
                    ref={storeRef}
                    className="text-white text-center break-keep"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${48 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 600,
                        lineHeight: `${50 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        paddingBottom: "0.5vw",
                        textAlign: "center",
                    }}
                >
                    {storeName}
                </p>
                <p
                    ref={roadRef}
                    className="text-white text-center break-keep"
                    style={{
                        color: "rgba(255, 255, 255, 0.80)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${36 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 300,
                        lineHeight: `${50 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        textAlign: "center",
                    }}
                >
                    {roadName}
                </p>
            </div>

            {/* 합성용 숨김 캔버스 */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template1;
