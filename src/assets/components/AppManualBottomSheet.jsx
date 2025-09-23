// AppManualBottomSheet.jsx
import React, { useEffect } from "react";
import adsExample from "../../assets/image/main/AppBottom.png";
import { useUIState } from "../../bridges/uiStateContext";

const AppManualBottomSheet = ({ open, onClose, children }) => {
    const { setBottomSheetOpen } = useUIState();

     useEffect(() => {
        setBottomSheetOpen(!!open);
        return () => setBottomSheetOpen(false);
    }, [open, setBottomSheetOpen]);

    if (!open) return null;

    return (
        <div className="p-1">
            {/* 상단 그립바(옵션) */}
            <div className="pt-1">
                <p className="font-bold text-xl">AI 자동마케팅 wizAD 간단히 사용하기</p>
            </div>

            <div className="pt-4 px-1 text-base space-y-3">
                <div className="flex items-start">
                    <span className="mr-2">1.</span>
                    <p>
                        화면 상단의 ‘오늘의 AI 추천 마케팅’에서 ‘광고 만들기’ 버튼을 누르세요.
                    </p>
                </div>
                <div className="flex items-start">
                    <span className="mr-2">2.</span>
                    <p>
                        AI 엔진이 작동하며 오늘의 분위기에 맞는 이미지를 생성합니다. 마음에 들지 않거나
                        분위기와 다르면 홈 화면 좌측 하단 ‘AI자동 마케팅’ 버튼을 누르고 홍보할 내용을 입력하세요.
                    </p>
                </div>
                <div className="flex items-start">
                    <span className="mr-2">3.</span>
                    <p>다음 버튼을 눌러 이미지를 생성합니다!</p>
                </div>
            </div>

            <img
                className="pt-4 w-full rounded-xl"
                src={adsExample}
                alt="예시 사진"
            />
        </div>
    );
};

export default AppManualBottomSheet;
