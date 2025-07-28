import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template7 = ({
    imageUrl,
    text,
    storeName,
    roadName,
    weather,
    tag,
    weekday,
    isCaptured,
}) => {
    const canvasRef = useRef(null);
    const textRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // const [textWidth, setTextWidth] = useState("7.03%");
    const { editBotText, handleBot } = useTextExtraction(text);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)

    // const topText = roadName.split(" ")[1] + " | " + tag + " | " + weather + " | " + weekday;

    // const [editText, setEditText] = useState(text)

    // const handleBlur = (e) => {
    //     setEditText(e.target.innerText);
    // };

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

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

            // ✅ 오프스크린 캔버스 생성 및 리사이징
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

            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);

    const formatStoreName = (name) => {
        const chunkSize = 11;
        let result = "";
        for (let i = 0; i < name.length; i += chunkSize) {
            result += name.slice(i, i + chunkSize) + "\n";
        }
        return result.trim();
    };

    return (
        <div
            id="template_intro_1to1_7"
            className="relative"
            style={{
                background: "#2C1E5E",
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 7"
                    className="w-full h-full object-cover"
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            <div
                className="absolute top-0 left-0 w-full h-full"
                style={{
                    backgroundImage: `url("/assets/template_back/intro/1to1/ver7/bg.png")`,
                    backgroundRepeat: "no-repeat",
                    // background:
                    //     "linear-gradient(180deg, #000000 0%, #000000 100%)",
                }}
            ></div>

            {/* ✅ 텍스트 오버레이 */}
            <div
                className="absolute pd-2"
                style={{
                    top: `${(834 / 1024) * 100}%`,
                    left: `${(130 / 1024) * 100}%`,
                    width: `${(764 / 1024) * 100}%`,
                }}
            >
                <p
                    className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "#FFFFFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: '"Pretendard", sns-serif',
                        fontSize: `${40 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        lineHeight: `${84 * (431 / 1024)}px`,
                        whiteSpace: "pre-line", // 줄 바꿈 허용
                        wordBreak: "break-word", // 긴 단어가 있을 경우 줄 바꿈
                    }}
                >
                    {formatStoreName(storeName)}
                </p>
            </div>

            <div
                className="absolute"
                style={{
                    top: `${(319 / 1024) * 100}%`,
                    left: `${(143 / 1080) * 100}%`,
                    width: `${(776 / 1080) * 100}%`,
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
                        color: "#fff", // 브라운 느낌의 고기 광고 텍스트 컬러
                        fontFamily: "Pretendard",
                        fontSize: `${26 * (650 / 1080)}px`,
                        fontWeight: 500,
                        fontStyle: "normal",
                        lineHeight: `${50 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                        overflowWrap: "break-word",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div
                className="absolute bottom-5"
                style={{
                    left: `${(143 / 1080) * 100}%`,
                    width: `${(776 / 1080) * 100}%`,
                }}
            >
                <p
                    className="absolute bottom-4 w-full text-center pt-2"
                    style={{
                        color: "#fff",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${26 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        bottom: `${(80 / 1080) * 100}%`,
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
export default Template7;
