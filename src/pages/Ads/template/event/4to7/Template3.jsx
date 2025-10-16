// src/components/.../Template3.jsx
import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const BG_W = 1024;
const BG_H = 1792;
const TARGET_W = 1024; // 메인 이미지 영역
const TARGET_H = 1080;
const IMG_TOP  = 402;
const IMG_LEFT = (BG_W - TARGET_W) / 2;

const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [finalImage, setFinalImage] = useState(null);
  const [scale, setScale] = useState(1); // ★ 루트 폭 기준 스케일

  // ---- 이미지 합성(지금 쓰던 방식 유지) ---------------------------------
  useEffect(() => {
    if (!imageUrl) return;

    const bgImg = new Image();
    bgImg.src = "/assets/template_back/event/4to7/ver3/gray_image.png";
    bgImg.crossOrigin = "anonymous";

    const img = new Image();
    img.src = imageUrl;
    img.crossOrigin = "anonymous";

    let done = 0;
    const ok = () => {
      done += 1;
      if (done < 2) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = BG_W;
      canvas.height = BG_H;

      // 배경 깔기(배경제거 PNG 대비)
      const bgColor = getComputedStyle(rootRef.current).backgroundColor || "#E7E1DC";
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, BG_W, BG_H);

      // 배경 이미지 전체 덮기
      ctx.drawImage(bgImg, 0, 0, BG_W, BG_H);

      // 메인 이미지 object-cover로 지정 영역에 배치
      const iw = img.width, ih = img.height;
      const s = Math.max(TARGET_W / iw, TARGET_H / ih);
      const sw = Math.round(TARGET_W / s);
      const sh = Math.round(TARGET_H / s);
      const sx = Math.max(0, Math.floor((iw - sw) / 2));
      const sy = Math.max(0, Math.floor((ih - sh) / 2));
      ctx.drawImage(img, sx, sy, sw, sh, IMG_LEFT, IMG_TOP, TARGET_W, TARGET_H);

      setFinalImage(canvas.toDataURL("image/png"));
    };

    bgImg.onload = ok; img.onload = ok;
  }, [imageUrl]);

  // ---- ★ 루트 폭 기준 동적 스케일 계산 (px → px*scale) -------------------
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const set = () => setScale(el.clientWidth / BG_W);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ---- 텍스트 추출 --------------------------------------------------------
  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 숫자 px에 스케일 적용
  const spx = (v) => Math.round(v * scale);

  const formatStoreName = (name = "") => {
    const c = 9, out = [];
    for (let i = 0; i < name.length; i += c) out.push(name.slice(i, i + c));
    return out.join("\n");
  };

  return (
    <div
      id="template_event_4to7_3"
      ref={rootRef}
      className="relative"
      style={{
        width: "100%",
        aspectRatio: `${BG_W} / ${BG_H}`, // ★ 화면에서도 4:7 고정
        background: "#E7E1DC",
        overflow: "hidden",
      }}
    >
      {/* 합성 미리보기 */}
      {finalImage ? (
        <img
          src={finalImage}
          alt="Template 3"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-black/60">이미지 로딩 중...</div>
      )}

      {/* ★ 텍스트: 1024×1792 기준 좌표 + 동적 스케일을 직접 적용 */}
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

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template3;
