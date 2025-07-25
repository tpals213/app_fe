import React, { useRef, useState } from "react";
// import ai from "../../assets/manual/ai.png";
import camera from "../../assets/manual/camera.png";
import gallery from "../../assets/manual/gallery.png";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate, useLocation } from "react-router-dom";
import clsx from "clsx";

const ManualMarketing = () => {
    const [hoveredButton, setHoveredButton] = useState(null);

    const navigate = useNavigate();

    const location = useLocation();
    const data = location.state; // 여기서 data 꺼내기!
    const storeBusinessNumber = data.store_business_number
    const fileInputRef = useRef();

    const redirectGallery = () => {
        navigate(`/manual/marketing/gallery`, { state: data });
    };

    const redirectCamera = () => {
        fileInputRef.current?.click(); // ✅ 직접 열기
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            navigate("/manual/marketing/camera", {
                state: {
                    ...data,
                    imageFile: file,
                    imagePreview: reader.result,
                }
            });
        };
        reader.readAsDataURL(file);
    };



    // const redirectAI = () => {
    //     navigate(`/manual/marketing/ai`, { state: data });
    // };

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }


    return (
        <div className="flex flex-col items-center justify-between h-screen px-6 pt-12 pb-10 bg-white">
            {/* 뒤로가기 아이콘 */}
            <div className="absolute left-6 top-6"
                onClick={returnHome}
            >
                <FiArrowLeft className="w-6 h-6 text-gray-600" />
            </div>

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
                    <div className="relative">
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
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            style={{ display: "none" }}
                            onChange={handleFileChange}
                        />


                    </div>

                    {/* AI 버튼 */}
                    {/* <div className="relative">
                        {hoveredButton === "ai" && (
                            <div className="absolute -top-12 -right-6 bg-[#AA2DFF] text-white text-sm px-3 py-1 rounded-xl z-10 whitespace-nowrap w-max">
                                AI로 콘텐츠 제작
                                <div className="absolute -bottom-0.5 right-12 w-2 h-2 bg-[#AA2DFF] rotate-45" />
                            </div>
                        )}
                        <button
                            onMouseEnter={() => setHoveredButton("ai")}
                            onMouseLeave={() => setHoveredButton(null)}
                            onClick={redirectAI}
                            className={clsx(
                                "flex flex-col items-center group rounded-xl",
                                hoveredButton === "ai" ? "bg-[#BFB2FF]" : "bg-gray-200"
                            )}
                        >
                            <img src={ai} alt="AI 생성" className="" />
                        </button>

                    </div> */}
                </div>
            </div>


        </div>
    );
};

export default ManualMarketing;
