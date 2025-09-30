import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    // ✅ 캔버스 출력 크기 (픽셀 고정)
    const wantWidth = 1024;
    const wantHeight = 1792;

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous"; // 크로스 도메인 문제 방지

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            // ✅ 캔버스 크기 명시
            canvas.width = wantWidth;
            canvas.height = wantHeight;

            const originalWidth = img.width;
            const originalHeight = img.height;

            const targetWidth = wantWidth;
            const targetHeight = wantHeight;

            const originalRatio = originalWidth / originalHeight;
            const targetRatio = targetWidth / targetHeight;

            let newWidth, newHeight;
            if (originalRatio > targetRatio) {
                newHeight = targetHeight;
                newWidth = Math.round(originalWidth * (targetHeight / originalHeight));
            } else {
                newWidth = targetWidth;
                newHeight = Math.round(originalHeight * (targetWidth / originalWidth));
            }

            // ✅ 리사이즈: 오프스크린 캔버스
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = newWidth;
            offscreenCanvas.height = newHeight;
            const offscreenCtx = offscreenCanvas.getContext("2d");
            offscreenCtx.drawImage(img, 0, 0, newWidth, newHeight);

            // ✅ 중앙 크롭
            const cropX = Math.max(0, Math.round((newWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((newHeight - targetHeight) / 2));

            // ✅ 최종 드로우
            ctx.drawImage(
                offscreenCanvas,
                cropX,
                cropY,
                targetWidth,
                targetHeight,
                0,
                0,
                targetWidth,
                targetHeight
            );

            // 데코 선 2개 (원래 코드 유지)
            ctx.beginPath();
            ctx.moveTo(267, 314);
            ctx.lineTo(267 + 512, 314);
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#FFFFFF";
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(267, 504);
            ctx.lineTo(267 + 512, 504);
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#FFFFFF";
            ctx.stroke();

            // ✅ 최종 이미지(배경) dataURL
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, roadName]);

    const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

    return (
        <div
            id="template_event_4to7_5"
            className="relative"
            data-capture-root
            style={{
                background: "#6A57FF",
                width: "1024px",  // 좌표 정확도를 위해 픽셀 고정
                height: "1792px",
            }}
        >
            {/* ✅ 레이어: 배경 이미지 */}
            <div className="photo-layer w-full h-full" data-capture-layer data-z="0">
                {finalImage ? (
                    <img src={finalImage} alt="Template 5" className="w-full h-full object-cover" />
                ) : (
                    <p>이미지 로딩 중...</p>
                )}
            </div>

            {/* ✅ 레이어: 상단 그라데이션 */}
            <div
                className="absolute top-0 left-0 w-[100%] h-[43.24%]"
                data-capture-layer
                data-z="10"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(0, 0, 0, 0.80) 0%, rgba(41, 41, 41, 0.00) 100%)",
                }}
            ></div>

            {/* ✅ 레이어: 하단 그라데이션 */}
            <div
                className="absolute top-[77.51%] left-0 w-[100%] h-[22.48%]"
                data-capture-layer
                data-z="10"
                style={{
                    background:
                        "linear-gradient(0deg, rgba(0, 0, 0, 0.80) 0%, rgba(41, 41, 41, 0.00) 100%)",
                }}
            ></div>

            {/* ✅ 레이어: 텍스트(상단) */}
            <div
                className="absolute h-[9.5%] w-[70%] text-white text-center top-[18%] left-1/2 transform -translate-x-1/2 flex items-center justify-center"
                data-capture-layer
                data-z="20"
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""
                        }`}
                    style={{
                        color: "rgba(215, 215, 215, 1)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${63 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 800,
                        lineHeight: `${66 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                >
                    {editTopText}
                </p>
            </div>

            {/* ✅ 레이어: 텍스트(중앙) */}
            <div
                className="absolute h-[30%] w-[70%] text-white text-center top-[30.2%] left-1/2 transform -translate-x-1/2"
                data-capture-layer
                data-z="20"
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""
                        }`}
                    style={{
                        color: "rgba(255, 255, 255, 1)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${35 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${40 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                >
                    {editBotText}
                </p>
            </div>

            {/* ✅ 레이어: 상호명 */}
            <div
                className="absolute h-[10.9%] text-white text-center left-1/2 transform -translate-x-1/2"
                data-capture-layer
                data-z="25"
                style={{ top: `${(638 / 1792) * 29}%` }}
            >
                <p
                    className="text-white text-left break-keep pb-12"
                    style={{
                        color: "rgba(215, 215, 215, 1)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "BMYEONSUNG",
                        fontSize: `${63 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        lineHeight: `${66 * (365 / 1024)}px`,
                    }}
                >
                    {storeName}
                </p>
            </div>

            {/* ✅ 레이어: 도로명 */}
            <div
                className="absolute top-[92.7%] w-[80%] text-white text-center left-1/2 transform -translate-x-1/2"
                data-capture-layer
                data-z="25"
            >
                <p
                    className="text-white text-center break-keep pb-12"
                    style={{
                        color: "rgba(255, 255, 255, 0.8)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${37 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${50 * (365 / 1024)}px`,
                    }}
                >
                    {roadName}
                </p>
            </div>

            {/* ✅ Canvas (숨김) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template5;
