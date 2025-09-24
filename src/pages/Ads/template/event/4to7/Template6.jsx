import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);

    const wantWidth = 664.6;
    const wantHeight = 1180;

    // ✅ 크롭 영역 (원본 크기 유지)
    const bgWidth = 1024;
    const bgHeight = 1792;

    const imgTop = 330;
    const imgLeft = (bgWidth-wantWidth)/2;
    

    useEffect(() => {
            if (!imageUrl) return;
        
            const img = new Image();
            img.src = imageUrl;
            img.crossOrigin = "Anonymous"; // 크로스 도메인 문제 방지
        
            img.onload = () => {
                const canvas = canvasRef.current;
                const ctx = canvas.getContext("2d");
        
                // ✅ 🎯 캔버스 크기 명시적으로 설정 (중요!)
                canvas.width = bgWidth; 
                canvas.height = bgHeight; 
        
                // 원본 이미지 크기
                const originalWidth = img.width;
                const originalHeight = img.height;
        
                // 목표 크기
                const targetWidth = wantWidth;  // 원하는 가로 크기 (1024)
                const targetHeight = wantHeight;  // 원하는 세로 크기 (1792)
        
                // 목표 비율 계산
                const originalRatio = originalWidth / originalHeight;
                const targetRatio = targetWidth / targetHeight;
        
                let newWidth, newHeight;
                if (originalRatio > targetRatio) {
                    // 원본 가로가 더 길면 → 세로를 기준으로 리사이징
                    newHeight = targetHeight;
                    newWidth = Math.round(originalWidth * (targetHeight / originalHeight));
                } else {
                    // 원본 세로가 더 길면 → 가로를 기준으로 리사이징
                    newWidth = targetWidth;
                    newHeight = Math.round(originalHeight * (targetWidth / originalWidth));
                }
        
                // ✅ 4. `offscreenCanvas`에서 리사이징 수행
                const offscreenCanvas = document.createElement("canvas");
                offscreenCanvas.width = newWidth;
                offscreenCanvas.height = newHeight;
                const offscreenCtx = offscreenCanvas.getContext("2d");
                offscreenCtx.drawImage(img, 0, 0, newWidth, newHeight);
        
                // ✅ 5. 크롭 좌표 계산 (중앙 크롭)
                const cropX = Math.max(0, Math.round((newWidth - targetWidth) / 2));
                const cropY = Math.max(0, Math.round((newHeight - targetHeight) / 2));
        
                // ✅ 6. 최종 위치 계산 (배경 이미지 위에 배치)
                const imgX = imgLeft; // 원하는 가로 위치
                const imgY = imgTop; // 원하는 세로 위치
        
                // ✅ 7. 최종 캔버스에 그리기 (크롭 후 배경 위에 배치)
                ctx.drawImage(
                    offscreenCanvas,
                    cropX, cropY, targetWidth, targetHeight,  // 크롭할 영역
                    imgX, imgY, targetWidth, targetHeight  // 최종 캔버스 배치 위치
                );
        
                // ✅ 최종 이미지 저장
                const finalImageUrl = canvas.toDataURL("image/png");
                setFinalImage(finalImageUrl);
            };
    }, [imageUrl, imgLeft, text]);



    const {
        editTopText,
        editBotText,
        handleTop,
        handleBot
    } = useTextExtraction(text);

    return (
        <div
            id="template_event_4to7_6"
            className="relative"
            style={{
                background: "rgba(24, 63, 46, 1)"
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                 <div className="photo-layer">
                    <img
                        src={finalImage}
                        alt="Template 6"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}


            {/* ✅ 텍스트 오버레이 */}
            <div className="absolute w-[80.5%]"
                style={{ top: `${(638 / 1792) * 9}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "rgba(255, 255, 255, 1)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${35 * (365 / 1024)}px`,
                        lineHeight: `${40 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        whiteSpace: "pre-line",
                        paddingBottom: "1vw"
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
            </div>
            <div 
                className="absolute w-[80.5%]"
                style={{ top: `${(368 / 1792) * 95}%`, left: "50%", transform: "translate(-50%, -50%)" }}
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${100 * (365 / 1024)}px`,
                        lineHeight: `${95 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 900,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div
                className="absolute w-full text-white text-center break-keep left-1/2 transform -translate-x-1/2"
                style={{
                    bottom: `${(638 / 1792) * 16}%`,
                    fontSize: `${45 * (365 / 1024)}px`,
                    lineHeight: `${50 * (365 / 1024)}px`,
                    color: "rgba(255, 255, 255, 1)",
                    fontFeatureSettings: "'case' on",
                    fontFamily: "Pretendard",
                    fontStyle: "normal",
                    fontWeight: 300,
                }}
                >
                <p>
                    {storeName}
                </p>
                <p>
                    {roadName}
                </p>
            </div>


            {/* ✅ Canvas (숨김 처리) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

// ✅ default export 추가
export default Template1;
