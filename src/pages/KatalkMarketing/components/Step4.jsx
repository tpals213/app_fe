import React, { useState, useEffect } from "react";
import ai from "../../../assets/image/manual/ai.png";
// import camera from "../../../assets/image/manual/camera.png";
import gallery from "../../../assets/image/manual/gallery.png";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import { useUIState } from "../../../bridges/uiStateContext";

const Step4 = ({ katalkData, onNext, onHome, onBack }) => {    
    // 하드웨어 뒤로키를 페이지 단위로 onBack에 연결
    const { registerPageBackHandler } = useUIState();
    useEffect(() => {
        const unregister = registerPageBackHandler(() => onBack?.());
        return () => unregister();
    }, [onBack, registerPageBackHandler]);

    // const [attempted, setAttempted] = useState(false);
    const [hoveredButton, setHoveredButton] = useState(null);

    const navigate = useNavigate();

    const redirectGallery = () => {
        navigate(`/katalk/marketing/gallery`, { state: katalkData });
    };

    // const redirectCamera = () => {
    //     navigate(`/katalk/marketing/camera`, { state: katalkData });
    // };

    // const redirectAI = () => {
    //     navigate(`/manual/marketing/ai`, { state: data });
    // };

    return (
        <div className="flex flex-col items-center justify-between h-screen px-6 pt-12 pb-10 bg-white">
            {/* 뒤로가기 아이콘 */}
            <button className="absolute left-6 top-6"
                onClick={onHome}
            >
                <X className="w-6 h-6 text-gray-600" />
            </button>

            {/* 중앙 텍스트 */}
            <div className="flex flex-col items-center justify-center flex-grow pt-60">
                <h1 className="text-xl font-bold pb-2">홍보이미지를 제작합니다.</h1>
                <p className="text-lg text-gray-500">직접 사진촬영 혹은 AI모드 중 선택해주세요</p>
            </div>

            {/* 하단 버튼 영역 */}
            <div className="pb-16">
                <div className="flex flex-row gap-3 bg-gray-200 rounded-lg py">
                    {/* 갤러리 버튼 */}
                    <div className="relative">
                        {hoveredButton === "gallery" && (
                            <div className="absolute -top-12 -right-14 bg-[#AA2DFF] text-white text-sm px-3 py-1 rounded-xl z-10 whitespace-nowrap w-max">
                                저장된 이미지로 콘텐츠 제작
                                <div className="absolute -bottom-0.5 right-20 w-2 h-2 bg-[#AA2DFF] rotate-45" />
                            </div>
                        )}
                        <button
                            className={clsx(
                                "flex flex-col items-center group rounded-xl",
                                hoveredButton === "gallery" ? "bg-[#BFB2FF]" : "bg-gray-200"
                            )}
                            onClick={redirectGallery}
                            onMouseEnter={() => setHoveredButton("gallery")}
                            onMouseLeave={() => setHoveredButton(null)}
                        >
                            <img src={gallery} alt="갤러리" />
                        </button>
                    </div>

                    {/* 카메라 버튼 */}
                    {/* <div className="relative">
                        {hoveredButton === "camera" && (
                            <div className="absolute -top-12 -right-20 bg-[#AA2DFF] text-white text-sm px-3 py-1 rounded-xl z-10 whitespace-nowrap w-max">
                                직접 이미지를 촬영하여 컨텐츠 제작
                                <div className="absolute -bottom-0.5 right-24 w-2 h-2 bg-[#AA2DFF] rotate-45" />
                            </div>
                        )}
                        <button
                            className={clsx(
                                "flex flex-col items-center group rounded-xl",
                                hoveredButton === "camera" ? "bg-[#BFB2FF]" : "bg-gray-200"
                            )}
                            onClick={redirectCamera}
                            onMouseEnter={() => setHoveredButton("camera")}
                            onMouseLeave={() => setHoveredButton(null)}
                        >
                            <img src={camera} alt="카메라" />
                        </button>

                    </div> */}

                    {/* AI 버튼 */}
                    <div className="relative">
                        {hoveredButton === "ai" && (
                            <div className="absolute -top-12 -right-6 bg-[#AA2DFF] text-white text-sm px-3 py-1 rounded-xl z-10 whitespace-nowrap w-max">
                                AI로 콘텐츠 제작
                                <div className="absolute -bottom-0.5 right-12 w-2 h-2 bg-[#AA2DFF] rotate-45" />
                            </div>
                        )}
                        <button
                            onMouseEnter={() => setHoveredButton("ai")}
                            onMouseLeave={() => setHoveredButton(null)}
                            onClick={() => { onNext() }}
                            className={clsx(
                                "flex flex-col items-center group rounded-xl",
                                hoveredButton === "ai" ? "bg-[#BFB2FF]" : "bg-gray-200"
                            )}
                        >
                            <img src={ai} alt="AI 생성" className="" />
                        </button>

                    </div>
                </div>
            </div>


        </div>
    );
};

export default Step4;
