import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template1 = ({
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
    const [finalImage, setFinalImage] = useState(null);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)

    const topText =
        roadName.split(" ")[1] +
        " | " +
        tag +
        " | " +
        weather +
        " | " +
        weekday;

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

    const { editBotText, handleBot } = useTextExtraction(text);

    return (
        <div
            id="template_intro_1to1_1"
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

            {/* ✅ 오버레이 (linear-gradient 적용) */}
            <div
                className="absolute top-0 left-0 w-full"
                style={{
                    height: `${(629 / 1024) * 100}%`,
                    background:
                        "linear-gradient(180deg, rgba(28, 28, 28, 0.00) 0%, rgba(0, 0, 0, 0.50) 50.24%, rgba(28, 28, 28, 0.00) 96.34%)",
                }}
            ></div>

            {/* ✅ 텍스트 오버레이 */}
            <div
                className="absolute w-full"
                style={{
                    top: `${(154 / 1024) * 100}%`,
                    left: "50%",
                    transform: "translateX(-50%)",
                }}
            >
                <p
                    className="text-white text-center break-keep pb-4"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Diphylleia",
                        fontSize: `${36 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${42 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                >
                    {topText}
                </p>

                <p
                    className="text-white text-center overflow-hidden text-ellipsis pb-2"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${96 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        lineHeight: `${84 * (431 / 1024)}px`,
                        whiteSpace: "pre-line", // 줄 바꿈 허용
                        wordBreak: "break-word", // 긴 단어가 있을 경우 줄 바꿈
                    }}
                >
                    {formatStoreName(storeName)}
                </p>
                {/* ✅ 흰색 배경 박스 */}
                <div
                    className="text-center max-w-60"
                    style={{
                        // backgroundColor: "#FFF", // ✅ 흰색 배경
                        display: "block", // ✅ display: block으로 변경
                        margin: "0 auto", // ✅ 중앙 정렬
                        // padding: "8px 8px", // ✅ 여백 추가
                        // width: "700px",
                    }}
                >
                    {/* ✅ 텍스트 */}
                    <p
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={handleBot}
                        className={`editable-text blinking-cursor text-center break-keep relative ${
                            isCaptured ? "no-blinking" : ""
                        }`}
                        style={{
                            color: "#000",
                            fontFeatureSettings: "'case' on",
                            fontFamily: "GowunDodum",
                            // fontSize: `${36 * (431 / 1024)}px`,
                            fontSize: `${(36 / 1080) * 100}vw`,
                            fontStyle: "normal",
                            fontWeight: 400,
                            lineHeight: `${42 * (431 / 1024)}px`,
                            whiteSpace: "pre-line",
                            display: "block", // ✅ display: block으로 변경
                            backgroundColor: "#FFF",
                        }}
                        data-html2canvas-ignore={isCaptured ? "true" : "false"}
                    >
                        {editBotText}
                    </p>
                </div>
            </div>

            <div
                className="absolute text-white text-center"
                style={{
                    top: `${(915 / 1024) * 100}%`,
                    left: `${(125 / 1024) * 100}%`,
                    width: `${(829 / 1024) * 100}%`,
                }}
            >
                <p
                    className="text-white text-center overflow-hidden"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "DoHyeon",
                        fontSize: `${34.5 * (431 / 1024)}px`,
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
export default Template1;
