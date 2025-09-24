import React, { useEffect, useRef, useState } from "react";
import "../../../../../styles/templateFont.css"
import "../../../../../styles/templateText.css"
import useTextExtraction from "../../../../../hooks/useTextExtraction";


const Template4 = ({ imageUrl, text, storeName, roadName, isCaptured }) => {
    const canvasRef = useRef(null);
    const [finalImage, setFinalImage] = useState(null);
    // console.log(weather)
    // ✅ 크롭 영역 (원본 크기 유지)
    const wantWidth = 1024;
    const wantHeight = 1792;


    useEffect(() => {
        if (!imageUrl) return;

        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = "Anonymous"; // 크로스 도메인 문제 방지

        const topImg = new Image();
        topImg.src = "/assets/template_back/event/4to7/ver4/back_top.png"; // QR 코드 이미지
        topImg.crossOrigin = "Anonymous";

        const btImg = new Image();
        btImg.src = "/assets/template_back/event/4to7/ver4/back_bottom.png"; // QR 코드 이미지
        btImg.crossOrigin = "Anonymous";

        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");

            // ✅ 🎯 캔버스 크기 명시적으로 설정 (중요!)
            canvas.width = wantWidth;
            canvas.height = wantHeight;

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
            const imgX = 0; // 원하는 가로 위치
            const imgY = 0; // 원하는 세로 위치

            // ✅ 7. 최종 캔버스에 그리기 (크롭 후 배경 위에 배치)
            ctx.drawImage(
                offscreenCanvas,
                cropX, cropY, targetWidth, targetHeight,  // 크롭할 영역
                imgX, imgY, targetWidth, targetHeight  // 최종 캔버스 배치 위치
            );

            // ✅ 9. SEASON 코드 추가 (우측 하단)
            const topWidth = 1024;
            const topHeight = 415;
            const topX = 0
            const topY = 0

            ctx.drawImage(topImg, topX, topY, topWidth, topHeight);

            const btWidth = 1024;
            const btHeight = 822;
            const btX = 0
            const btY = 970

            ctx.drawImage(btImg, btX, btY, btWidth, btHeight);

            // ✅ 최종 이미지 저장
            const finalImageUrl = canvas.toDataURL("image/png");
            setFinalImage(finalImageUrl);
        };
    }, [imageUrl, text]);

    const {
        editTopText,
        editBotText,
        handleTop,
        handleBot
    } = useTextExtraction(text);

    const formatTop = (name) => {
        const chunkSize = 11;
        let result = "";
        for (let i = 0; i < name.length; i += chunkSize) {
            result += name.slice(i, i + chunkSize) + "\n";
        }
        return result.trim();
    };


    return (
        <div
            id="template_event_4to7_4"
            className="relative"
            style={{
                background: "#6A57FF"
            }}
        >
            {/* ✅ 최종 이미지 출력 */}
            {finalImage ? (
                <div className="photo-layer">
                    <img
                        src={finalImage}
                        alt="Template 4"
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <p>이미지 로딩 중...</p>
            )}

            {/* ✅ 오버레이 (linear-gradient 적용) */}
            <div
                className="absolute top-0 left-0 w-[100%] h-[43.24%]"
                style={{
                    background: "linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, rgba(41, 41, 41, 0) 107.59%)"
                }}
            ></div>

            <div
                className="absolute top-[77.51%] left-0 w-[100%] h-[22.48%]"
                style={{
                    background: "linear-gradient(0deg, rgba(0, 0, 0, 0.8) 0%, rgba(41, 41, 41, 0) 100%)"

                }}
            ></div>

            <div className="absolute top-[64.22%] left-[10%]">
                {/* ✅ 파란색 배경 (글씨보다 위아래 4px, 양옆 8px 크게 설정) */}
                <div className="bg-[#09C5FE] px-1.5  flex items-center justify-center">
                    {/* ✅ 텍스트 */}
                    <p
                        className="text-white text-center font-pretendard font-normal leading-[16px]"
                        style={{
                            fontFamily: "DoHyeon",
                            fontSize: `${34 * (365 / 1024)}px`,
                            fontWeight: 10,
                            lineHeight: `${50 * (365 / 1024)}px`,
                        }}
                    >
                        이벤트
                    </p>
                </div>
            </div>

            <div
                className="absolute w-[70%]"
                style={{ top: `${(638 / 1792) * 191}%`, left: `${(365 / 1024) * 26}%` }}
            >
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleTop}
                    className={`editable-text blinking-cursor text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${64 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 700,
                        lineHeight: `${64 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                        paddingBottom: "3vw"
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editTopText}
                </p>
                <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={handleBot}
                    className={`editable-text blinking-cursor pb-8 text-left break-keep relative ${isCaptured ? "no-blinking" : ""}`}
                    style={{
                        paddingTop: "0.6em",
                        color: "#FFF",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${40 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${52 * (365 / 1024)}px`,
                        whiteSpace: "pre-line",
                    }}
                    data-html2canvas-ignore={isCaptured ? "true" : "false"}
                >
                    {editBotText}
                </p>
            </div>


            {/* ✅ 상하좌우 50px 더 큰 배경 div */}
            <div className="absolute w-[65%] text-center"
                style={{ top: `${(638 / 1792) * 15}%`, left: "50%", transform: "translateX(-50%)" }}>

                {formatTop(storeName).split("\n").map((line, index, array) => (
                        <span key={index}
                            style={{
                                display: "block",
                                borderTop: index === 0 ? "1px solid white" : "none", // 첫 줄 위에 선 추가
                                borderBottom: index === array.length - 1 ? "1px solid white" : "none", // 마지막 줄 아래에 선 추가
                                fontSize: `${56 * (365 / 1024)}px`, //
                                fontWeight: 700,
                                lineHeight: `${60 * (365 / 1024)}px`, // ✅ 줄 간격 유지
                                paddingTop: index === 0 ? "6px" : "0",         // ✅ 첫 줄 위 막대 아래 여백
                                paddingBottom: index === array.length - 1 ? "5px" : "0", // ✅ 마지막 줄 아래 막대 위 여백
                            }}>
                            {line}
                        </span>
                ))}
            </div>

            <div className="absolute w-full"
                style={{ bottom: `${(638 / 1792) * 10}%`, left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-white text-center overflow-hidden text-ellipsis"
                    style={{
                        color: "rgba(255, 255, 255, 0.80)",
                        fontFeatureSettings: "'case' on",
                        fontFamily: "Pretendard",
                        fontSize: `${32 * (365 / 1024)}px`,
                        fontStyle: "normal",
                        fontWeight: 500,
                        lineHeight: `${35 * (365 / 1024)}px`,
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
export default Template4;
