import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const textRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // const [textWidth, setTextWidth] = useState("7.03%");
    const { editBotText, handleBot } = useTextExtraction(text);

    // useEffect(() => {
    //     const el = textRef.current;
    //     if (!el) return;

    //     const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    //     const totalHeight = el.scrollHeight;
    //     const lines = Math.round(totalHeight / lineHeight);

    //     setTextWidth(lines > 1 ? "11%" : "7.03%");
    // }, [editBotText]);

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        const bgImg = new Image();
        bgImg.src = "/assets/template_back/intro/1to1/ver2/back.png";
        bgImg.crossOrigin = "Anonymous";

        // const cameraImg = new Image();
        // cameraImg.src = "/assets/template_back/intro/1to1/ver2/camera.png";
        // cameraImg.crossOrigin = "Anonymous";

        const frameImg = new Image();
        frameImg.src = "/assets/template_back/intro/1to1/ver2/frame.png";
        frameImg.crossOrigin = "Anonymous";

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
                resizedWidth = Math.round(
                    originalWidth * (targetHeight / originalHeight)
                );
            } else {
                resizedWidth = targetWidth;
                resizedHeight = Math.round(
                    originalHeight * (targetWidth / originalWidth)
                );
            }

            // ✅ 오프스크린 캔버스에서 먼저 리사이즈
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // ✅ 중앙 크롭 좌표 계산
            const cropX = Math.max(
                0,
                Math.round((resizedWidth - targetWidth) / 2)
            );
            const cropY = Math.max(
                0,
                Math.round((resizedHeight - targetHeight) / 2)
            );

            // ✅ 최종 캔버스에 그리기
            canvas.width = targetWidth;
            canvas.height = targetHeight;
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

            // ⬇️ 이후 기존의 선 긋기 및 bgImg, cameraImg 렌더링 코드 추가 ⬇️

            // 카메라 프레임 이미지
            ctx.drawImage(frameImg, 10, 100, 660, 900);

            // 배경 이미지
            ctx.drawImage(bgImg, 453, 0, 571, 1024);

            // 카메라 이미지
            // ctx.drawImage(cameraImg, 35, 139, 127, 82);

            // ✅ 최종 이미지 저장
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);

    return (
        <div
            id="template_intro_1to1_2"
            className="relative"
            style={{
                background: "#2C1E5E",
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 4"
                    className="w-full h-full object-cover"
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 텍스트 오버레이 */}
            <div
                className="absolute"
                style={{
                    top: `${(240 / 1024) * 100}%`, // ✅ 상하 중앙 정렬
                    left: `${(850 / 1024) * 100}%`, //
                    // transform: "translateY(-50%)", //
                }}
            >
                <p
                    className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'GowunDodum', sans-serif",
                        fontSize: `${35 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${68 * (431 / 1024)}px`,
                        letterSpacing: "0.50em",
                        writingMode: "vertical-rl", // ✅ 세로쓰기 (오른쪽에서 왼쪽 방향)
                        textOrientation: "upright", // ✅ 문자를 정상 방향으로 유지
                        whiteSpace: "pre-line",
                    }}
                >
                    {storeName}
                </p>
            </div>

            <div
                className="absolute"
                style={{
                    bottom: `${(62 / 1024) * 100}%`,
                    left: `${(50 / 1024) * 100}%`,
                }}
            >
                <p
                    ref={textRef}
                    contentEditable
                    suppressContentEditableWarning
                    // onInput={handleBot} 입력 첫 글자로 가는 문제
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-left break-keep relative ${
                        isCaptured ? "no-blinking" : ""
                    }`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "DoHyeon",
                        fontSize: `${53 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        lineHeight: `${53 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                        maxWidth: "68vw",
                        paddingBottom: "4vw",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>

                <p
                    className="text-white text-left overflow-hidden text-ellipsis"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'DoHyeon', sans-serif", // ✅ 작은따옴표로 감싸기
                        fontSize: `${34.5 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${42 * (431 / 1024)}px`,
                        paddingLeft: "1vw",
                    }}
                >
                    {roadName}
                </p>
            </div>

            {/* ✅ Canvas (숨김 처리) */}
            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
};

export default Template2;
