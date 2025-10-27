import { useState, useLayoutEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CameraRegenAgeSheet from "./CameraRegenAgeSheet";
import CameraRegenStyleSheet from "./CameraRegenStyleSheet";
import CameraRegenTitleSheet from "./CameraRegenTitleSheet";
import CameraRegenChannelSheet from "./CameraRegenChannelSheet";
import { useNavigate } from "react-router-dom";
import { useUIState } from "../../../../../bridges/uiStateContext";

const backdropVariants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
};

const sheetVariants = {
    hidden: { y: "100%" },
    visible: { y: 0 },
};

const CameraRegenBottomSheet = ({
    open, onClose, children,
    onOpenChange,
    regenChannel,
    setRegenChannel,
    aiChannel,
    regenTitle,
    setRegenTitle,
    aiTitle,
    regenAge,
    setRegenAge,
    aiAge,
    regenStyle,
    setRegenStyle,
    aiStyle,
    originImage,
    data,
    hasChanged,
    bgPrompt,
    setBgPrompt,
    filter,
    setFilter,
    customTextByTitle,
    setCustomTextByTitle
}) => {
    const [regenLoading, setRegenLoading] = useState(false)

    const navigate = useNavigate();

    const onGenerate = () => {
        if (!!regenStyle) {
            handleImage();
        } else {
            alert("스타일을 선택해주세요.");
        }
    };

    // loading으로 전송
    const handleImage = async () => {
        setRegenLoading(true);

        try {
            // ✅ 0.5초 대기
            await new Promise((res) => setTimeout(res, 500));
            const userCopy = String(customTextByTitle?.[regenTitle] ?? "").trim();
            navigate("/manual/marketing/camera/regen/loading", {
                state: {
                    originImage,
                    channel: regenChannel,
                    title: regenTitle,
                    age: regenAge,
                    style: regenStyle,
                    bg_prompt: bgPrompt,
                    filter: filter,
                    category: data.detail_category_name || data.category,
                    store_name: data.store_name,
                    road_name: data.road_name,
                    district_name: data.district_name,
                    main: data.main,
                    temp: data.temp,
                    data: data,
                    customText: userCopy,
                }
            });
        } finally {
            setRegenLoading(false);
            onOpenChange(false);
        }
    };

    const [openChannelSheet, setOpenChannelSheet] = useState(false);
    const [openTitleSheet, setOpenTitleSheet] = useState(false);
    const [openAgeSheet, setOpenAgeSheet] = useState(false);
    const [openStyleSheet, setOpenStyleSheet] = useState(false);


    // 바텀시트 닫기
    const { registerBottomSheetCloser } = useUIState();
    const unregisterRef = useRef(null);

    const closer = useCallback(() => {
        if (openStyleSheet) return setOpenStyleSheet(false);
        if (openAgeSheet) return setOpenAgeSheet(false);
        if (openTitleSheet) return setOpenTitleSheet(false);
        if (openChannelSheet) return setOpenChannelSheet(false);
        onOpenChange(false);
    }, [openStyleSheet, openAgeSheet, openTitleSheet, openChannelSheet, onOpenChange]);

    useLayoutEffect(() => {
        if (!open) return;
        const unregister = registerBottomSheetCloser(closer);
        unregisterRef.current = unregister;
        return () => unregisterRef.current?.();
    }, [open, registerBottomSheetCloser, closer]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/40 z-40"
                        variants={backdropVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        onClick={() => onOpenChange(false)}
                    />

                    {/* BottomSheet */}
                    <motion.div
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 z-50 shadow-xl"
                        variants={sheetVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        transition={{ duration: 0.3 }}
                    >
                        <h2 className="text-xl font-bold">AI 홍보이미지 다시 생성</h2>
                        <p className="text-sm text-gray-500 pt-2">
                            ‘다시 생성하기’를 하실 경우 현재 생성된 이미지는 삭제되며 복구하실 수 없습니다. <br />
                            AI이미지를 새롭게 생성할 경우 <span className="font-semibold">1 토큰</span>이 차감됩니다.
                        </p>

                        <p className="text-sm text-gray-500 pt-2">
                            홍보채널, 홍보주제, 타깃고객, 이미지 스타일 등을 다시 설정해서 홍보 이미지를 생성하실 수 있습니다.
                        </p>

                        <div className="flex flex-wrap items-center justify-start gap-2 pt-4">
                            <div className="bg-gray-300 px-4 py-2 rounded-lg shrink-0 whitespace-nowrap" onClick={() => setOpenChannelSheet(true)}>
                                <button>{regenChannel}</button>
                            </div>
                            <div className="bg-gray-300 px-4 py-2 rounded-lg" onClick={() => setOpenTitleSheet(true)}>
                                <button>{regenTitle}</button>
                            </div>
                            <div className="bg-gray-300 px-4 py-2 rounded-lg" onClick={() => setOpenAgeSheet(true)}>
                                <button>{regenAge}</button>
                            </div>
                            <div className="bg-gray-300 px-4 py-2 rounded-lg" onClick={() => setOpenStyleSheet(true)}>
                                <button>{regenStyle}</button>
                            </div>
                        </div>

                        {hasChanged && (
                            <p className="pt-3 text-sm text-red-500">
                                채널과 주제를 변경 시 이미지 재생성을 먼저 해주세요.
                            </p>
                        )}

                        <div className="flex pt-6 gap-2">
                            <button
                                onClick={() => { onOpenChange(false); }}
                                className="flex-1 py-3 rounded-xl bg-gray-200 text-gray-700 text-sm font-semibold"
                            >
                                취소
                            </button>

                            <button
                                disabled={regenLoading}
                                onClick={onGenerate}
                                className="flex-1 py-3 rounded-xl bg-[#7864F9] text-white text-sm font-semibold"
                            >
                                {/* 홍보콘텐츠 다시 생성 */}
                                {regenLoading ? (
                                    <div className="mx-auto w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        홍보콘텐츠 다시 생성
                                    </>
                                )}
                            </button>
                        </div>

                        {/* 시트 컴포넌트들 */}
                        <CameraRegenChannelSheet
                            open={openChannelSheet}
                            onOpenChange={setOpenChannelSheet}
                            value={regenChannel}
                            aiChannel={aiChannel}
                            onSelect={setRegenChannel}
                        />
                        <CameraRegenTitleSheet
                            open={openTitleSheet}
                            onOpenChange={setOpenTitleSheet}
                            value={regenTitle}
                            aiTitle={aiTitle}
                            // onSelect={setRegenTitle}
                            customTextByTitle={customTextByTitle}
                            initialText={customTextByTitle?.[regenTitle] ?? ""}
                            data={data}
                            onSelect={(label, text) => {
                                setRegenTitle(label);                                
                                if (typeof text === "string") {
                                    setCustomTextByTitle((prev) => ({
                                        ...prev,
                                        [label]: text.trim(),
                                    }));
                                }
                                setOpenTitleSheet(false);
                            }}
                        />
                        <CameraRegenAgeSheet
                            open={openAgeSheet}
                            onOpenChange={setOpenAgeSheet}
                            value={regenAge}
                            aiAge={aiAge}
                            onSelect={setRegenAge}
                        />
                        <CameraRegenStyleSheet
                            open={openStyleSheet}
                            onOpenChange={setOpenStyleSheet}
                            value={regenStyle}
                            aiStyle={aiStyle}
                            onSelect={(val, prompt, filter) => {
                                setRegenStyle(val);
                                setBgPrompt(prompt||"");
                                setFilter(filter)
                                setOpenStyleSheet(false);
                            }}
                        />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CameraRegenBottomSheet;
