import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import clsx from "classnames";
import ManualMarketingOptions from "./components/ManualMarketingCameraOptions";
import CameraChannelOptionSheet from "./components/CameraChannelOptionSheet";
import CameraTitleOptionSheet from "./components/CameraTitleOptionSheet";
import CameraAgeOptionSheet from "./components/CameraAgeOptionSheet";
import CameraStyleOptionSheet from "./components/CameraStyleOptionSheet";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";

const ManualMarketingCamera = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const data = location.state;

    const imageFile = data?.imageFile;
    const imagePreview = data?.imagePreview;

    const [selectedChannel, setSelectedChannel] = useState("홍보채널");
    const [aiChannel, setAiChannel] = useState("")
    const [selectedTitle, setSelectedTitle] = useState("맞춤주제")
    const [aiTitle, setAiTitle] = useState('')
    const [selectedAge, setSelectedAge] = useState("대상고객")
    const [aiAge, setAiAge] = useState('')
    const [selectedStyle, setSelectedStyle] = useState("스타일")
    const [aiStyle, setAiStyle] = useState("")
    const [activeSheet, setActiveSheet] = useState(null);
    const [isLoading, setIsLoading] = useState(false)

    const ageMap = {
        "1": "10대",
        "2": "20대",
        "3": "30대",
        "4": "40대",
        "5": "50대",
        "6": "60대 이상"
    };

    const returnHome = () => {
        navigate(`/manual/marketing`, { state: data });
    };

    const aiReco = async () => {
        setIsLoading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/camera/ai/reco`,
                data,
                { headers: { "Content-Type": "application/json" } }
            );

            const res = response.data;

            const channelMap = {
                "1": "카카오톡",
                "2": "인스타 스토리",
                "3": "인스타그램",
            };
            setSelectedChannel(channelMap[res.channel] || "홍보채널");
            setAiChannel(channelMap[res.channel] || "홍보채널");

            const titleMap = {
                "1": "매장소개",
                "2": "상품홍보",
                "3": "이벤트",
            };
            setSelectedTitle(titleMap[res.title] || "맞춤주제");
            setAiTitle(titleMap[res.title] || "맞춤주제");

            const styleMap = {
                "1": "원본 사용",
                "2": "배경만 제거",
                "3": "배경 AI변경",
            };
            setSelectedStyle(styleMap[res.style] || "스타일");
            setAiStyle(styleMap[res.style] || "스타일");

            if (res.core_f) {
                let mappedAge = null;
                if (typeof res.core_f === "string") {
                    if (["1", "2", "3", "4", "5", "6"].includes(res.core_f)) {
                        mappedAge = ageMap[res.core_f];
                    } else {
                        const extractedAge = res.core_f.match(/(10|20|30|40|50|60)대( 이상)?/)?.[0];
                        mappedAge = extractedAge === "60대 이상" ? "60대이상" : extractedAge;
                    }
                }
                if (mappedAge) {
                    setSelectedAge(mappedAge);
                    setAiAge(mappedAge);
                }
            }

        } catch (error) {
            console.error("요청 실패:", error);
            alert("저장 오류");
        } finally {
            setIsLoading(false);
        }
    };

    const isAllSelected = ![
        selectedChannel === "홍보채널",
        selectedTitle === "맞춤주제",
        selectedAge === "대상고객",
        selectedStyle === "스타일"
    ].some(Boolean);

    const onGenerate = () => {
        switch (selectedStyle) {
            case "원본 사용":
            case "배경만 제거":
                handleGenerateRemoveBg();
                break;
            case "배경 AI변경":
                handleGenerateAIBackground();
                break;
            default:
                alert("스타일을 선택해주세요.");
        }
    };

    const handleGenerateRemoveBg = () => {
        navigate("/manual/marketing/camera/loading", {
            state: {
                imageFile,
                channel: selectedChannel,
                title: selectedTitle,
                age: selectedAge,
                style: selectedStyle,
                category: data.detail_category_name,
                store_name: data.store_name,
                road_name: data.road_name,
                main: data.main,
                temp: data.temp,
                data: data
            }
        });
    };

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
                handleGenerateAIBackground();
            };
            document.body.appendChild(script);
            return;
        }

        if (!window.Kakao.isInitialized()) {
            window.Kakao.init(kakaoJsKey);
        }

        let uploadedImageUrl = null;
        try {
            const response = await window.Kakao.Share.uploadImage({ file: [imageFile] });
            uploadedImageUrl = response?.infos?.original?.url;
            if (!uploadedImageUrl) {
                console.error("❌ 카카오 이미지 업로드 실패");
                return;
            }
        } catch (uploadError) {
            console.error("❌ 카카오 이미지 업로드 중 오류:", uploadError);
            return;
        }

        navigate("/manual/marketing/camera/loading", {
            state: {
                imageFile,
                imageUrl: uploadedImageUrl,
                channel: selectedChannel,
                title: selectedTitle,
                age: selectedAge,
                style: selectedStyle,
                category: data.detail_category_name,
                store_name: data.store_name,
                road_name: data.road_name,
                main: data.main,
                temp: data.temp,
                data: data
            }
        });
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <div className="flex-grow p-4">
                {/* 헤더 */}
                <div className="flex justify-between items-center pb-4">
                    <button onClick={returnHome}>
                        <FiArrowLeft className="w-6 h-6 text-gray-600" />
                    </button>
                    <h2 className="text-sm font-semibold">AI 홍보 이미지 생성</h2>
                    <span className="w-6" />
                </div>

                {/* 이미지 미리보기 */}
                <div className="justify-center items-center flex">
                    {!imagePreview ? (
                        <p className="text-gray-400">이미지를 불러올 수 없습니다.</p>
                    ) : (
                        <img
                            src={imagePreview}
                            alt="촬영 이미지"
                            className="object-cover max-h-[80vh]"
                        />
                    )}
                </div>
            </div>

            {/* 옵션 버튼들 */}
            <ManualMarketingOptions
                selectedChannel={selectedChannel}
                selectedTitle={selectedTitle}
                selectedAge={selectedAge}
                selectedStyle={selectedStyle}
                onOpenSheet={(key) => setActiveSheet(key)}
            />

            {/* 바텀 버튼 */}
            <div className="sticky bottom-0 bg-white px-6 pt-4 pb-6 z-10">
                <div className="flex gap-4">
                    <button
                        className="bg-[#7864F9] text-white rounded-xl py-3 w-full flex justify-center items-center"
                        onClick={aiReco}
                        disabled={isLoading}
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
                    <button
                        className={clsx(
                            "rounded-xl w-full py-3 text-white",
                            isAllSelected ? "bg-[#7864F9]" : "bg-gray-200 cursor-not-allowed"
                        )}
                        disabled={!isAllSelected}
                        onClick={onGenerate}
                    >
                        이미지 생성
                    </button>
                </div>
            </div>

            <BottomSheet
                isOpen={!!activeSheet}
                onClose={() => setActiveSheet(null)}
                height={
                    activeSheet === "channel" ? "h-[43%]" :
                        activeSheet === "title" ? "h-[50%]" :
                            activeSheet === "age" ? "h-[40%]" :
                                activeSheet === "style" ? "h-[35%]" :
                                    "h-[43%]"
                }
            >
                {activeSheet === "channel" && (
                    <CameraChannelOptionSheet
                        selected={selectedChannel}
                        aiRecommended={aiChannel}
                        onSelect={(val) => {
                            setSelectedChannel(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "title" && (
                    <CameraTitleOptionSheet
                        selected={selectedTitle}
                        aiRecommended={aiTitle}
                        onSelect={(val) => {
                            setSelectedTitle(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "age" && (
                    <CameraAgeOptionSheet
                        selected={selectedAge}
                        aiRecommended={aiAge}
                        onSelect={(val) => {
                            setSelectedAge(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "style" && (
                    <CameraStyleOptionSheet
                        selected={selectedStyle}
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
