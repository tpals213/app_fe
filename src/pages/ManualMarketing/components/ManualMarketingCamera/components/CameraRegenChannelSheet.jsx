import { motion, AnimatePresence } from "framer-motion";
import Feed from "../../../../../assets/image/sns/feed.png";
import Story from "../../../../../assets/image/sns/story.png";
import Kakao from "../../../../../assets/image/sns/kakao.png";
// import Blog from "../../../../../assets/image/sns/blog.png";
// import Sms from "../../../../../assets/image/sns/sms.png";
// import X from "../../../../../assets/image/sns/x.png";
// import Band from "../../../../../assets/image/sns/band.png";

const channels = [
    { name: "인스타그램", img: Feed },
    { name: "인스타 스토리", img: Story },
    { name: "카카오톡", img: Kakao },
    // { name: "블로그", img: Blog },
    // { name: "문자메시지", img: Sms },
    // { name: "네이버밴드", img: Band },
    // { name: "X(트위터)", img: X },
];

const CameraRegenChannelSheet = ({ open, onOpenChange, value, onSelect, aiChannel }) => {
    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* 어두운 배경 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/20 z-55"
                        onClick={() => onOpenChange(false)}
                    />

                    {/* 바텀시트 본문 */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ duration: 0.3 }}
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 z-60 shadow-2xl"
                    >
                        <h3 className="text-lg font-bold">홍보 채널 선택</h3>
                        <p className="text-sm text-gray-500 pt-2">
                            어디에 홍보를 할지를 결정하는 것은 중요합니다. 각 홍보채널마다 사용자, 주체에 대한 특징이 있습니다.
                        </p>

                        {/* 버튼 목록 */}
                        <div className="flex flex-wrap gap-4 pt-6">
                            {channels.map(({ name, img }) => {
                                const isSelected = value === name;
                                return (
                                    <div
                                        key={name}
                                        onClick={() => {
                                            onSelect(name);
                                            onOpenChange(false);
                                        }}
                                        className={"relative w-[20%] text-center cursor-pointer rounded-xl transition"}
                                    >
                                        {/* AI 추천 뱃지 */}
                                        {aiChannel === name && (
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap">
                                                <div className="bg-[#7864F9] text-white text-2xs font-bold px-2 py-0.5 rounded-full relative">
                                                    AI추천
                                                    <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex flex-col items-center justify-center">
                                            <img src={img} alt={name} className="pb-1" />
                                            <span className={`whitespace-nowrap ${isSelected ? "text-[#7864F9]" : "text-gray-800"}`}>
                                                {name}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CameraRegenChannelSheet;
