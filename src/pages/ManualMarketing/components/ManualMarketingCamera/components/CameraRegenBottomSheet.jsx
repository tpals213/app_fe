import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CameraRegenAgeSheet from "./CameraRegenAgeSheet";
import CameraRegenStyleSheet from "./CameraRegenStyleSheet";
import CameraRegenTitleSheet from "./CameraRegenTitleSheet";
import CameraRegenChannelSheet from "./CameraRegenChannelSheet";
import { useNavigate } from "react-router-dom";

const backdropVariants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
};

const sheetVariants = {
    hidden: { y: "100%" },
    visible: { y: 0 },
};

const CameraRegenBottomSheet = ({
    open,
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
}) => {

    const navigate = useNavigate();

    const onGenerate = () => {
        switch (regenStyle) {
            case "원본 사용":
                handleGenerateRemoveBg();
                break;
            case "배경만 제거":
                handleGenerateRemoveBg();
                break;
            case "배경 AI변경":
                handleGenerateAIBackground();
                break;
            // case "필터":
            //     handleGenerateWithFilter();
            //     break;
            default:
                alert("스타일을 선택해주세요.");
        }
    };

    // 원본 사용 또는 배경 제거
    const handleGenerateRemoveBg = async () => {
        navigate("/manual/marketing/camera/regen/loading", {
            state: {
                originImage,
                channel: regenChannel,
                title: regenTitle,
                age: regenAge,
                style: regenStyle,
                category: data.detail_category_name || data.category,
                store_name: data.store_name,
                road_name: data.road_name,
                district_name: data.district_name,
                main: data.main,
                temp: data.temp,
                data: data
            }
        });
    };



    // 배경 AI 변환
    const handleGenerateAIBackground = async () => {
        const kakaoJsKey = process.env.REACT_APP_KAKAO_JS_API_KEY;
        if (!kakaoJsKey) {
            console.error("Kakao JavaScript Key가 설정되지 않았습니다.");
            return;
        }

        if (!window.Kakao) {
            const script = document.createElement("script");
            script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
            script.async = true;
            script.onload = () => {
                if (!window.Kakao.isInitialized()) {
                    window.Kakao.init(kakaoJsKey);
                }
                handleGenerateAIBackground(); // ✅ 인자 없이 재호출
            };
            document.body.appendChild(script);
            return;
        }

        if (!window.Kakao.isInitialized()) {
            window.Kakao.init(kakaoJsKey);
        }

        let uploadedImageUrl = null;
        try {
            const response = await window.Kakao.Share.uploadImage({ file: [originImage] });
            if (response?.infos?.original?.url) {
                uploadedImageUrl = response.infos.original.url;
            } else {
                console.error("❌ 카카오 이미지 업로드 실패 (응답 없음):", response);
                return;
            }
        } catch (uploadError) {
            console.error("❌ 카카오 이미지 업로드 중 오류 발생:", uploadError);
            return;
        }

        navigate("/manual/marketing/camera/regen/loading", {
            state: {
                originImage,
                imageUrl: uploadedImageUrl,
                channel: regenChannel,
                title: regenTitle,
                age: regenAge,
                style: regenStyle,
                category: data.detail_category_name,
                store_name: data.store_name,
                road_name: data.road_name,
                district_name: data.district_name,
                main: data.main,
                temp: data.temp,
                data: data
            }
        });
    };

    const [openChannelSheet, setOpenChannelSheet] = useState(false);
    const [openTitleSheet, setOpenTitleSheet] = useState(false);
    const [openAgeSheet, setOpenAgeSheet] = useState(false);
    const [openStyleSheet, setOpenStyleSheet] = useState(false);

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

                        <div className="flex flex-row items-center justify-center gap-2 pt-4 whitespace-nowrap text-center">
                            <div className="bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenChannelSheet(true)}>
                                <button>{regenChannel}</button>
                            </div>
                            <div className="bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenTitleSheet(true)}>
                                <button>{regenTitle}</button>
                            </div>
                            <div className="bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenAgeSheet(true)}>
                                <button>{regenAge}</button>
                            </div>
                            <div className="bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenStyleSheet(true)}>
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
                                onClick={() => {
                                    setRegenChannel(aiChannel);
                                    setRegenTitle(aiTitle);
                                    setRegenAge(aiAge);
                                    setRegenStyle(aiStyle);
                                    onOpenChange(false);
                                }}
                                className="flex-1 py-3 rounded-xl bg-gray-200 text-gray-700 text-sm font-semibold"
                            >
                                취소
                            </button>

                            <button
                                onClick={() => {
                                    onGenerate();
                                    onOpenChange(false);
                                }}
                                className="flex-1 py-3 rounded-xl bg-[#7864F9] text-white text-sm font-semibold"
                            >
                                홍보콘텐츠 다시 생성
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
                            onSelect={setRegenTitle}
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
                            onSelect={setRegenStyle}
                        />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CameraRegenBottomSheet;
