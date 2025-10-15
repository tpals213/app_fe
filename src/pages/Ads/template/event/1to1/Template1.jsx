import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css";
import "../../../../../styles/templateText.css";
import useTextExtraction from "../../../../../hooks/useTextExtraction";

const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)

    // const topText = roadName.split(" ")[1] + " | " + tag + " | " + weather + " | " + weekday;


    useEffect(() => {
        if (!imageUrl) return;

        const loadImage = (src) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.src = src;
                img.crossOrigin = "Anonymous";
                img.onload = () => resolve(img);
                img.onerror = reject;
            });
        };

        Promise.all([
            loadImage(imageUrl),
            loadImage("/assets/template_back/event/1to1/ver1/hot_icon.png"),
            loadImage("/assets/template_back/event/1to1/ver1/back_top.png"),
            loadImage("/assets/template_back/event/1to1/ver1/back_bottom.png")
        ]).then(([img, hotImg, topImg, btImg]) => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            const targetWidth = 1024;
            const targetHeight = 1024;
            canvas.width = targetWidth;
            canvas.height = targetHeight;

            // 리사이징 및 크롭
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

            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            const cropX = Math.max(0, Math.round((resizedWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((resizedHeight - targetHeight) / 2));

            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,
                0, 0, targetWidth, targetHeight
            );

            // 선 그리기 => 피그마에 없어서 임시 지우기
            // ctx.beginPath();
            // ctx.moveTo(targetWidth * (153 / 1024), targetHeight * (100 / 1024));
            // ctx.lineTo(targetWidth * (874 / 1024), targetHeight * (100 / 1024));
            // ctx.lineWidth = 4;
            // ctx.strokeStyle = "#FFF";
            // ctx.stroke();

            // ctx.beginPath();
            // ctx.moveTo(targetWidth * (153 / 1024), targetHeight * (188 / 1024));
            // ctx.lineTo(targetWidth * (874 / 1024), targetHeight * (188 / 1024));
            // ctx.lineWidth = 4;
            // ctx.strokeStyle = "#FFF";
            // ctx.stroke();

            // 오버레이 요소 그리기 (비율 기반 위치 및 크기)
            const hotX = targetWidth * (699 / 1024);
            const hotY = targetHeight * (636 / 1024);
            const hotW = targetWidth * (234 / 1024);
            const hotH = targetHeight * (234 / 1024);

            const topH = targetHeight * (423 / 1024);
            const btY = targetHeight * (804 / 1024);
            const btH = targetHeight * (220 / 1024);

            ctx.drawImage(hotImg, hotX, hotY, hotW, hotH);
            ctx.drawImage(topImg, 0, 0, targetWidth, topH);
            ctx.drawImage(btImg, 0, btY, targetWidth, btH);

            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        });
    }, [imageUrl, text]);


    // const extractTexts = (text) => {
    //     let topText = "";
    //     let bottomText = "";

    //     // ✅ "제목 :", "내용 :"을 기준으로 나누기
    //     const titleMatch = text.match(/제목\s*:\s*([^내용]*)/);
    //     const contentMatch = text.match(/내용\s*:\s*(.*)/);

    //     if (titleMatch) topText = titleMatch[1].trim(); // ✅ 제목 값만 가져옴
    //     if (contentMatch) bottomText = contentMatch[1].trim(); // ✅ 내용 값만 가져옴

    //     return { topText, bottomText };
    // };

    // const { topText, bottomText } = extractTexts(text);

    // const [editTopText, setEditTopText] = useState(topText)
    // const [editBotText, setEditBotText] = useState(bottomText)

    // const handleTop = (e) => {
    //     setEditTopText(e.target.innerText);
    // };

    // const handleBot = (e) => {
    //     setEditBotText(e.target.innerText);
    // };

    const {
        editTopText,
        editBotText,
        handleTop,
        handleBot
    } = useTextExtraction(text);

    return (
        <div
            id="template_event_1to1_1"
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
                        alt="Template 1"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 텍스트 오버레이 */}
            <div className="absolute w-[77.73%] top-[13.3%] left-1/2 transform -translate-x-1/2">
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${55 * (365 / 1080)}px`,
                        fontStyle: "normal",
                        fontWeight: 600,
                        lineHeight: `${60 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
                {/* </div>


            <div className="absolute w-[77.73%] top-[21%] left-1/2 transform -translate-x-1/2"> */}
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFFB00",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Jalnan2TTF",
                        fontSize: `${76 * (365 / 1080)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${85 * (365 / 1080)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>



            {/* ✅ 상하좌우 50px 더 큰 배경 div */}
            <div className="absolute w-full"
                style={{ top: `${(870 / 1024) * 94}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-white text-center break-keep"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${48 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 600,
                        lineHeight: `${50 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        paddingBottom: "0.5vw"
                    }}>
                    {storeName}
                </p>
                <p className="text-white text-center break-keep"
                    style={{
                        color: "rgba(255, 255, 255, 0.80)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${36 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 300,
                        lineHeight: `${50 * (365 / 1024)}px`,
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
export default Template1;
