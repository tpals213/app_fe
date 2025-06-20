import React, { useState } from "react";
import ai from "../../assets/manual/ai.png";
import aiChoice from "../../assets/manual/ai_choice.png";
import camera from "../../assets/manual/camera.png";
import gallery from "../../assets/manual/gallery.png";
import back from "../../assets/login/back_icon.png"
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

const ManualMarketing = ({ storeBusinessNumber }) => {
    const [hoveredButton, setHoveredButton] = useState(null);
    const navigate = useNavigate();

    const location = useLocation();
    const data = location.state; // 여기서 data 꺼내기!

    
    const redirectCamera = () => {
        navigate(`/manual/marketing/camera/${storeBusinessNumber}`, { state: data });
    };

    const redirectAI = () => {
        navigate(`/manual/marketing/ai/${storeBusinessNumber}`, { state: data });
    };

    const returnHome = () => {
        navigate(`/ads/temp2/${storeBusinessNumber}`);
    }


    return (
        <div className="flex flex-col items-center justify-between h-screen px-6 pt-12 pb-10 bg-white">
            {/* 뒤로가기 아이콘 */}
            <div className="absolute left-8 top-10"
                onClick={returnHome}
            >
                <img
                    src={back}
                    alt="뒤로 가기"
                />
            </div>

            {/* 중앙 텍스트 */}
            <div className="flex flex-col items-center justify-center flex-grow pt-96">
                <h1 className="text-2xl font-bold pb-2">홍보이미지를 제작합니다.</h1>
                <p className="text-xl text-gray-500">직접 사진촬영 혹은 AI모드 중 선택해주세요</p>
            </div>

            {/* 하단 버튼 영역 */}
            <div className="pb-32">
                <div className="flex flex-row gap-3 bg-gray-200 rounded-lg px-1 py-2">
                    {/* 갤러리 버튼 */}
                    <div className="relative">
                        {hoveredButton === "gallery" && (
                            <div className="absolute -top-20 -right-14 bg-purple-500 text-white text-sm px-3 py-4 rounded-xl z-10 whitespace-nowrap w-max">
                                저장된 이미지로 콘텐츠 제작
                                <div className="absolute bottom-[-2px] right-20 w-2 h-2 bg-purple-500 rotate-45" />
                            </div>
                        )}
                        <button
                            className="flex flex-col items-center"
                            onMouseEnter={() => setHoveredButton("gallery")}
                            onMouseLeave={() => setHoveredButton(null)}
                        >
                            <img src={gallery} alt="갤러리" />
                        </button>
                    </div>

                    {/* 카메라 버튼 */}
                    <div className="relative">
                        {hoveredButton === "camera" && (
                            <div className="absolute -top-12 -right-20 bg-purple-500 text-white text-sm px-3 py-1 rounded-xl z-10 whitespace-nowrap w-max">
                                직접 이미지를 촬영하여 컨텐츠 제작
                                <div className="absolute bottom-[-2px] right-24 w-2 h-2 bg-purple-500 rotate-45" />
                            </div>
                        )}
                        <button
                            className="flex flex-col items-center"
                            onClick={redirectCamera}  
                            onMouseEnter={() => setHoveredButton("camera")}
                            onMouseLeave={() => setHoveredButton(null)}
                        >
                            <img src={camera} alt="카메라" />
                        </button>
                        
                    </div>

                    {/* AI 버튼 */}
                    <div className="relative">
                        {hoveredButton === "ai" && (
                            <div className="absolute -top-12 -right-6 bg-purple-500 text-white text-sm px-3 py-1 rounded-xl z-10 whitespace-nowrap w-max">
                                AI로 콘텐츠 제작
                                <div className="absolute bottom-[-2px] right-12 w-2 h-2 bg-purple-500 rotate-45" />
                            </div>
                        )}
                        <button
                            className="flex flex-col items-center group"
                            onClick={redirectAI}
                            onMouseEnter={() => setHoveredButton("ai")}
                            onMouseLeave={() => setHoveredButton(null)}
                        >
                            <img
                                src={hoveredButton === "ai" ? aiChoice : ai}
                                alt="AI 생성"
                            />
                        </button>
                    </div>
                </div>
            </div>


        </div>
    );
};

export default ManualMarketing;
