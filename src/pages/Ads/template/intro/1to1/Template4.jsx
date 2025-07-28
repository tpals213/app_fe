import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";
import "../../../../../styles/templateText.css";

const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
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
        bgImg.crossOrigin = "Anonymous";

        // const cameraImg = new Image();
        // cameraImg.src = "/assets/template_back/intro/1to1/ver2/camera.png";
        // cameraImg.crossOrigin = "Anonymous";

        const frameImg = new Image();
        // frameImg.src = "/assets/template_back/intro/1to1/ver4/frame.png";
        frameImg.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            const canvasWidth = 1080;
            const canvasHeight = 1080;
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;

            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);

            const archWidth = (585 / 1080) * canvasWidth;
            const archHeight = (735.97 / 1080) * canvasHeight;
            const archX = (canvasWidth - archWidth) / 2;
            const archY = (203 / 1080) * canvasHeight;

            const imgRatio = img.width / img.height;
            const archRatio = archWidth / archHeight;

            let cropWidth, cropHeight, cropX, cropY;

            if (imgRatio > archRatio) {
                // 이미지가 가로로 더 길다 → 좌우를 잘라야 함
                cropHeight = img.height;
                cropWidth = cropHeight * archRatio;
                cropX = (img.width - cropWidth) / 2;
                cropY = 0;
            } else {
                // 이미지가 세로로 더 길다 → 상하를 잘라야 함
                cropWidth = img.width;
                cropHeight = cropWidth / archRatio;
                cropX = 0;
                cropY = (img.height - cropHeight) / 2;
            }

            // ✅ 오프스크린 캔버스 생성 후 자른 이미지 먼저 준비
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = cropWidth;
            offscreenCanvas.height = cropHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(
                img,
                cropX,
                cropY,
                cropWidth,
                cropHeight,
                0,
                0,
                cropWidth,
                cropHeight
            );

            // 아치형 마스킹
            ctx.save();
            ctx.beginPath();
            const radius = archWidth / 2;
            ctx.arc(archX + radius, archY + radius, radius, Math.PI, 0, false);
            ctx.lineTo(archX + archWidth, archY + archHeight);
            ctx.lineTo(archX, archY + archHeight);
            ctx.closePath();
            ctx.clip();

            ctx.fillStyle = "#2C1E5E";
            ctx.fill();

            ctx.drawImage(
                offscreenCanvas,
                0,
                0,
                cropWidth,
                cropHeight,
                archX,
                archY,
                archWidth,
                archHeight
            );

            ctx.restore();

            // 배경 이미지
            ctx.drawImage(
                bgImg,
                (453 / 1080) * canvasWidth, // x 위치
                0, // y 위치
                (571 / 1080) * canvasWidth, // 너비
                (1080 / 1080) * canvasHeight // 높이
            );

            // 원 그리기
            const spotRadius = 89.5;
            const spotCenterX = canvasWidth - spotRadius - 200; // 오른쪽에서 30px 여백
            const spotCenterY = spotRadius + 300;

            ctx.beginPath();
            ctx.arc(spotCenterX, spotCenterY, spotRadius, 0, 2 * Math.PI);
            ctx.fillStyle = "#8A6336";
            ctx.fill();
            ctx.strokeStyle = "#333";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = "white";
            ctx.font = "30px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            const lines = ["Special", "Spot"];
            const lineHeight = 40;
            lines.forEach((line, i) => {
                ctx.fillText(line, spotCenterX, spotCenterY + (i - 0.5) * lineHeight);
            });

            // ✅ 최종 이미지 저장
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);

    return (
        <div id="template_intro_1to1_4" className="relative">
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
                    top: `${(964 / 1080) * 100}%`, //
                    left: `${(100 / 1080) * 100}%`, //
                    width: `${(880 / 1080) * 100}%`,
                    textAlign: "center",
                }}
            >
                <p
                    className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "#000",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'Pretendard', sans-serif",
                        fontSize: `${(40 / 1080) * 100}vw`,
                        // fontSize: "40px",
                        fontStyle: "ExtraBold",
                        fontWeight: 800,
                        lineHeight: `${100 * (47 / 1080)}vw`,
                        whiteSpace: "pre-line",
                    }}
                >
                    {storeName}
                </p>
            </div>

            <div
                className="absolute"
                style={{
                    top: `${(43 / 1080) * 100}%`,
                    left: `${(91 / 1080) * 100}%`,
                    width: `${(785 / 1080) * 100}%`,
                }}
            >
                <p
                    ref={textRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-left break-keep relative ${
                        isCaptured ? "no-blinking" : ""
                    }`}
                    style={{
                        direction: "ltr",
                        color: "#787878",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontWeight: 900,
                        fontSize: `${52 * (431 / 1080)}px`,
                        fontStyle: "nomal",
                        lineHeight: `${68 * (431 / 1080)}px`,
                        whiteSpace: "pre-line",
                        // maxWidth: "68vw",
                        // paddingBottom: "4vw",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div
                className="absolute"
                style={{
                    // bottom: `${(289 / 1080) * 100}%`,
                    left: `${(60 / 1080) * 100}%`,
                    width: `${(750 / 1080) * 100}%`,
                    transform: "rotate(-90deg)",
                    transformOrigin: "top left",
                    // width: "750px",
                    // height: "36px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <p
                    className="text-white text-left overflow-hidden text-ellipsis"
                    style={{
                        color: "#000",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'Pretendard', sans-serif", // ✅ 작은따옴표로 감싸기
                        fontSize: `${(22 / 1080) * 100}vw`,
                        fontStyle: "normal",
                        fontWeight: "500",
                        lineHeight: `${(36 / 1080) * 100}vw`,
                        // transform: "rotate(-90deg)",
                        // writingMode: "vertical-rl", // ✅ 세로쓰기 (오른쪽에서 왼쪽 방향)
                        // textOrientation: "upright", // ✅ 문자를 정상 방향으로 유지
                        whiteSpace: "nowrap",
                        // alignItems: "center",
                        // justifyContent: "center",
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

export default Template4;
