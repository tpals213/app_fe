import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const Template3 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        const topImg = new Image();
        topImg.src = "/assets/template_back/event/1to1/ver2/back_top.png";
        topImg.crossOrigin = "Anonymous";

        const btImg = new Image();
        btImg.src = "/assets/template_back/event/1to1/ver4/back_bottom.png";
        btImg.crossOrigin = "Anonymous";

        const lnImg = new Image();
        lnImg.src = "/assets/template_back/event/1to1/ver4/line.png";
        lnImg.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            const targetWidth = 1024;
            const targetHeight = 1024;

            const originalWidth = img.width;
            const originalHeight = img.height;

            const originalRatio = originalWidth / originalHeight;
            const targetRatio = targetWidth / targetHeight;

            let resizedWidth, resizedHeight;
            if (originalRatio > targetRatio) {
                resizedHeight = targetHeight;
                resizedWidth = Math.round(originalWidth * (targetHeight / originalHeight));
            } else {
                resizedWidth = targetWidth;
                resizedHeight = Math.round(originalHeight * (targetWidth / originalWidth));
            }

            // ✅ 오프스크린 캔버스 생성 후 리사이징
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // ✅ 중앙 크롭
            const cropX = Math.max(0, Math.round((resizedWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((resizedHeight - targetHeight) / 2));

            // ✅ 최종 캔버스에 크롭된 이미지 출력
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,
                0, 0, targetWidth, targetHeight
            );

            // ✅ 상단 배경
            const topWidth = 1024;
            const topHeight = 173;
            ctx.drawImage(topImg, 0, 0, topWidth, topHeight);

            // ✅ 하단 배경
            const btWidth = 1024;
            const btHeight = 490;
            ctx.drawImage(btImg, 0, 534, btWidth, btHeight);


            // ✅ 하단 배경
            const lnWidth = 80;
            const lnHeight = 5;
            ctx.drawImage(lnImg, 57, 766, lnWidth, lnHeight);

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


    return (
        <div
            id="template_event_1to1_4"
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
                        alt="Template 4"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 텍스트 오버레이 */}
            <div
                className="absolute w-[80%] "
                style={{ bottom: `${(365 / 1024) * 80}%`, left: `${(365 / 1024) * 13}%` }}
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text pb-4 blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${78 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 900,
                        lineHeight: `${80 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
            </div>
            <div
                className="absolute w-[70%] "
                style={{ top: `${(365 / 1024) * 225}%`, left: `${(365 / 1024) * 13}%` }}
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${32 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 600,
                        lineHeight: `${36 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>



            {/* ✅ 상하좌우 50px 더 큰 배경 div */}
            <div
                className="absolute w-full"
                style={{ top: `${(365 / 1024) * 12}%`, right: `${(365 / 1024) * 13.5}%` }}
            >
                <p className="text-white text-right break-keep"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${40 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 800,
                        lineHeight: `${48 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        paddingBottom: "0.5vw"
                    }}>
                    {storeName}
                </p>
                <p className="text-white text-right break-keep"
                    style={{
                        color: "rgba(255, 255, 255, 0.80)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${20 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${30 * (365 / 1024)}px`,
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
export default Template3;
