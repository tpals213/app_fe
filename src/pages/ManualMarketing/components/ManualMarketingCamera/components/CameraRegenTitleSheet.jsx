import { motion, AnimatePresence } from "framer-motion";

const titleOptions = ["매장홍보", "상품소개", "이벤트"];
// , "명함", "감사인사"

const CameraRegenTitleSheet = ({ open, onOpenChange, value, onSelect, aiTitle }) => {
    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* 🔹 1차 바텀시트 위에 어둡게 덮기 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/20 z-55"
                        onClick={() => onOpenChange(false)} // 바깥 영역 클릭 시 닫기
                    />

                    {/* 🔹 2차 바텀시트 본문 */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ duration: 0.3 }}
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 z-60 shadow-2xl"
                    >
                        <h3 className="text-lg font-bold">맞춤 주제 선택</h3>
                        <p className="text-sm text-gray-500 pb-6">
                            누구에게 홍보할지 선택해주세요. 연령대를 선택하시면 선택하신 연령대가 가장 선호하는 홍보문구와 이미지 스타일로 정해드립니다.
                        </p>

                        <div className="flex flex-wrap gap-2 pt-4">
                            {titleOptions.map((option) => (
                                <div
                                    key={option}
                                    className="relative"
                                >
                                    <button
                                        onClick={() => {
                                            onSelect(option);
                                            onOpenChange(false);
                                        }}
                                        className={`px-4 py-2 rounded-xl text-sm transition ${value === option
                                            ? "bg-[#7864F9] text-white"
                                            : "bg-gray-200 text-gray-700"
                                            }`}
                                    >
                                        {option}
                                    </button>

                                    {/* AI 추천 배지 */}
                                    {aiTitle === option && (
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
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CameraRegenTitleSheet;
