import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)


    // const topText = roadName.split(" ")[1] + " | " + tag + " | " + weather + " | " + weekday;


    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous"; // 크로스 도메인 문제 방지

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            const targetWidth = 1024;
            const targetHeight = 1024;

            // 원본 이미지 크기
            const originalWidth = img.width;
            const originalHeight = img.height;

            const originalRatio = originalWidth / originalHeight;
            const targetRatio = targetWidth / targetHeight;

            let resizedWidth, resizedHeight;
            if (originalRatio > targetRatio) {
                // 가로가 더 긴 경우
                resizedHeight = targetHeight;
                resizedWidth = Math.round(originalWidth * (targetHeight / originalHeight));
            } else {
                // 세로가 더 긴 경우
                resizedWidth = targetWidth;
                resizedHeight = Math.round(originalHeight * (targetWidth / originalWidth));
            }

            // ✅ 오프스크린에서 먼저 리사이징
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // ✅ 중앙 크롭 좌표 계산
            const cropX = Math.max(0, Math.round((resizedWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((resizedHeight - targetHeight) / 2));

            // ✅ 실제 캔버스에 크롭된 이미지 그리기
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,
                0, 0, targetWidth, targetHeight
            );

            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);


    const {
        editTopText,
        editBotText,
        handleTop,
        handleBot
    } = useTextExtraction(text);

    const formatStoreName = (name) => {
        const chunkSize = 9;
        let result = "";
        for (let i = 0; i < name.length; i += chunkSize) {
            result += name.slice(i, i + chunkSize) + "\n";
        }
        return result.trim();
    };


    return (
        <div
            id="template_event_1to1_2"
            className="relative"
            style={{
                background: "#2C1E5E"
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <div className="photo-layer">
                    <img
                        src={finalImage}
                        alt="Template 2"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 오버레이 (linear-gradient 적용) */}
            <div
                className="absolute top-0 left-0 w-full"
                style={{
                    height: `${(636 / 1024) * 100}%`,
                    background: "linear-gradient(180deg, rgba(0, 0, 0, 0.80) 0%, rgba(41, 41, 41, 0.00) 100%)"
                }}
            ></div>

            {/* ✅ 텍스트 오버레이 */}
            <div className="absolute"
                style={{
                    top: `${(365 / 1024) * 28.5}%`,
                    left: `${(365 / 1024) * 26.5}%`,
                    width: "60%",
                    maxWidth: "60%"

                }}>
                <p className="text-white text-left break-keep"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "BlackHanSans",
                        fontSize: `${48 * (365 / 1080)}px`,
                        lineHeight: "normal",
                        whiteSpace: "pre-line",
                        paddingBottom: "2.5vw"
                    }}>
                    {formatStoreName(storeName)}
                </p>
                <div
                    style={{
                        position: "relative",
                        left: `-${(365 / 1024) * 5}%`,
                    }}>
                    <p
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={handleTop}
                        className={`editable-text pb-4 blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                        style={{
                            color: "#FFF",
                            fontFeatureSettings: "'case' on",
                            fontFamily: "Pretendard",
                            fontSize: `${47 * (365 / 1024)}px`,
                            fontStyle: "normal",
                            fontWeight: 600,
                            lineHeight: `${55 * (365 / 1024)}px`,
                            whiteSpace: "pre-line",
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
                            fontSize: `${39.5 * (365 / 1080)}px`,
                            fontStyle: "normal",
                            fontWeight: 400,
                            lineHeight: `${47 * (365 / 1080)}px`,
                            whiteSpace: "pre-line",
                        }}
                        data-html2canvas-ignore={isCaptured ? "true" : "false"}
                    >
                        {editBotText}
                    </p>
                </div>
            </div>

            <div className="absolute w-full"
                style={{ top: `${(365 / 1024) * 234.5}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-white text-center break-keep"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${36 * (365 / 1080)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${50 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                    }}>
                    {roadName}
                </p>
            </div>


            {/* ✅ Canvas (숨김 처리) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

// ✅ default export 추가
export default Template2;
