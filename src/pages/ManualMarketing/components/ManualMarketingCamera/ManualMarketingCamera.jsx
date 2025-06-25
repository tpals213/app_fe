import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SujiImage from "../../../../assets/exImage/suji2.png";
import { X } from "lucide-react";

import ManualMarketingOptions from "./components/ManualMarketingCameraOptions";
import CameraChannelOptionSheet from "./components/CameraChannelOptionSheet"; // ✅ 추가
import CameraTitleOptionSheet from "./components/CameraTitleOptionSheet";
import CameraAgeOptionSheet from "./components/CameraAgeOptionSheet";
import CameraStyleOptionSheet from "./components/CameraStyleOptionSheet";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";

import axios from "axios";
import { useLocation } from "react-router-dom";


const ManualMarketingCamera = () => {

    useEffect(() => {
    if (fileInputRef.current) {
        fileInputRef.current.click();
    }
}, []);

    const navigate = useNavigate();
    const location = useLocation();
    const data = location.state;
    const fileInputRef = useRef();

    // const [imagePreview, setImagePreview] = useState(SujiImage);
    const [imagePreview, setImagePreview] = useState();
    const [selectedChannel, setSelectedChannel] = useState("홍보채널");
    const [aiChannel, setAiChannel] = useState("")
    const [selectedTitle, setSelectedTitle] = useState("맞춤주제")
    const [aiTitle, setAiTitle] = useState('')
    const [selectedAge, setSelectedAge] = useState("대상고객")
    const [aiAge, setAiAge]= useState('')
    const [selectedStyle, setSelectedStyle] = useState("스타일")
    const [aiStyle, setAiStyle] = useState("")

    const [activeSheet, setActiveSheet] = useState(null); // ✅ "channel" | "age" | "title" 등

    const [isLoading, setIsLoading] = useState(false)


    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const returnHome = () => navigate(-1);

    const aiReco = async () => {
        setIsLoading(true)
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/camera/ai/reco`,
                data,
                { headers: { "Content-Type": "application/json" } }
            );

            const res = response.data;

            // 1. 채널
            const channelMap = {
                "1": "카카오톡",
                "2": "인스타 스토리",
                "3": "인스타그램",
            };
            setSelectedChannel(channelMap[res.channel] || "홍보채널");
            setAiChannel(channelMap[res.channel] || "홍보채널")
            // 2. 타이틀
            const titleMap = {
                "1": "매장소개",
                "2": "상품 홍보",
                "3": "이벤트",
            };
            setSelectedTitle(titleMap[res.title] || "맞춤주제");
            setAiTitle(titleMap[res.title] || "맞춤주제")
            // 3. 스타일
            const styleMap = {
                "1": "원본 사용",
                "2": "배경만 제거",
                "3": "배경 AI변경",
            };
            setSelectedStyle(styleMap[res.style] || "스타일");
            setAiStyle(styleMap[res.style] || "스타일")
            console.log(styleMap[res.style])
            // 4. 연령대
            if (res.core_f) {
                const matched = res.core_f.match(/\d{2}/); // "40", "60" 등 숫자만 추출
                if (matched) {
                    const age = parseInt(matched[0]);
                    if (age < 60) {
                        setSelectedAge(`${age}대`);
                        setAiAge(`${age}대`);
                    } else {
                        setSelectedAge(`${age}대 이상`);
                        setAiAge(`${age}대 이상`);
                    }
                }
            }

        } catch (error) {
            console.error("요청 실패:", error);
            alert("저장 오류");
        } finally {
            setIsLoading(false)
        }
    };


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
                    className="bg-[#7864F9] text-white rounded-xl py-3 whitespace-nowrap w-full flex justify-center items-center"
                    onClick={aiReco}
                    disabled={isLoading} // 로딩 중엔 비활성화 (선택 사항)
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <span className="text-base">AI자동추천</span>
                            <span className="text-base pl-2">+</span>
                        </>
                    )}
                </button>

                <button className="bg-gray-200 text-white rounded-xl w-full py-3 whitespace-nowrap">
                    <span className="text-base">이미지 생성</span>
                </button>
            </div>

            {/* 옵션 버튼들 */}
            <ManualMarketingOptions
                selectedChannel={selectedChannel}
                selectedTitle={selectedTitle}
                selectedAge={selectedAge}
                selectedStyle={selectedStyle}
                onOpenSheet={(key) => setActiveSheet(key)}
            />

            <BottomSheet
                isOpen={!!activeSheet}
                onClose={() => setActiveSheet(null)}
                height={
                    activeSheet === "channel" ? "h-[43%]" :
                        activeSheet === "title" ? "h-[50%]" :
                            activeSheet === "age" ? "h-[30%]" :
                                activeSheet === "style" ? "h-[25%]" :
                                    "h-[43%]"
                }
            >
                {activeSheet === "channel" && (
                    <CameraChannelOptionSheet
                        selected = {selectedChannel}
                        aiRecommended = {aiChannel}
                        onSelect={(val) => {
                            setSelectedChannel(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "title" && (
                    <CameraTitleOptionSheet
                        selected = {selectedTitle}
                        aiRecommended = {aiTitle}
                        onSelect={(val) => {
                            setSelectedTitle(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "age" && (
                    <CameraAgeOptionSheet
                        selected = {selectedAge}
                        aiRecommended = {aiAge}
                        onSelect={(val) => {
                            setSelectedAge(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "style" && (
                    <CameraStyleOptionSheet
                        selected = {selectedStyle}
                        aiRecommended={aiStyle}
                        onSelect={(val) => {
                            setSelectedStyle(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
            </BottomSheet>

        </div>
    );
};

export default ManualMarketingCamera;
