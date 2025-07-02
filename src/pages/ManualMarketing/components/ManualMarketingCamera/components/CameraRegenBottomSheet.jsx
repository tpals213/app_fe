// RegenerateBottomSheet.jsx
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import CameraRegenAgeSheet from "./CameraRegenAgeSheet";
import CameraRegenStyleSheet from "./CameraRegenStyleSheet";
import CameraRegenTitleSheet from "./CameraRegenTitleSheet";
import CameraRegenChannelSheet from "./CameraRegenChannelSheet";
import axios from "axios";

const CameraRegenBottomSheet = ({
    open, onOpenChange,
    regenChannel, setRegenChannel, aiChannel,
    regenTitle, setRegenTitle, aiTitle,
    regenAge, setRegenAge, aiAge,
    regenStyle, setRegenStyle, aiStyle,
    origin_image
}) => {

    const [openChannelSheet, setOpenChannelSheet] = useState(false)
    const [openTitleSheet, setOpenTitleSheet] = useState(false)
    const [openAgeSheet, setOpenAgeSheet] = useState(false);
    const [openStyleSheet, setOpenStyleSheet] = useState(false);

    const onRegen = async () => {

        const regenData = {
            regenAge : regenAge,
            regenChannel : regenChannel,
            regenStyle : regenStyle,
            regenTitle : regenTitle,
            origin_image
        }
        console.log(regenData)

        // try {
        //     const response = await axios.post(
        //         `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/app/camera`,
                
        //     );
        //     // ✅ 요청 성공 시 콜백 실행
            
        // } catch (error) {
        //     console.error("재생성 요청 실패:", error);
            
        // } finally {
            
        // }
    };

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
                <AnimatePresence>
                    {open && (
                        <Dialog.Content>
                            <motion.div
                                initial={{ y: "100%" }}
                                animate={{ y: 0 }}
                                exit={{ y: "100%" }}
                                transition={{ duration: 0.3 }}
                                className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 z-50 shadow-xl"
                            >
                                <h2 className="text-xl font-bold">AI 홍보이미지 다시 생성</h2>
                                <p className="text-sm text-gray-500 pt-2">
                                    ‘다시 생성하기’를 하실 경우 현재 생성된 이미지는 삭제되며 복구하실 수 없습니다. <br />
                                    AI이미지를 새롭게 생성할 경우 <span className="font-semibold">0.5 토큰</span>이 차감됩니다.
                                </p>
                                <p className="text-sm text-gray-500 pt-2">
                                    홍보채널, 홍보주제, 타깃고객, 이미지 스타일 등을 다시 설정해서 홍보 이미지를 생성하실 수 있습니다.
                                </p>

                                <div className="flex flex-row items-center justify-center gap-2 pt-4 whitespace-nowrap text-center">
                                    <div className="bg bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenChannelSheet(true)}>
                                        <button>{regenChannel}</button>
                                    </div>
                                    <div className="bg bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenTitleSheet(true)}>
                                        <button>{regenTitle}</button>
                                    </div>
                                    <div className="bg bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenAgeSheet(true)}>
                                        <button >{regenAge}</button>
                                    </div>

                                    <div className="bg bg-gray-300 px-4 py-2 rounded-lg w-full" onClick={() => setOpenStyleSheet(true)}>
                                        <button>{regenStyle}</button>
                                    </div>
                                </div>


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
                                            // ✅ 실제 재생성 로직 호출
                                            onRegen();
                                            onOpenChange(false);
                                        }}
                                        className="flex-1 py-3 rounded-xl bg-[#7864F9] text-white text-sm font-semibold"
                                    >
                                        홍보콘텐츠 다시 생성
                                    </button>
                                </div>
                                <CameraRegenChannelSheet
                                    open={openChannelSheet}
                                    onOpenChange={setOpenChannelSheet}
                                    value={regenChannel}
                                    aiChannel={aiChannel}
                                    onSelect={(val) => setRegenChannel(val)}
                                />

                                <CameraRegenTitleSheet
                                    open={openTitleSheet}
                                    onOpenChange={setOpenTitleSheet}
                                    value={regenTitle}
                                    aiTitle={aiTitle}
                                    onSelect={(val) => setRegenTitle(val)}
                                />
                                <CameraRegenAgeSheet
                                    open={openAgeSheet}
                                    onOpenChange={setOpenAgeSheet}
                                    value={regenAge}
                                    aiAge={aiAge}
                                    onSelect={(val) => setRegenAge(val)}
                                />
                                <CameraRegenStyleSheet
                                    open={openStyleSheet}
                                    onOpenChange={setOpenStyleSheet}
                                    value={regenStyle}
                                    aiStyle={aiStyle}
                                    onSelect={(val) => setRegenStyle(val)}
                                />

                            </motion.div>
                        </Dialog.Content>
                    )}
                </AnimatePresence>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default CameraRegenBottomSheet;
