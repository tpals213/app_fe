// src/components/.../Template2.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const KEY = "template_intro_4to7_2";

// ---------- utils  ----------
// utils 영역에 추가
function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, r || 0);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
}

function drawBackgroundFromDOM(ctx, el, containerRect) {
    if (!el) return;
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor || "transparent";
    if (bg === "transparent" || bg === "rgba(0, 0, 0, 0)") return;

    const r = el.getBoundingClientRect();
    const x = r.left - containerRect.left;
    const y = r.top  - containerRect.top;
    const w = r.width;
    const h = r.height;
    const radius = parseFloat(cs.borderRadius) || 0;
    const opacity = cs.opacity != null ? Number(cs.opacity) : 1;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = bg;
    if (radius > 0) {
        drawRoundedRect(ctx, x, y, w, h, radius);
        ctx.fill();
    } else {
        ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
}

function loadImage(src) {
    return new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        try { img.crossOrigin = "anonymous"; } catch {}
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src; // crossOrigin → src 순서 유지
    });
}
// cover 중앙 크롭 (dw×dh 프레임)
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const ir = img.width / img.height;
    const tr = dw / dh;
    let rw, rh;
    if (ir > tr) { rh = dh; rw = img.width * (dh / img.height); }
    else { rw = dw; rh = img.height * (dw / img.width); }
    const off = document.createElement("canvas");
    off.width = Math.round(rw);
    off.height = Math.round(rh);
    off.getContext("2d").drawImage(img, 0, 0, rw, rh);
    const cx = Math.max(0, Math.round((rw - dw) / 2));
    const cy = Math.max(0, Math.round((rh - dh) / 2));
    ctx.drawImage(off, cx, cy, dw, dh, dx, dy, dw, dh);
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
    const fs = px(fontSize);
    const cssLH = cs.lineHeight === "normal" ? 0 : px(cs.lineHeight);
    const lineHeight = cssLH || Math.max(fs * 1.2, fs);

    const padT = px(cs.paddingTop);
    const padL = px(cs.paddingLeft);
    const padR = px(cs.paddingRight);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
    ctx.textBaseline = "alphabetic";

    const r = el.getBoundingClientRect();
    const cx = containerRect.left, cy = containerRect.top;
    const xBox = r.left - cx + padL;
    const yBox = r.top - cy + padT;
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
            if (w <= boxW) cur = test;
            else { if (cur) out.push(cur); cur = words[i]; }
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
            if (performance.now() - t0 > timeoutMs) return resolve(r || { left: 0, top: 0, width: W, height: H });
            requestAnimationFrame(loop);
        };
        loop();
    });
}
// -----------------------------------------------

