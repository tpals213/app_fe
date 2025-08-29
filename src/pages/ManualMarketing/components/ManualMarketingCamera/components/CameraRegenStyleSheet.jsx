import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion";
import BottomSheet from "../../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import CameraAiBgExImageSheet from "./detailComponents/CameraAiBgExImageSheet";
import CameraFilterImageSheet from "./detailComponents/CameraFilterImageSheet";

const styleOptions = ["원본 사용", "배경만 제거", "배경 AI변경", "필터"];

const CameraRegenStyleSheet = ({ open, onOpenChange, value, aiStyle, onSelect }) => {
    const [activeSheet, setActiveSheet] = useState(null);
    const [selectedBgPrompt, setSelectedBgPrompt] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("");

    const handleSelect = (style) => {
        if (style === "배경 AI변경") {
            setActiveSheet("bg");
        } else if (style === "필터") {
            setActiveSheet("filter");
        } else {
            onSelect(style, null, null);
            setActiveSheet(null);
        }
    };

    // 2차 바텀시트에서 상세 선택
    const handleBgPromptSelect = (prompt) => {
        setSelectedBgPrompt(prompt);
        onSelect("배경 AI변경", prompt, null);
        setActiveSheet(null);
    };

    const handleFilterSelect = (filter) => {
        setSelectedFilter(filter);
        onSelect("필터", null, filter);
        setActiveSheet(null);
    };


    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* 1차 바텀시트 위를 어둡게 덮는 오버레이 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/20 z-55"
                        onClick={() => onOpenChange(false)}
                    />

                    {/* 2차 바텀시트 내용 */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ duration: 0.3 }}
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 z-60 shadow-2xl"
                    >
                        <h3 className="text-lg font-bold">스타일 선택</h3>
                        <p className="text-sm text-gray-500 pb-6">
                            어떤 스타일로 업로드한 이미지를 변경하시겠습니까?
                        </p>

                        <div className="flex flex-wrap gap-2 pt-4">
                            {styleOptions.map((option) => (
                                <div
                                    key={option}
                                    className="relative"
                                >
                                    <button
                                        onClick={() => {
                                            handleSelect(option)
                                        }}
                                        className={`px-4 py-2 rounded-xl text-sm transition ${value === option
                                            ? "bg-[#7864F9] text-white"
                                            : "bg-gray-200 text-gray-700"
                                            }`}
                                    >
                                        {option}
                                    </button>

                                    {/* AI 추천 배지 */}
                                    {aiStyle === option && (
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap">
                                            <div className="bg-[#7864F9] text-white text-2xs font-bold px-2 py-0.5 rounded-full relative">
                                                AI추천
                                                <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <BottomSheet
                            isOpen={activeSheet !== null}
                            onClose={() => setActiveSheet(null)}
                            height="h-[60%]"
                        >
                            {activeSheet === "bg" && (
                                <CameraAiBgExImageSheet
                                    selected={selectedBgPrompt}
                                    onSelect={handleBgPromptSelect}
                                />
                            )}
                            {activeSheet === "filter" && (
                                <CameraFilterImageSheet
                                    selected={selectedFilter}
                                    onSelect={handleFilterSelect}
                                />
                            )}
                        </BottomSheet>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CameraRegenStyleSheet;
