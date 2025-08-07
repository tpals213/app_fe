import React, { useEffect, useRef, useState } from "react";
import adsExample from "../../assets/main/AppBottom.png";

const AppManualBottomSheet = ({ isOpen, onClose, instaInfo }) => {
    const [translateY, setTranslateY] = useState(100);
    const startY = useRef(null);

    const defaultY = 40; // 기본 위치 (60% 보임)
    const openY = 10; // 확장 위치 (90% 보임)
    const closedY = 100; // 닫힘 (원할 경우 추가)

    useEffect(() => {
        if (isOpen) {
            setTranslateY(defaultY);
        } else {
            setTranslateY(closedY);
        }
    }, [isOpen]);

    const handleMouseDown = (e) => {
        startY.current = e.clientY;

        window.addEventListener("mouseup", handleMouseUp);
    };

    const handleMouseUp = (e) => {
        const endY = e.clientY;
        const delta = endY - startY.current;

        // 기본 상태에서 위로 드래그 → 확장
        if (delta < -10) {
            setTranslateY(openY);
        }
        // 기본 상태에서 아래로 크게 드래그 → 닫기
        else if (delta > 30) {
            setTranslateY(closedY);
            setTimeout(() => {
                onClose();
            }, 300);
        }

        startY.current = null;
        window.removeEventListener("mouseup", handleMouseUp);
    };

    if (!isOpen) return null;

    return (
        <div className="bottom-sheet-backdrop" onClick={onClose}>
            <div
                className="bottom-sheet"
                style={{
                    transform: `translateY(${translateY}%)`,
                    transition: "transform 0.3s ease",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="content" onMouseDown={handleMouseDown}>
                    <div className="p-4">
                        <div className="pt-1">
                            <p className="font-bold text-xl">
                                AI 자동마케팅 wizAD 간단히 사용하기
                            </p>
                        </div>
                        <div className="pt-4 px-1 text-l">
                            <div className="flex items-start">
                                <span className="mr-2">1.</span>
                                <p>
                                    화면 상단의 ‘오늘의 AI 추천 마케팅'에서
                                    ‘광고 만들기' 버튼을 누르세요.
                                </p>
                            </div>
                            <div className="flex items-start">
                                <span className="mr-2">2.</span>
                                <p>
                                    AI엔진이 작동하며 오늘의 분위기에 맞는
                                    이미지를 생성합니다. 만약 이미지가 마음에
                                    들지 않거나 분위기와 다르다면 홈 화면
                                    좌측하단의 ‘AI자동 마케팅'버튼을 누르시고
                                    홍보하고싶은 내용을 간단히 입력하세요.
                                </p>
                            </div>
                            <div className="flex items-start">
                                <span className="mr-2">3.</span>
                                <p>다음 버튼을 눌러 이미지를 생성합니다!</p>
                            </div>
                        </div>
                        <img
                            className="pt-4"
                            src={adsExample}
                            alt="예시 사진"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppManualBottomSheet;