const Template2 = ({ imageUrl, text, storeName, roadName, weather, tag, weekday, isCaptured }) => {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    // 텍스트 DOM refs
    const bodyBoxRef = useRef(null); // 흰색 배경
    const topRef = useRef(null);    // 상단 라인
    const nameRef = useRef(null);   // 매장명(줄바꿈)
    const bodyRef = useRef(null);   // 본문(편집)
    const roadRef = useRef(null);   // 하단 주소

    const { editBotText, handleBot } = useTextExtraction(text);

    const safeRoad = (roadName || "").trim();
    const roadToken = safeRoad.split(" ").filter(Boolean)[1] || safeRoad || "";
    const topText = [roadToken, tag, weather, weekday].filter(Boolean).join(" | ");

    // ===== 미리보기(배경 + 메인이미지 cover) =====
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

            // 배경 보라
            ctx.fillStyle = "#6A57FF";
            ctx.fillRect(0, 0, W, H);

            // 전체 화면에 메인 이미지 cover
            drawCoverToRect(ctx, main, 0, 0, W, H);

            try { setFinalImage(cvs.toDataURL("image/png")); }
            catch { setFinalImage(null); }
        })();
        return () => { canceled = true; };
    }, [imageUrl]);

    // ===== 저장용 합성(이미지 + DOM 텍스트) =====
    const exportAsImage = useCallback(async () => {
        try { if (document.fonts?.ready) await document.fonts.ready; } catch {}
        const r = await waitForLayout(rootRef.current);
        const viewW = r?.width || W;
        const viewH = r?.height || H;

        const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
        const cvs = document.createElement("canvas");
        const ctx = cvs.getContext("2d");
        cvs.width = Math.round(W * dpr);
        cvs.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // 좌표는 논리값 유지

        // 0) 보라 배경
        ctx.fillStyle = "#6A57FF";
        ctx.fillRect(0, 0, W, H);

        // 1) 메인 이미지 cover
        const main = await loadImage(imageUrl);
        drawCoverToRect(ctx, main, 0, 0, W, H);

        // 2) 상단 그라데이션
        const gradTop = ctx.createLinearGradient(0, 0, 0, H * 0.5);
        gradTop.addColorStop(0, "rgba(0,0,0,0.80)");
        gradTop.addColorStop(1, "rgba(41,41,41,0.00)");
        ctx.fillStyle = gradTop;
        ctx.fillRect(0, 0, W, H * 0.5);

        // 3) 텍스트: 화면 좌표 → 논리 좌표 스케일 후 렌더
        const sx = W / viewW;
        const sy = H / viewH;
        ctx.save();
        ctx.scale(sx, sy);
        drawTextFromDOM(ctx, topRef.current, r);
        drawTextFromDOM(ctx, nameRef.current, r);
        drawBackgroundFromDOM(ctx, bodyBoxRef.current, r);
        drawTextFromDOM(ctx, bodyRef.current, r);
        drawTextFromDOM(ctx, roadRef.current, r);
        ctx.restore();

        try { return cvs.toDataURL("image/jpeg", 0.92); }
        catch { return cvs.toDataURL("image/png"); }
    }, [imageUrl]);

    // 외부 호출 등록
    useEffect(() => {
        if (!window.__templateExports) window.__templateExports = {};
        window.__templateExports[KEY] = exportAsImage;
        return () => { delete window.__templateExports[KEY]; };
    }, [exportAsImage]);

    // 표시용 줄나눔(상호)
    const formatStoreName = (name = "") => {
        const chunk = 9;
        let out = "";
        for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
        return out.trim();
    };

    return (
        <div
            id="template_intro_4to7_2"
            ref={rootRef}
            className="relative"
            style={{ background: "#6A57FF", width: "100%", aspectRatio: `${W}/${H}`, overflow: "hidden" }}
        >
            {/* 미리보기 레이어 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 2"
                    className="w-full h-full object-cover select-none pointer-events-none"
                    draggable={false}
                />
            ) : (
                <img
                    src="data:image/gif;base64,R0lGODlhAQABAIAAAAUEBA=="
                    alt=""
                    className="w-full h-full opacity-0"
                />
            )}

            {/* 상단 그라데이션 (DOM 오버레이) */}
            <div
                className="absolute top-0 left-0 w-full"
                style={{
                    height: "50%",
                    background: "linear-gradient(180deg, rgba(0, 0, 0, 0.80) 0%, rgba(41, 41, 41, 0.00) 100%)"
                }}
            />

            {/* 중앙 블록 */}
            <div
                className="absolute w-[90%] flex flex-col items-center"
                style={{ top: `${(115 / H) * 100}%`, left: "50%", transform: "translateX(-50%)" }}
            >
                {/* 상단 라인 텍스트 */}
                <p
                    ref={topRef}
                    className="text-white text-center pb-4"
                    style={{
                        fontFamily: "GowunDodum",
                        fontSize: `${33 * (431 / W)}px`,
                        lineHeight: `${84 * (431 / W)}px`,
                    }}
                >
                    {topText}
                </p>

                {/* 매장명(줄바꿈) */}
                <p
                    ref={nameRef}
                    className="text-white text-center"
                    style={{
                        fontFamily: "Pretendard",
                        fontSize: `${80 * (431 / W)}px`,
                        fontWeight: 500,
                        lineHeight: `${100 * (365 / W)}px`,
                        whiteSpace: "pre-line",
                        paddingBottom: `${(80 / H) * 100}%` // vw 금지 → H 기준 %
                    }}
                >
                    {formatStoreName(storeName)}
                </p>

                {/* 본문(contentEditable) */}
                <div
                    ref={bodyBoxRef}
                    className="text-center px-4 flex justify-center"
                    style={{ backgroundColor: "#FFF", width: "fit-content", padding: "0.1px 1px" }}
                >
                    <p
                        ref={bodyRef}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={handleBot}
                        className={`editable-text blinking-cursor text-center relative ${isCaptured ? "no-blinking" : ""}`}
                        style={{
                            color: "#000",
                            fontFamily: "GowunDodum",
                            fontSize: `${36 * (365 / W)}px`,
                            fontWeight: 400,
                            lineHeight: `${42 * (365 / W)}px`,
                            whiteSpace: "pre-line",
                        }}
                        data-html2canvas-ignore={isCaptured ? "true" : "false"}
                    >
                        {editBotText}
                    </p>
                </div>
            </div>

            {/* 하단 주소 */}
            <div
                className="absolute w-full flex justify-center"
                style={{ bottom: `${(90 / H) * 100}%`, left: "50%", transform: "translateX(-50%)" }}
            >
                <p
                    ref={roadRef}
                    className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "rgba(255, 255, 255, 1)",
                        fontFamily: "Pretendard",
                        fontSize: `${48 * (365 / W)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${50 * (365 / W)}px`,
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                    }}
                >
                    {roadName}
                </p>
            </div>

            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template2;
