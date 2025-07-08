import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"

const Template2 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)

    // const topText = roadName.split(" ")[1] + " | " + tag + " | " + weather + " | " + weekday;    
    const textRef = useRef(null);
    const [editBotText, setEditBotText] = useState("");
    const [textWidth, setTextWidth] = useState("7.03%");
    
    useEffect(() => {
        console.log("text", text);
        if (!text) return;

        const match = text.match(/내용\s*:\s*(.*)/s);
        // const contentOnly = match?.[1]?.trim() || ""; // # 띄어쓰기 있음
        const contentOnly = match?.[1]?.trim().replace(/\s+/g, "") || "";

        setEditBotText(contentOnly);
    }, [text]);

    const handleBlur = (e) => {
        setEditBotText(e.target.innerText.trim());
    };

    useEffect(() => {
        const el = textRef.current;
        if (!el) return;

        const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
        const totalHeight = el.scrollHeight;
        const lines = Math.round(totalHeight / lineHeight);
        
        setTextWidth(lines > 1 ? "11%" : "7.03%");
    }, [editBotText]);
    
    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous";

        const bgImg = new Image();
        bgImg.src = "/assets/template_back/intro/1to1/ver2/back.png";
        bgImg.crossOrigin = "Anonymous";

        const cameraImg = new Image();
        cameraImg.src = "/assets/template_back/intro/1to1/ver2/camera.png";
        cameraImg.crossOrigin = "Anonymous";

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
                resizedWidth = Math.round(originalWidth * (targetHeight / originalHeight));
            } else {
                resizedWidth = targetWidth;
                resizedHeight = Math.round(originalHeight * (targetWidth / originalWidth));
            }

            // ✅ 오프스크린 캔버스에서 먼저 리사이즈
            const offscreenCanvas = document.createElement("canvas");
            offscreenCanvas.width = resizedWidth;
            offscreenCanvas.height = resizedHeight;
            const offCtx = offscreenCanvas.getContext("2d");
            offCtx.drawImage(img, 0, 0, resizedWidth, resizedHeight);

            // ✅ 중앙 크롭 좌표 계산
            const cropX = Math.max(0, Math.round((resizedWidth - targetWidth) / 2));
            const cropY = Math.max(0, Math.round((resizedHeight - targetHeight) / 2));

            // ✅ 최종 캔버스에 그리기
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,
                0, 0, targetWidth, targetHeight
            );

            // ⬇️ 이후 기존의 선 긋기 및 bgImg, cameraImg 렌더링 코드 추가 ⬇️
            // (✳️ 생략 없이 그대로 복붙 가능)

            // ... 기존 ctx.beginPath() ~ ctx.stroke() 등 선 그리기 코드

            // 배경 이미지
            ctx.drawImage(bgImg, 453, 0, 571, 1024);

            // 카메라 이미지
            ctx.drawImage(cameraImg, 35, 139, 127, 82);

            // ✅ 최종 이미지 저장
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);

    return (
        <div id="template_intro_1to1_2" className="relative">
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
            <div className="absolute flex"
                style={{
                    top: "50%", // ✅ 상하 중앙 정렬
                    left: `${(809 / 1024) * 100}%`, // ✅ 왼쪽에서 809px 떨어진 위치
                    transform: "translateY(-50%)", // ✅ 상하 중앙 정렬 유지
                    height: `${(855 / 1024) * 100}%`, // ✅ 83.4% height
                    // width: `${(72 / 1024) * 100}%`,   // ✅ 7.03% width
                    width: textWidth,
                }}>
                <p 
                    ref = {textRef}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBlur}
                    className={`editable-text  text-center break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'Gowun Dodum', sans-serif",
                        fontSize: `${64 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${68 * (431 / 1024)}px`,
                        whiteSpace : "pre-line", // ✅ 줄 바꿈 허용
                        wordBreak: "break-word", // ✅ 긴 단어가 있을 경우 줄 바꿈
                        writingMode: "vertical-rl", // ✅ 세로쓰기 (오른쪽에서 왼쪽 방향)
                        textOrientation: "upright", // ✅ 문자를 정상 방향으로 유지
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>

            <div className="absolute"
                style={{
                    top: "50%", // ✅ 상하 중앙 정렬
                    left: `${(759 / 1024) * 100}%`, // ✅ 왼쪽에서 758px 떨어진 위치
                    transform: "translateY(-50%)", // ✅ 상하 중앙 정렬 유지
                }}>
                <p className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'Gowun Dodum', sans-serif",  // ✅ 작은따옴표로 감싸기
                        fontSize: `${50 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${68 * (431 / 1024)}px`,
                        writingMode: "vertical-rl", // ✅ 세로쓰기 (오른쪽에서 왼쪽 방향)
                        textOrientation: "upright", // ✅ 문자를 정상 방향으로 유지
                        whiteSpace: "pre-line",
                    }}>
                    {storeName}
                </p>
            </div>

            <div className="absolute"
                style={{ top: `${(900 / 1024) * 100}%`, left: `${(185 / 1024) * 100}%` }}>
                <p className="text-white text-left overflow-hidden text-ellipsis"
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "'Do Hyeon', sans-serif",  // ✅ 작은따옴표로 감싸기
                        fontSize: `${40 * (431 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: `${42 * (431 / 1024)}px`,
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
export default Template2;
