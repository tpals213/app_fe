import React, { useEffect, useRef } from "react";
import { useUIState } from "../../../../../bridges/uiStateContext";

const ageOptions = [
    { key: "1", label: "10대" },
    { key: "2", label: "20대" },
    { key: "3", label: "30대" },
    { key: "4", label: "40대" },
    { key: "5", label: "50대" },
    { key: "6", label: "60대 이상" },
];

const AgeOptionSheet = ({ selected, recommended, onSelect, open, onClose, children }) => {
    const { registerBottomSheetCloser } = useUIState();
    const unregisterRef = useRef(null);

    // 열릴 때 onClose를 전역 '닫기 핸들러 스택'에 등록, 닫히면 해제
    useEffect(() => {
        if (open) {
            const unregister = registerBottomSheetCloser(() => onClose?.());
            unregisterRef.current = unregister;
            return () => {
                unregisterRef.current?.();
                unregisterRef.current = null;
            };
        }
        if (!open && unregisterRef.current) {
            unregisterRef.current();
            unregisterRef.current = null;
        }
    }, [open, onClose, registerBottomSheetCloser]);

    if (!open) return null;

    return (
        <div className="p-2">
            <h2 className="text-2xl font-bold pb-4">대상 고객 선택</h2>
            <div className="pb-8 text-sm text-gray-700 leading-tight">
                <p>누구에게 홍보할지 선택해주세요. 연령대를 선택하시면 선택하신 연령대가 가장 선호하는 홍보문구와 이미지 스타일로 정해드립니다.</p>
            </div>

            <div className="grid grid-cols-3 gap-x-3 gap-y-8">
                {ageOptions.map((option) => (
                    <div key={option.key} className="relative">
                        <button
                            onClick={() => onSelect(option.key)}
                            className={`w-full py-3 rounded-lg border text-sm font-semibold ${selected === option.key
                                    ? "bg-[#7864F9] text-white border-[#7864F9]"
                                    : "bg-[rgba(85,85,85,0.5)] text-white border-gray-300"
                                }`}
                        >
                            {option.label}
                        </button>

                        {/* ✅ AI 추천 뱃지는 recommended 값과 같을 때만 표시 */}
                        {recommended === option.key && (
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10">
                                <div className="bg-[#7864F9] text-white text-2xs font-bold px-2 py-0.5 rounded-full relative">
                                    AI추천
                                    <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AgeOptionSheet;
