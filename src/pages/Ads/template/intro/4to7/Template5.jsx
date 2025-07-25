import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // const [editText, setEditText] = useState(text);

    // const handleBlur = (e) => setEditText(e.target.innerText);

    // 목표 사이즈 정의
    const wantWidth = 1024;
    const wantHeight = 1190;
    const finalHeight = 1792;

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            // 1. 원본 이미지 크기
            const originalWidth = img.width;
            const originalHeight = img.height;

            // 2. 리사이징 대상 크기
            const targetWidth = wantWidth;
            const targetHeight = wantHeight;
            const canvasHeight = finalHeight;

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

            // 3. 오프스크린에서 리사이징
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // 4. 중앙 크롭
            const cropX = Math.max(0, Math.round((resizedWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((resizedHeight - targetHeight) / 2));

            // 5. 최종 캔버스 설정
            canvas.width = targetWidth;
            canvas.height = canvasHeight;

            // 6. 흰 배경 채우기
            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, targetWidth, canvasHeight);

            // 🔹 배경색 추가!!
            ctx.fillStyle = "#6A57FF";
            ctx.fillRect(0, 0, targetWidth, targetHeight);

            // 7. 이미지 그리기 (위에 배치)
            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,
                0, 0, targetWidth, targetHeight
            );

            // 8. 선 그리기
            const roadNameTop = Math.round(1650 / 1792 * canvasHeight);
            const leftPadding = 200;
            const rightPadding = 200;

            ctx.strokeStyle = "black";
            ctx.lineWidth = 2;

            const roadNameLeft = canvas.width / 2 - ctx.measureText(roadName).width;
            ctx.beginPath();
            ctx.moveTo(0, roadNameTop);
            ctx.lineTo(roadNameLeft - leftPadding, roadNameTop);
            ctx.stroke();

            const roadNameRight = canvas.width / 2 + ctx.measureText(roadName).width;
            ctx.beginPath();
            ctx.moveTo(roadNameRight + rightPadding, roadNameTop);
            ctx.lineTo(canvas.width, roadNameTop);
            ctx.stroke();

            // 9. 결과 저장
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, roadName]);

    const formatRoadName = (name) => {
        if (name.length > 25) {
            return name.slice(0, 25) + "\n" + name.slice(25);
        }
        return name;
    };

    const formatStoreName = (name) => {
        const chunkSize = 9;
        let result = "";
        for (let i = 0; i < name.length; i += chunkSize) {
            result += name.slice(i, i + chunkSize) + "\n";
        }
        return result.trim();
    };

    const {
        editBotText,
        handleBot
    } = useTextExtraction(text);

    return (
        <div id="template_intro_4to7_5" className="relative">
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 5"
                    className="w-full h-full object-cover border-4 border-black"
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            <div className="absolute"
                style={{ top: `${(1260 / 1792) * 100}%`, left: `${(85 / 1024) * 100}%` }}>
                <p className="text-white text-left overflow-hidden text-ellipsis"
                    style={{
                        color: "#000",
                        fontFamily: "Pretendard",
                        fontSize: `${72 * (431 / 1024)}px`,
                        fontWeight: 300,
                        // lineHeight: `${100 * (431 / 1024)}px`,
                    }}>
                    {formatStoreName(storeName)}
                </p>
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-left ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#000",
                        fontFamily: "Pretendard",
                        fontSize: `${40 * (431 / 1024)}px`,
                        fontWeight: 200,
                        lineHeight: `${40 * (431 / 1024)}px`,
                        maxWidth: "75vw",
                        whiteSpace: "pre-line"
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div className="absolute w-full"
                style={{ top: `${(1615 / 1792) * 100}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-center"
                    style={{
                        color: "rgba(0, 0, 0, 0.8)",
                        fontFamily: "Pretendard",
                        fontSize: `${30 * (431 / 1024)}px`,
                        fontWeight: 300,
                        lineHeight: `${50 * (431 / 1024)}px`,
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                    }}>
                    {formatRoadName(roadName)}
                </p>
            </div>

            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template5;
