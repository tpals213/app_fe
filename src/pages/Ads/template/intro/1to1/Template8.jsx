import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template8 = ({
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
    const { editBotText, handleBot } = useTextExtraction(text);

    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            const CANVAS_SIZE = 1080;
            canvas.width = CANVAS_SIZE;
            canvas.height = CANVAS_SIZE;

            // ✅ 기준 스케일 계산
            const scaleX = CANVAS_SIZE / 1080;
            const scaleY = CANVAS_SIZE / 1080;

            // ✅ 배경 색상 칠하기
            ctx.fillStyle = "#9BC5C4";
            ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

            // ✅ 중앙 기준 좌표 및 크기
            const baseImgW = 626;
            const baseImgH = 694;
            const baseX = (1080 - baseImgW) / 2; // 227
            const baseY = (1080 - baseImgH) / 2; // 193

            const imgX = baseX * scaleX;
            const imgY = baseY * scaleY;
            const imgW = baseImgW * scaleX;
            const imgH = baseImgH * scaleY;

            // ✅ 이미지 크롭 및 리사이즈
            const originalRatio = img.width / img.height;
            const targetRatio = imgW / imgH;

            let resizeW, resizeH;
            if (originalRatio > targetRatio) {
                resizeH = imgH;
                resizeW = img.width * (imgH / img.height);
            } else {
                resizeW = imgW;
                resizeH = img.height * (imgW / img.width);
            }

            // ✅ 오프스크린에서 리사이즈된 이미지 그리기
            const offCanvas = document.createElement("canvas");
            offCanvas.width = resizeW;
            offCanvas.height = resizeH;
            const offCtx = offCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizeW, resizeH);

            const cropX = (resizeW - imgW) / 2;
            const cropY = (resizeH - imgH) / 2;

            ctx.fillStyle = "#2C1E5E";
            ctx.fillRect(imgX, imgY, imgW, imgH);

            ctx.drawImage(
                offCanvas,
                cropX,
                cropY,
                imgW,
                imgH,
                imgX,
                imgY,
                imgW,
                imgH
            );

            // ✅ 꺾쇠도 중앙 이미지 기준으로 그리기
            const offset = 30 * scaleX; // 이미지 바깥으로 밀어낼 거리

            const lineLength = 300 * scaleX;
            const thickness = 30 * scaleX;
            ctx.fillStyle = "white";

            // Top-Left
            // ctx.fillRect(imgX, imgY, lineLength, thickness);
            // ctx.fillRect(imgX, imgY, thickness, lineLength);
            ctx.fillRect(imgX - offset, imgY - offset, lineLength, thickness);
            ctx.fillRect(imgX - offset, imgY - offset, thickness, lineLength);

            ctx.fillRect(
                imgX + imgW + offset - lineLength,
                imgY + imgH + offset - thickness,
                lineLength,
                thickness
            );
            ctx.fillRect(
                imgX + imgW + offset - thickness,
                imgY + imgH + offset - lineLength,
                thickness,
                lineLength
            );

            ctx.strokeStyle = "white";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(0, 110);
            ctx.lineTo(CANVAS_SIZE, 110);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, 984);
            ctx.lineTo(CANVAS_SIZE, 984);
            ctx.stroke();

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
            id="template_intro_1to1_8"
            className="relative"
            style={{
                background: "#2C1E5E",
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <img
                    src={finalImage}
                    alt="Template 8"
                    className="w-full h-full object-cover"
                />
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* 왼쪽 세로 텍스트 */}
            <div
                className="absolute"
                style={{
                    top: "50%", // 세로 중앙 정렬
                    left: `${(116 / 1024) * 100}%`,
                    // left: "calc(150px - 40px)", // 이미지 왼쪽 기준에서 약간 여백
                    transform: "rotate(-90deg) translateX(-50%)",
                    transformOrigin: "left center",
                }}
            >
                <p className="font-bold tracking-wide text-white">FLASH SALE</p>
            </div>

            {/* 오른쪽 세로 텍스트 */}
            <div
                className="absolute"
                style={{
                    top: "40%", // 세로 중앙 정렬
                    left: `${(916 / 1024) * 100}%`,
                    // left: "calc(150px - 40px)", // 이미지 왼쪽 기준에서 약간 여백
                    transform: "translateY(-50%) rotate(90deg) translateX(0%)",
                    transformOrigin: "left center",
                    whiteSpace: "nowrap",
                }}
            >
                <p className="font-bold tracking-wide text-white">FLASH SALE</p>
            </div>

            {/* ✅ 텍스트 오버레이 */}
            <div
                className="absolute left-1/2 transform -translate-x-1/2"
                style={{
                    top: `${(930 / 1080) * 100}%`,
                    // left: `${(130 / 1024) * 100}%`,
                    // width: `${(764 / 1080) * 100}%`,
                }}
            >
                <p
                    className="text-white text-center break-keep px-2"
                    style={{
                        color: "#FFFFFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: '"Pretendard", sns-serif',
                        fontSize: `${36 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        lineHeight: `${84 * (431 / 1024)}px`,
                        whiteSpace: "pre-line", // 줄 바꿈 허용
                        wordBreak: "break-word", // 긴 단어가 있을 경우 줄 바꿈
                        background: "#9BC5C4",
                    }}
                >
                    {formatStoreName(storeName)}
                </p>
            </div>

            <div
                className="absolute w-full flex justify-center"
                style={{
                    top: `${(70 / 1024) * 100}%`,
                    // left: `${(143 / 1080) * 100}%`,
                    // width: `${(776 / 1080) * 100}%`,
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
                        fontSize: `${18 * (650 / 1024)}px`,
                        fontWeight: 700,
                        fontStyle: "normal",
                        lineHeight: `${50 * (431 / 1024)}px`,
                        whiteSpace: "pre-line",
                        overflowWrap: "break-word",
                        background: "#9BC5C4",
                        display: "inline-block",
                        maxWidth: "90%",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div
                className="absolute"
                style={{
                    left: `${(143 / 1080) * 100}%`,
                    width: `${(776 / 1080) * 100}%`,
                }}
            >
                <p
                    className="absolute bottom-1 w-full text-center pt-2"
                    style={{
                        color: "#fff",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${24 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 100,
                        // bottom: `${(80 / 1080) * 100}%`,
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
export default Template8;
