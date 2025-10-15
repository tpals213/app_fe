import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const WANT_W = 1024;
const WANT_H = 1792;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error("empty src"));
    const img = new Image();
    img.crossOrigin = "anonymous"; // 반드시 src 세팅 전에
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

// 원본을 캔버스에 'cover' 방식으로 채우기 위한 계산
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

// 줄바꿈 지원 텍스트 그리기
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

  const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

  // 핵심: 사진/그라디언트/텍스트를 전부 캔버스에 직접 그려서 하나로 합성
  useEffect(() => {
    let canceled = false;

    (async () => {
      if (!imageUrl) return;

      try {
        const img = await loadImage(imageUrl);
        if (canceled) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        // 1) 캔버스 사이즈
        canvas.width = WANT_W;
        canvas.height = WANT_H;

        // 2) 배경(사진)
        const { dx, dy, drawW, drawH } = coverFit(img.width, img.height, WANT_W, WANT_H);
        ctx.clearRect(0, 0, WANT_W, WANT_H);
        ctx.drawImage(img, dx, dy, drawW, drawH);

        // 3) 상단 그라디언트
        const topH = Math.round(0.4324 * WANT_H); // 기존 43.24%
        const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
        topGrad.addColorStop(0, "rgba(2, 2, 2, 0.40)");
        topGrad.addColorStop(1, "rgba(8, 32, 85, 0.00)");
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, WANT_W, topH);

        // 4) 하단 그라디언트
        const bottomY = Math.round(1450 / 1792 * WANT_H);
        const bottomH = Math.round(0.1908 * WANT_H);
        const bottomGrad = ctx.createLinearGradient(0, bottomY, 0, bottomY + bottomH);
        bottomGrad.addColorStop(0, "rgba(41, 41, 41, 0.00)");
        bottomGrad.addColorStop(1, "rgba(0, 0, 0, 0.40)");
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, bottomY, WANT_W, bottomH);

        // 5) 텍스트(제목/본문)
        // 위치/크기 계산은 기존 DOM 스타일을 그대로 반영
        // 상단 텍스트 블록 기준 좌표
        const textLeft = Math.round((70 / 1024) * WANT_W);
        const textTop = Math.round((160 / 1792) * WANT_H * 0.9); // 기존 코드의 *90% 보정 반영

        // 제목
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.font = `800 ${Math.round(90 * (431 / 1024))}px Pretendard`;
        drawMultilineText(ctx, editTopText, textLeft, textTop, Math.round(95 * (431 / 1024)));

        // 본문 (제목 아래 간격)
        const titleBlockPad = Math.round((4.5 / 100) * WANT_W); // paddingBottom: "4.5vw" 근사
        const titleHeight = Math.round(95 * (431 / 1024)); // 1줄 기준
        const bodyTop = textTop + titleHeight + titleBlockPad;

        ctx.font = `550 ${Math.round(64 * (431 / 1024))}px Pretendard`;
        drawMultilineText(ctx, editBotText, textLeft, bodyTop, Math.round(70 * (431 / 1024)));

        // 6) 하단 점포명/도로명 (중앙 정렬)
        const bottomBlockBottom = Math.round((100 / 1792) * WANT_H);
        const bottomFontSize = Math.round(39 * (431 / 1024));
        const bottomLineH = Math.round(43 * (431 / 1024));
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = `500 ${bottomFontSize}px Pretendard`;

        // 두 줄을 아랫쪽에서부터 쌓기
        const centerX = Math.round(WANT_W / 2);
        const line2Y = WANT_H - bottomBlockBottom; // roadName
        const line1Y = line2Y - bottomLineH; // storeName

        ctx.fillText(String(storeName || ""), centerX, line1Y);
        ctx.fillText(String(roadName || ""), centerX, line2Y);

        // 7) 최종 이미지 (iOS 호환 위해 jpeg 권장)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        if (!canceled) setFinalImage(dataUrl);
      } catch (e) {
        console.error("[Template1] compose error:", e);
        // 실패 시 최소한 배경색 한 장이라도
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
      {/* 합성된 최종 한 장 */}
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

      {/* 편집용 오버레이 (시각적 편집만; 저장은 캔버스에서 처리됨) */}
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

      {/* 캔버스는 숨김 (합성 전용) */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Template1;
