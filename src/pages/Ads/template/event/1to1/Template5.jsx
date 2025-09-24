import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template9 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const textRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    const { editTopText, editBotText, handleTop, handleBot } = useTextExtraction(text);

    // 목표 사이즈 정의
    const wantWidth = 1024;
    const wantHeight = 1024;

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        const boxImg = new Image();
        boxImg.src = "/assets/template_back/event/1to1/ver5/box_and_star.png";
        boxImg.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");
            // 1. 원본 이미지 크기
            const originalWidth = img.width;
            const originalHeight = img.height;

            // 2. 리사이징 대상 크기
            const targetWidth = wantWidth;
            const targetHeight = wantHeight;

            const originalRatio = originalWidth / originalHeight;
            const targetRatio = targetWidth / targetHeight;

            let resizedWidth, resizedHeight;
            if (originalRatio > targetRatio) {
                resizedHeight = targetHeight;
                resizedWidth = Math.round(
                    originalWidth * (targetHeight / originalHeight)
                );
            } else {
                resizedWidth = targetWidth;
                resizedHeight = Math.round(
                    originalHeight * (targetWidth / originalWidth)
                );
            }

            // 3. 오프스크린에서 리사이징
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // 4. 중앙 크롭
            const cropX = Math.max(
                0,
                Math.round((resizedWidth - targetWidth) / 2)
            );
            const cropY = Math.max(
                0,
                Math.round((resizedHeight - targetHeight) / 2)
            );

            // 5. 최종 캔버스 설정
            canvas.width = targetWidth;
            canvas.height = targetHeight;

            // 6. 배경 채우기
            ctx.fillStyle = "#2C1E5E";
            ctx.fillRect(0, 0, targetWidth, targetHeight);

            // 7. 이미지 그리기 (위에 배치)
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

            //템플릿 상자 끼우기
            const boxWidth = 973*(1024/1080);
            const boxHeight = 976*(1024/1080);
            ctx.drawImage(boxImg, 52, 52, boxWidth, boxHeight);

            setFinalImage(canvas.toDataURL("image/png"));
        };
    }, [imageUrl]);

    return (
        <div id="template_event_1to1_5" className="relative">
            {/* ✅ 이미지 출력 */}
            {finalImage ? (
                <div className="photo-layer">
                    <img
                        src={finalImage}
                        alt="Template 5"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}


            {/* ✅ 상호명 (중앙 아래) */}
            <div
                className="absolute text-left"
                style={{
                    bottom: `${(365 / 1024) * 14.5}%`,
                    right: `${(365 / 1024) * 13}%`,
                    width: `${(329 / 1080) * 100}%`,
                }}
            >
                <p
                    className="font-bold"
                    style={{
                        color: "#9BC5C4",
                        fontFamily: "Inter",
                        fontweight: 600,
                        fontSize: `${30 * (365 / 1024)}px`,
                        lineHeight: `${30 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        textAlign: "center"
                    }}
                >
                    {storeName}
                </p>
                </div>

            {/* 멘트 */}
            <div
                className="absolute "
                style={{
                    top: `${(365 / 1024) * 211}%`,
                    left: `${(365 / 1024) * 23}%`,
                    textAlign: "left",
                    width: "53%"
                }}
            >
                <p
                    ref={textRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor ${
                        isCaptured ? "no-blinking" : ""
                    }`}
                    style={{
                        color: "#9BC5C4",
                        fontFamily: "Pretendard",
                        fontSize: `${30 * (365 / 1080)}px`,
                        fontWeight: 700,
                        lineHeight: `${35 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                        wordBreak: "keep-all",
                        paddingBottom: "1vw"
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
                <p
                    ref={textRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor ${
                        isCaptured ? "no-blinking" : ""
                    }`}
                    style={{
                        color: "#9BC5C4",
                        fontFamily: "Pretendard",
                        fontSize: `${24 * (365 / 1080)}px`,
                        fontWeight: 500,
                        lineHeight: `${29 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                        wordBreak: "keep-all",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>



            <div
                className="absolute"
                style={{
                    top: `${(365 / 1080) * 19}%`,
                    left: `${(365 / 1080) * 19}%`,
                    maxWidth: "70%",
                    textAlign: "right",
                }}
            >
                <p
                    style={{
                        color: "#9BC5C4",
                        fontFamily: "Pretendard",
                        fontSize: `${30 * (365 / 1024)}px`,
                        lineHeight: `${30 * (365 / 1080)}px`,
                        fontWeight: "600",
                        whiteSpace: "pre-line",
                        wordBreak: "keep-all",
                    }}
                >
                    {storeName}
                </p>
            </div>

            <div
                className="absolute"
                style={{
                    top: `${(365 / 1080) *18.5}%`,
                    right: `${(365 / 1080) *21}%`,
                    maxWidth: "70%",
                    textAlign: "right",
                }}
            >
                <p
                    style={{
                        color: "#9BC5C4",
                        fontFamily: "Pretendard",
                        fontSize: `${24 * (365 / 1080)}px`,
                        lineHeight: `${30 * (365 / 1080)}px`,
                        fontWeight: "500",
                        whiteSpace: "pre-line",
                        wordBreak: "keep-all",
                    }}
                >
                    {roadName}
                </p>
            </div>

            {/* ✅ 숨김 캔버스 */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template9;
