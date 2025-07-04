import React, { useState, useEffect, useRef } from "react";

import axios from "axios";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setStyleImageManualList } from "../../../../stores/styleImageSlice"; // ✅

const styleOptions = [
    { key: "1", label: "3D 이미지" },
    { key: "2", label: "실사 이미지" },
    { key: "3", label: "캐릭터/만화" },
    { key: "4", label: "레트로" },
    { key: "5", label: "AI모델" },
    { key: "6", label: "예술" },
];

const Step5 = ({ data, exData, updateData, onSubmit, onBack }) => {
    const dispatch = useDispatch();

    const [aiStyle, setAiStyle] = useState(null);
    const [selectedStyle, setSelectedStyle] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [attempted, setAttempted] = useState(false);

    const containerRef = useRef(null);
    const styleRefs = useRef({});

    const isValid = !!selectedImage;

    const [isInitialStyle, setIsInitialStyle] = useState(true);

    const imageManualList = useSelector((state) => state.styleImage.imageManualList); // ✅

    // 초기 로딩 때만 스타일 + 스크롤 설정
    useEffect(() => {
    const fetchData = async () => {
        try {
            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/style/image`,
                {
                    ...data,
                    store_name: exData.store_name,
                    road_name: exData.road_name,
                    detail_category_name: exData.detail_category_name,
                    theme: data.theme,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );

            dispatch(setStyleImageManualList(res.data.image_list));
            const styleId = String(res.data.ai_style);
            setAiStyle(styleId);

            // ✅ AI 추천 스타일은 최초 로딩에만 적용
            if (isInitialStyle) {
                setSelectedStyle(styleId);
                setIsInitialStyle(false);
            }
        } catch (err) {
            console.error("이미지 로딩 오류:", err);
            alert("이미지 불러오기 실패");
        }
    };

    fetchData();
}, [data, exData.detail_category_name, exData.road_name, exData.store_name, dispatch, isInitialStyle]);


    // 자동 스크롤은 최초에만 실행
    useEffect(() => {
        if (isInitialStyle && selectedStyle && styleRefs.current[selectedStyle]) {
            styleRefs.current[selectedStyle].scrollIntoView({
                behavior: "smooth",
                inline: "center",
            });
            setIsInitialStyle(false); // ✅ 이후엔 다시 안 하도록 플래그 false
        }
    }, [selectedStyle, isInitialStyle]);



    // 드래그 스크롤 기능
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;

    const handleMouseDown = (e) => {
        isDragging = true;
        startX = e.pageX - containerRef.current.offsetLeft;
        scrollLeft = containerRef.current.scrollLeft;
    };
    const handleMouseLeave = () => (isDragging = false);
    const handleMouseUp = () => (isDragging = false);
    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const walk = (x - startX) * 1;
        containerRef.current.scrollLeft = scrollLeft - walk;
    };

    const filteredImages = imageManualList.filter(
        (img) => String(img.design_id) === selectedStyle
    );


    return (
        <div className="p-6">
            <div className="flex justify-between items-center pb-4">
                <button onClick={onBack}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
            </div>

            <div className="pt-8 ">
                <h2 className="text-2xl font-bold pb-2">
                    어떤 <span className="text-[#654AEE]">스타일</span>을 사용하고 싶나요?
                </h2>
                {attempted && !isValid && (
                    <p className="text-sm text-red-500 pt-1">이미지를 선택해주세요.</p>
                )}
            </div>

            {/* 스타일 선택 드래그 영역 */}
            <div
                ref={containerRef}
                className="flex overflow-x-auto space-x-3 pb-6 no-scrollbar cursor-grab active:cursor-grabbing pt-8"
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
            >
                {styleOptions.map((option) => {
                    const isSelected = selectedStyle === option.key;
                    const isRecommended = aiStyle === option.key;

                    return (
                        <div
                            key={option.key}
                            ref={(el) => (styleRefs.current[option.key] = el)}
                            className="relative flex-shrink-0 w-36"
                        >
                            {isRecommended && (
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
                                    <div className="bg-[#7864F9] text-white text-2xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                                        AI추천
                                        <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                      border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                    </div>
                                </div>
                            )}
                            <button
                                onClick={() => {
                                    setSelectedStyle(option.key);
                                    updateData({ style: option.key });
                                    setSelectedImage(null);
                                }}
                                className={`w-full h-8 rounded-xl flex items-center justify-center text-center text-sm font-semibold 
                  ${isSelected
                                        ? "bg-white text-[#654AEE] border border-[#654AEE]"
                                        : "bg-white text-gray-300 border border-gray-300"}`}
                            >
                                {option.label}
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* 이미지 선택 */}
            <div className="grid grid-cols-2 gap-4 py-4 pb-16">
                {filteredImages.map((img, idx) => (
                    <img
                        key={idx}
                        src={img.path}
                        alt={`스타일 이미지 ${idx + 1}`}
                        onClick={() => {
                            setSelectedImage(img);
                            updateData({ prompt: img.prompt });
                            updateData({ style: img.design_id });
                        }}

                        className={`rounded-lg w-full object-cover cursor-pointer border-4 transition 
              ${selectedImage?.path === img.path ? "border-[#654AEE]" : "border-transparent"}`}
                    />
                ))}
            </div>

            {/* 하단 버튼 */}
            <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
                <button
                    className="w-24 py-4 rounded-lg bg-gray-400 text-white"
                    onClick={onBack}
                >
                    취소
                </button>

                <button
                    className={`flex-1 py-4 rounded-lg text-white transition ${isValid ? "bg-[#654AEE]" : "bg-gray-300"
                        }`}
                    onClick={() => {
                        setAttempted(true);
                        if (!isValid) return;
                        onSubmit();
                    }}
                    disabled={!isValid}
                >
                    다음
                </button>
            </div>
        </div>
    );
};

export default Step5;
