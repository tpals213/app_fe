// src/components/.../Template4.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const KEY = "template_intro_4to7_4";

// ---------- utils ----------
function loadImage(src) {
    return new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        try { img.crossOrigin = "anonymous"; } catch {}
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src; // crossOrigin → src
    });
}
// cover 중앙 크롭 (dw×dh 프레임)
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const ir = img.width / img.height;
    const tr = dw / dh;
    let rw, rh;
    if (ir > tr) { rh = dh; rw = img.width * (dh / img.height); }
    else        { rw = dw; rh = img.height * (dw / img.width); }
    const off = document.createElement("canvas");
    off.width = Math.round(rw); off.height = Math.round(rh);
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
    const padL = px(cs.paddingLeft), padR = px(cs.paddingRight);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
    ctx.textBaseline = "alphabetic";

    const r = el.getBoundingClientRect();
    const cx = containerRect.left, cy = containerRect.top;
    const xBox = r.left - cx + padL;
    const yBox = r.top  - cy + padT;
    const boxW = Math.max(0, r.width - padL - padR);

    const xLeft = xBox;
    const xCenter = xBox + boxW / 2;
    const xRight = xBox + boxW;

    const m = ctx.measureText("Mg");
    const ascent = m.actualBoundingBoxAscent || fs * 0.8;
    let y = yBox + ascent;

    const lines = String(text).split(/\n/).flatMap(raw => {
        // 공백 기준 줄바꿈(영문/숫자 대비). 한글은 단어 단위가 크지 않아도 안전.
        const words = raw.split(" ");
        let cur = "", out = [];
        for (let i = 0; i < words.length; i++) {
            const test = cur ? cur + " " + words[i] : words[i];
            const w = measureWithLetterSpacing(ctx, test, letterSpacing);
            if (w <= boxW) cur = test; else { if (cur) out.push(cur); cur = words[i]; }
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
            if (performance.now() - t0 > timeoutMs) return resolve(r || { left:0, top:0, width:W, height:H });
            requestAnimationFrame(loop);
        };
        loop();
    });
}
// --------------------------------

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    // 텍스트 DOM refs
    const storeRef = useRef(null);   // 큰 상호(위쪽)
    const bodyRef  = useRef(null);   // 본문
    const roadRef  = useRef(null);   // 하단 주소

    const { editBotText, handleBot } = useTextExtraction(text);

    // ===== 미리보기(보라 배경 + 메인 이미지 cover) =====
    useEffect(() => {
        let canceled = false;
        (async () => {
            if (!imageUrl) { setFinalImage(null); return; }
            const main = await loadImage(imageUrl);
            if (canceled) return;

            const cvs = canvasRef.current;
            const ctx = cvs.getContext("2d");
            cvs.width = W; cvs.height = H;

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
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // DPR만 적용(좌표는 논리값)

        // 0) 보라 배경
        ctx.fillStyle = "#6A57FF";
        ctx.fillRect(0, 0, W, H);

        // 1) 메인 이미지 cover
        const main = await loadImage(imageUrl);
        drawCoverToRect(ctx, main, 0, 0, W, H);

        // 2) (원래 DOM 그라데이션은 CSS로 오버레이됨. 저장 이미지에는 생략하거나, 캔버스에 그리고 싶으면 아래 주석 참고)
        // 상단 그라데이션(선택)
        // const gradTop = ctx.createLinearGradient(0, 0, 0, H * 0.5052);
        // gradTop.addColorStop(0, "rgba(2,2,2,0.40)");
        // gradTop.addColorStop(1, "rgba(8,32,85,0.00)");
        // ctx.fillStyle = gradTop;
        // ctx.fillRect(0, 0, W, H * 0.5052);

        // 하단 그라데이션(선택)
        // const gradBottom = ctx.createLinearGradient(0, H * 0.834, 0, H);
        // gradBottom.addColorStop(0, "rgba(41,41,41,0.00)");
        // gradBottom.addColorStop(1, "rgba(0,0,0,0.40)");
        // ctx.fillStyle = gradBottom;
        // ctx.fillRect(0, H * 0.834, W, H * 0.1669);

        // 3) 텍스트: 화면 좌표 → 논리 좌표 스케일 후 캔버스에 렌더
        const sx = W / viewW;
        const sy = H / viewH;
        ctx.save();
        ctx.scale(sx, sy);
        drawTextFromDOM(ctx, storeRef.current, r);
        drawTextFromDOM(ctx, bodyRef.current,  r);
        drawTextFromDOM(ctx, roadRef.current,  r);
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
            id="template_intro_4to7_4"
            ref={rootRef}
            className="relative"
            style={{ background:"#6A57FF", width:"100%", aspectRatio:`${W}/${H}`, overflow:"hidden" }}
        >
            {/* 미리보기 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 4"
                    className="w-full h-full object-cover select-none pointer-events-none"
                    draggable={false}
                />
            ) : <p>이미지 로딩 중...</p>}

            {/* 상단 그라데이션 (DOM 오버레이) */}
            <div
                className="absolute top-0 left-0 w-full"
                style={{
                    height: "50.52%",
                    background: "linear-gradient(180deg, rgba(2, 2, 2, 0.40) 0%, rgba(8, 32, 85, 0.00) 100%)"
                }}
            />

            {/* 하단 그라데이션 (DOM 오버레이) */}
            <div
                className="absolute left-0 w-full"
                style={{
                    top: "83.4%",
                    height: "16.69%",
                    background: "linear-gradient(180deg, rgba(41, 41, 41, 0.00) 0%, rgba(0, 0, 0, 0.40) 100%)"
                }}
            />

            {/* 텍스트 오버레이 */}
            <div
                className="absolute w-[70%]"
                style={{ top: `${(225 / H) * 100}%`, left: `${(84 / W) * 100}%` }}
            >
                {/* 상호(큰 글씨, 줄바꿈) */}
                <p
                    ref={storeRef}
                    className="text-left break-keep"
                    style={{
                        color:"#FFF",
                        fontFamily:"Pretendard",
                        fontSize:`${99 * (431 / 1024)}px`,
                        fontWeight:800,
                        lineHeight:`${120 * (431 / 1024)}px`,
                        paddingBottom:"6vw",
                        whiteSpace:"pre-line"
                    }}
                >
                    {formatStoreName(storeName)}
                </p>

                {/* 본문(contentEditable) */}
                <p
                    ref={bodyRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color:"#FFF",
                        fontFamily:"Pretendard",
                        fontSize:`${76 * (431 / 1024)}px`,
                        fontWeight:600,
                        lineHeight:`${84 * (431 / 1024)}px`,
                        whiteSpace:"pre-line"
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            {/* 하단 주소 */}
            <div
                className="absolute w-full"
                style={{ bottom: `${(130 / H) * 100}%`, left:"50%", transform:"translateX(-50%)" }}
            >
                <p
                    ref={roadRef}
                    className="text-center break-keep"
                    style={{
                        color:"#FFF",
                        fontFamily:"Pretendard",
                        fontSize:`${45 * (431 / 1024)}px`,
                        fontWeight:400,
                        lineHeight:`${50 * (431 / 1024)}px`,
                        whiteSpace:"pre-wrap",
                        wordBreak:"break-word"
                    }}
                >
                    {roadName}
                </p>
            </div>

            <canvas ref={canvasRef} style={{ display:"none" }} />
        </div>
    );
};

export default Template4;
