// src/components/.../Template7.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const W = 1024;
const H = 1792;
const KEY = "template_intro_4to7_7";
const BG_COLOR = "#6A57FF";

const BG_URL = "/assets/template_back/intro/4to7/ver7/temp7_grad.png";
const SITE_URL = "/assets/template_back/intro/4to7/ver7/site.png";
const CLOCK_URL = "/assets/template_back/intro/4to7/ver7/clock.png";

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
function drawCoverToRect(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const ir = img.width / img.height;
    const tr = dw / dh;
    let rw, rh;
    if (ir > tr) { rh = dh; rw = img.width * (dh / img.height); }
    else { rw = dw; rh = img.height * (dw / img.width); }
    const off = document.createElement("canvas");
    off.width = Math.round(rw); off.height = Math.round(rh);
    off.getContext("2d").drawImage(img, 0, 0, rw, rh);
    const cx = Math.max(0, Math.round((rw - dw) / 2));
    const cy = Math.max(0, Math.round((rh - dh) / 2));
    ctx.drawImage(off, cx, cy, dw, dh, dx, dy, dw, dh);
}
const px = (v) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0);
function measureWithLetterSpacing(ctx, text, ls) {
    if (!text) return 0;
    const base = ctx.measureText(text).width;
    const val = Number.isFinite(ls) ? ls : 0;
    return base + Math.max(0, text.length - 1) * val;
}
function drawLineWithLetterSpacing(ctx, line, x, y, align, ls) {
    const val = Number.isFinite(ls) ? ls : 0;
    let startX = x;
    if (align === "center" || align === "right") {
        const w = measureWithLetterSpacing(ctx, line, val);
        startX = align === "center" ? x - w / 2 : x - w;
    }
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        ctx.fillText(ch, startX, y);
        startX += ctx.measureText(ch).width + val;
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
    const padT = px(cs.paddingTop), padL = px(cs.paddingLeft), padR = px(cs.paddingRight);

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
            if (performance.now() - t0 > timeoutMs) return resolve(r || { left: 0, top: 0, width: W, height: H });
            requestAnimationFrame(loop);
        };
        loop();
    });
}

// --------------------------------

