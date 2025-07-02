import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"


const Template1 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)
    const wantWidth = 1024;
    const wantHeight = 1024;

    // const topText = roadName.split(" ")[1] + " | " + tag + " | " + weather + " | " + weekday;


    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        const hotImg = new Image();
        hotImg.src = "/assets/template_back/event/1to1/ver1/hot_icon.png";
        hotImg.crossOrigin = "Anonymous";

        const topImg = new Image();
        topImg.src = "/assets/template_back/event/1to1/ver1/back_top.png";
        topImg.crossOrigin = "Anonymous";

        const btImg = new Image();
        btImg.src = "/assets/template_back/event/1to1/ver1/back_bottom.png";
        btImg.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            // ✅ 캔버스 크기 설정 (정사각형)
            const targetWidth = 1024;
            const targetHeight = 1024;
            canvas.width = targetWidth;
            canvas.height = targetHeight;

            // 원본 비율 계산
            const originalWidth = img.width;
            const originalHeight = img.height;
            const originalRatio = originalWidth / originalHeight;
            const targetRatio = targetWidth / targetHeight;

            let resizedWidth, resizedHeight;
            if (originalRatio > targetRatio) {
                // 가로가 더 김
                resizedHeight = targetHeight;
                resizedWidth = Math.round(originalWidth * (targetHeight / originalHeight));
            } else {
                resizedWidth = targetWidth;
                resizedHeight = Math.round(originalHeight * (targetWidth / originalWidth));
            }

            // ✅ 오프스크린에서 먼저 리사이징
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // ✅ 중앙에서 정확히 크롭
            const cropX = Math.max(0, Math.round((resizedWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((resizedHeight - targetHeight) / 2));

            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,
                0, 0, targetWidth, targetHeight
            );

            // ✅ 선 긋기
            ctx.beginPath();
            ctx.moveTo(153, 100);
            ctx.lineTo(153 + 721, 100);
            ctx.lineWidth = 4;
            ctx.strokeStyle = "#FFF";
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(153, 188);
            ctx.lineTo(153 + 721, 188);
            ctx.lineWidth = 4;
            ctx.strokeStyle = "#FFF";
            ctx.stroke();

            // ✅ 오버레이 요소 그리기
            ctx.drawImage(hotImg, 647, 710, 211, 211);
            ctx.drawImage(topImg, 0, 0, 1024, 423);
            ctx.drawImage(btImg, 0, 804, 1024, 220);

            // ✅ 최종 이미지 저장
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);


    const extractTexts = (text) => {
        let topText = "";
        let bottomText = "";

        // ✅ "제목 :", "내용 :"을 기준으로 나누기
        const titleMatch = text.match(/제목\s*:\s*([^내용]*)/);
        const contentMatch = text.match(/내용\s*:\s*(.*)/);

        if (titleMatch) topText = titleMatch[1].trim(); // ✅ 제목 값만 가져옴
        if (contentMatch) bottomText = contentMatch[1].trim(); // ✅ 내용 값만 가져옴

        return { topText, bottomText };
    };

    const { topText, bottomText } = extractTexts(text);

    const [editTopText, setEditTopText] = useState(topText)
    const [editBotText, setEditBotText] = useState(bottomText)

    const handleTop = (e) => {
        setEditTopText(e.target.innerText);
    };

    const handleBot = (e) => {
        setEditBotText(e.target.innerText);
    };


    return (
        <div id="template_event_1to1_1" className="relative">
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
            <div className="absolute w-[77.73%] top-[11.09%] left-1/2 transform -translate-x-1/2">
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${55 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 700,
                        lineHeight: `${60 * (431 / 1024)}px`,
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
            </div>


            <div className="absolute w-[77.73%] top-[24.56%] left-1/2 transform -translate-x-1/2">
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFFB00",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${78 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 700,
                        lineHeight: `${80 * (431 / 1024)}px`,
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>



            {/* ✅ 상하좌우 50px 더 큰 배경 div */}
            <div className="absolute w-full"
                style={{ top: `${(870 / 1024) * 100}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-white text-center break-keep"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${48 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 800,
                        lineHeight: `${50 * (431 / 1024)}px`,
                    }}>
                    {storeName}
                </p>
                <p className="text-white text-center break-keep"
                    style={{
                        color: "rgba(255, 255, 255, 0.80)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${36 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${50 * (431 / 1024)}px`,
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
