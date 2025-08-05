import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template5 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const textRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    const { editBotText, handleBot } = useTextExtraction(text);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)

    // const topText = roadName.split(" ")[1] + " | " + tag + " | " + weather + " | " + weekday;

    // const [editText, setEditText] = useState(text)

    // const handleBlur = (e) => {
    //     setEditText(e.target.innerText);
    // };

    const formatStoreName = (name) => {
        const chunkSize = 11;
        let result = "";
        for (let i = 0; i < name.length; i += chunkSize) {
            result += name.slice(i, i + chunkSize) + "\n";
        }
        return result.trim();
    };

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        const blueImg = new Image();
        blueImg.src = "/assets/template_back/intro/1to1/ver5/blue.png";
        blueImg.crossOrigin = "Anonymous";

        const bubbleImg = new Image();
        bubbleImg.src = "/assets/template_back/intro/1to1/ver5/bubble.png";
        bubbleImg.crossOrigin = "Anonymous";

        let loadedCount = 0;
        const totalImages = 3;

        const checkAllLoadedAndDraw = () => {
            if (loadedCount === totalImages) {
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

                // ✅ 오프스크린 캔버스 생성
                const offscreenCanvas = document.createElement("canvas");
                offscreenCanvas.width = resizedWidth;
                offscreenCanvas.height = resizedHeight;
                const offCtx = offscreenCanvas.getContext("2d");
                offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

                // ✅ 중앙 크롭 위치 계산
                const cropX = Math.max(
                    0,
                    Math.floor((resizedWidth - targetWidth) / 2)
                );
                const cropY = Math.max(
                    0,
                    Math.floor((resizedHeight - targetHeight) / 2)
                );

                // ✅ 최종 캔버스 그리기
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

                // 그라데이션
                const gradient = ctx.createLinearGradient(
                    0,
                    0,
                    0,
                    targetHeight * 0.32
                );
                gradient.addColorStop(0, "rgba(0, 0, 0, 0.8)");
                gradient.addColorStop(1, "rgba(41, 41, 41, 0)");
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, targetWidth, targetHeight * 0.32);

                ctx.drawImage(bubbleImg, 122, 512, 447, 427);

                const scale = 1;
                const w = blueImg.naturalWidth * scale;
                const h = blueImg.naturalHeight * scale;
                ctx.drawImage(blueImg, targetWidth - w, 0, w, h);
                setFinalImage(canvas.toDataURL("image/png"));
            }
        };

        img.onload = () => {
            loadedCount++;
            checkAllLoadedAndDraw();
        };
        blueImg.onload = () => {
            loadedCount++;
            checkAllLoadedAndDraw();
        };
        bubbleImg.onload = () => {
            loadedCount++;
            checkAllLoadedAndDraw();
        };

        //     const finalImageUrl = canvas.toDataURL("image/png");
        //     setFinalImage(finalImageUrl);
        // };
    }, [imageUrl, text]);

    return (
        <div
            id="template_intro_1to1_5"
            className="relative"
            style={{
                background: "#2C1E5E",
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 5"
                    className="w-full h-full object-cover"
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* <div
                className="absolute top-0 left-0 w-full"
                style={{
                    height: `${(327 / 1024) * 100}%`,
                    background:
                        "linear-gradient(to bottom, rgba(0, 0, 0, 0.8), rgba(41, 41, 41, 0))",
                }}
            ></div> */}

            {/* ✅ 텍스트 오버레이 */}
            <div className="absolute text-white text-left top-[7.7%] left-[9.4%] w-[80%]">
                <p
                    className="text-white text-left break-keep pb-8"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${76 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        lineHeight: "normal",
                        whiteSpace: "pre-line", //
                    }}
                >
                    {formatStoreName(storeName)}
                </p>
            </div>

            <div
                className="absolute text-white text-center"
                style={{
                    top: `${(740 / 1080) * 100}%`,
                    left: `${(201 / 1080) * 100}%`,
                    width: `${(330 / 1080) * 100}%`,
                }}
            >
                <p
                    ref={textRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${
                        isCaptured ? "no-blinking" : ""
                    }`}
                    style={{
                        color: "#5697D8",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Montserrat",
                        fontSize: `${25 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: "normal",
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div
                className="absolute text-white text-center w-full"
                style={{
                    top: `${(926 / 1024) * 100}%`,
                    left: "50%",
                    transform: "translateX(-50%)",
                }}
            >
                <p
                    className="text-white text-center overflow-hidden"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'DoHyeon', sans-serif", // ✅ 작은따옴표로 감싸기
                        fontSize: `${32.5 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${42 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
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

// ✅ default export 추가
export default Template5;