const Template7 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    // DOM refs
    const roadRef = useRef(null);
    const storeTopRef = useRef(null);
    const bodyRef = useRef(null);
    const siteIconRef = useRef(null);
    const clockIconRef = useRef(null);

    const { editBotText, handleBot } = useTextExtraction(text);

    // ===== 미리보기 (화면과 저장 동일 로직) =====
    useEffect(() => {
        let canceled = false;
        (async () => {
            if (!imageUrl) { setFinalImage(null); return; }
            const [bgImg, mainImg] = await Promise.all([
                loadImage(BG_URL),
                loadImage(imageUrl),
            ]);
            if (canceled) return;

            const cvs = canvasRef.current;
            const ctx = cvs.getContext("2d");
            cvs.width = W; cvs.height = H;

            // 0) 배경 보라 먼저
            ctx.fillStyle = BG_COLOR;
            ctx.fillRect(0, 0, W, H);

            // 1) 메인 사진 cover
            drawCoverToRect(ctx, mainImg, 0, 0, W, H);

            // 2) 오버레이 PNG
            if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

            // 3) 라인
            ctx.beginPath(); ctx.moveTo(467, 1667.17); ctx.lineTo(467 + 477, 1667.17);
            ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

            ctx.beginPath(); ctx.moveTo(944, 569); ctx.lineTo(944, 569 + 1100);
            ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

            ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(80 + 477, 120);
            ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

            ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(80, 120 + 1142);
            ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

            try { setFinalImage(cvs.toDataURL("image/png")); }
            catch { setFinalImage(null); }
        })();
        return () => { canceled = true; };
    }, [imageUrl]);

    // ===== 저장용 합성 =====
    const exportAsImage = useCallback(async () => {
        try { if (document.fonts?.ready) await document.fonts.ready; } catch { }
        const r = await waitForLayout(rootRef.current);
        const viewW = r?.width || W;
        const viewH = r?.height || H;

        const [bgImg, mainImg, siteImg, clockImg] = await Promise.all([
            loadImage(BG_URL),
            loadImage(imageUrl),
            loadImage(SITE_URL),
            loadImage(CLOCK_URL),
        ]);

        const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
        const cvs = document.createElement("canvas");
        const ctx = cvs.getContext("2d");
        cvs.width = Math.round(W * dpr);
        cvs.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // 0) 배경 보라 먼저
        ctx.fillStyle = BG_COLOR;
        ctx.fillRect(0, 0, W, H);

        // 1) 메인 사진
        drawCoverToRect(ctx, mainImg, 0, 0, W, H);

        // 2) 오버레이 BG
        if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

        // 3) 라인
        ctx.beginPath(); ctx.moveTo(467, 1667.17); ctx.lineTo(467 + 477, 1667.17);
        ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

        ctx.beginPath(); ctx.moveTo(944, 569); ctx.lineTo(944, 569 + 1100);
        ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

        ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(80 + 477, 120);
        ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

        ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(80, 120 + 1142);
        ctx.lineWidth = 5; ctx.strokeStyle = "#D9D9D9"; ctx.stroke();

        // 4) DOM 요소 복제 (텍스트)
        const sx = W / viewW;
        const sy = H / viewH;
        ctx.save();
        ctx.scale(sx, sy);
        drawTextFromDOM(ctx, roadRef.current, r);
        drawTextFromDOM(ctx, storeTopRef.current, r);
        drawTextFromDOM(ctx, bodyRef.current, r);
        ctx.restore();

        // 5) 아이콘 크기/위치 정확 매핑
        const drawDomImageAt = (img, el) => {
            if (!img || !el) return;
            const rr = el.getBoundingClientRect();
            const pr = r;
            const cs = getComputedStyle(el);
            // DOM 실제 표시 높이/폭(없으면 rect 사용)
            const cssH = px(cs.height) || rr.height;
            const cssW = px(cs.width) || (cssH * (img.width / img.height));
            const x = rr.left - pr.left;
            const y = rr.top - pr.top;
            ctx.save();
            ctx.scale(sx, sy);
            ctx.drawImage(img, x, y, cssW, cssH);
            ctx.restore();
        };
        drawDomImageAt(siteImg, siteIconRef.current);
        drawDomImageAt(clockImg, clockIconRef.current);

        try { return cvs.toDataURL("image/jpeg", 0.92); }
        catch { return cvs.toDataURL("image/png"); }
    }, [imageUrl]);

    // 외부 호출 등록
    useEffect(() => {
        if (!window.__templateExports) window.__templateExports = {};
        window.__templateExports[KEY] = exportAsImage;
        return () => { delete window.__templateExports[KEY]; };
    }, [exportAsImage]);

    const formatRoadName = (name = "") =>
        name.length > 25 ? name.slice(0, 24) + "\n" + name.slice(24) : name;
    const formatStoreName = (name = "") => {
        const chunk = 9; let out = "";
        for (let i = 0; i < name.length; i += chunk) out += name.slice(i, i + chunk) + "\n";
        return out.trim();
    };

    return (
        <div
            id="template_intro_4to7_7"
            ref={rootRef}
            className="relative"
            style={{ width: "100%", aspectRatio: `${W}/${H}`, background: BG_COLOR, overflow: "hidden" }}
        >
            {/* 미리보기 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 7"
                    className="w-full h-full object-cover select-none pointer-events-none"
                    draggable={false}
                />
            ) : <p>이미지 로딩 중...</p>}

            {/* 하단 주소 (좌측 아이콘 + 텍스트) */}
            <div
                className="absolute w-full"
                style={{ bottom: `${(100 / 1792) * 100}%`, left: `${(138 / 1024) * 100}%` }}
            >
                <div className="flex flex-row items-center">
                    {/* 아이콘은 클래스 대신 height를 명시 → 저장과 화면 동일 */}
                    <img
                        ref={siteIconRef}
                        src={SITE_URL}
                        alt="매장 위치 아이콘"
                        className="relative"
                        style={{
                            height: `${32 * (431 / 1024)}px`,
                            width: "auto",
                            marginRight: "0.75rem",
                            bottom: `${40 * (431 / 1024)}px`,   // ↓ 아래로 8px(논리 배율 적용)
                        }}
                    />

                    <p
                        ref={roadRef}
                        className="text-left overflow-hidden break-keep text-ellipsis"
                        style={{
                            color: "#FFF",
                            fontFamily: "Pretendard",
                            fontSize: `${30 * (431 / 1024)}px`,
                            fontWeight: 700,
                            lineHeight: `${40 * (431 / 1024)}px`,
                            whiteSpace: "pre-wrap",
                            paddingBottom: "7vw",
                        }}
                    >
                        {formatRoadName(roadName)}
                    </p>
                </div>
            </div>

            {/* 우상단 상호 + 본문 */}
            <div
                className="absolute"
                style={{ top: `${(118 / 1792) * 100}%`, right: `${(135 / 1024) * 70}%` }}
            >
                <p
                    ref={storeTopRef}
                    className="text-white text-right overflow-hidden text-ellipsis"
                    style={{
                        color: "#FFF",
                        fontFamily: "Pretendard",
                        fontSize: `${40 * (431 / 1024)}px`,
                        fontWeight: 500,
                        lineHeight: "normal",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        paddingBottom: "1vw",
                    }}
                >
                    {formatStoreName(storeName)}
                </p>

                <p
                    ref={bodyRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-right break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFamily: "Pretendard",
                        fontSize: `${52 * (431 / 1024)}px`,
                        fontWeight: 500,
                        lineHeight: `${70 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                        maxWidth: "65vw",
                        right: `${(138 / 1024) * -20}%`,
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            {/* 숨김 캔버스 */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template7;
