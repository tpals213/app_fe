import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SujiImage from "../../../../assets/exImage/suji2.png";
import { X } from "lucide-react";

import ManualMarketingOptions from "./components/ManualMarketingCameraOptions";
import CameraChannelOptionSheet from "./components/CameraChannelOptionSheet"; // ✅ 추가
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";

const ManualMarketingCamera = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef();
    const [imagePreview, setImagePreview] = useState(SujiImage);


    const [selectedChannel, setSelectedChannel] = useState("홍보채널");





    const [activeSheet, setActiveSheet] = useState(null); // ✅ "channel" | "age" | "title" 등

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const returnHome = () => navigate(-1);

    return (
        <div className="p-4 bg-white text-black min-h-screen relative">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: "none" }}
                onChange={handleFileChange}
            />

            {/* 헤더 */}
            <div className="flex justify-between items-center pb-4">
                <button onClick={returnHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
                <h2 className="text-sm font-semibold">AI 홍보 이미지 생성</h2>
                <span className="w-6" />
            </div>

            {/* 이미지 미리보기 */}
            <div className="justify-center items-center flex">
                <img
                    src={imagePreview}
                    alt="촬영 이미지"
                    className="object-cover max-h-[80vh]"
                />
            </div>

            {/* 바텀 버튼 */}
            <div className="fixed bottom-6 left-0 w-full px-6 flex gap-4">
                <button
                    className="bg-[#7864F9] text-white rounded-xl py-3 whitespace-nowrap w-full"
                    onClick={() => setActiveSheet("channel")} // ✅ 채널 바텀시트 열기
                >
                    <span className="text-base">AI자동추천</span>
                    <span className="text-base pl-2">+</span>
                </button>
                <button className="bg-gray-200 text-white rounded-xl w-full py-3 whitespace-nowrap">
                    <span className="text-base">이미지 생성</span>
                </button>
            </div>

            {/* 옵션 버튼들 */}
            <ManualMarketingOptions
                selectedChannel={selectedChannel}
                onSelectChannel={(val) => setSelectedChannel(val)}
            />

            {/* 공통 BottomSheet: activeSheet 에 따라 내용 결정 */}
            <BottomSheet
                isOpen={!!activeSheet}
                onClose={() => setActiveSheet(null)}
                height={
                    activeSheet === "channel"
                        ? "h-[45%]"
                        : activeSheet === "age"
                            ? "h-[30%]"
                            : "h-[60%]"
                }
            >
                {activeSheet === "channel" && (
                    <CameraChannelOptionSheet onClose={() => setActiveSheet(null)} />
                )}

            </BottomSheet>
        </div>
    );
};

export default ManualMarketingCamera;
