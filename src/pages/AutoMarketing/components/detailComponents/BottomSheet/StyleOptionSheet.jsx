import React, { useRef, useEffect, useState } from "react";
import axios from "axios";

const styleOptions = [
    { key: "1", label: "3D 이미지" },
    { key: "2", label: "실사 이미지" },
    { key: "3", label: "캐릭터/만화" },
    { key: "4", label: "레트로" },
    { key: "5", label: "AI모델" },
    { key: "6", label: "예술" },
];

const StyleOptionSheet = ({ selected, recommended, onSelect, onImageClick, detail_category_name }) => {
    const [imageList, setImageList] = useState([]);

    useEffect(() => {
        const getStyleImageRequest = async () => {
            try {
                console.log(detail_category_name)
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/style/image`,{detail_category_name},
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );

                setImageList(response.data.image_list);
            } catch (error) {
                console.error("이미지 불러오는 중 오류:", error);
                alert("이미지 불러오기 실패");
            }
        };
        getStyleImageRequest();
    }, [detail_category_name]);

    // ✅ 현재 선택된 스타일의 이미지 필터링
    const filteredImages = imageList.filter(
        (img) => String(img.design_id) === selected
    );

    // 스크롤 드래그 관련
    const containerRef = useRef(null);
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;

    const handleMouseDown = (e) => {
        isDragging = true;
        startX = e.pageX - containerRef.current.offsetLeft;
        scrollLeft = containerRef.current.scrollLeft;
    };
    const handleMouseLeave = () => { isDragging = false; };
    const handleMouseUp = () => { isDragging = false; };
    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const walk = (x - startX) * 1;
        containerRef.current.scrollLeft = scrollLeft - walk;
    };

    return (
        <div className="p-2">
            <h2 className="text-2xl font-bold pb-2">AI 이미지 스타일 선택</h2>
            <p className="pb-6 text-sm text-gray-700 leading-tight">
                어떤 스타일로 홍보 이미지를 만드실지 선택해주세요. 고르기 어려우시면 AI가 추천하는 스타일을 확인해보세요.
            </p>

            {/* 스타일 선택 버튼 영역 */}
            <div
                ref={containerRef}
                className="flex overflow-x-auto space-x-2 pb-4 no-scrollbar cursor-grab active:cursor-grabbing"
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
            >
                {styleOptions.map((option) => (
                    <div key={option.key} className="relative flex-shrink-0 min-w-fit pt-8">
                        {recommended === option.key && (
                            <div className="absolute top-5 left-1/2 -translate-x-1/2 -translate-y-full z-10">
                                <div className="bg-[#7864F9] text-white text-2xs font-bold px-3 py-0.5 rounded-full relative whitespace-nowrap">
                                    AI추천
                                    <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                    border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                </div>
                            </div>
                        )}
                        <button
                            onClick={() => onSelect(option.key)}
                            className={`px-4 py-2 border rounded-full text-lg font-semibold whitespace-nowrap 
                ${selected === option.key
                                    ? "border-[#7864F9] text-[#7864F9] font-bold"
                                    : "border-gray-300 text-gray-500"}`}
                        >
                            {option.label}
                        </button>
                    </div>
                ))}
            </div>

            {/* 필터링된 이미지 출력 */}
            <div className="grid grid-cols-3 gap-3">
                {filteredImages.map((img, idx) => (
                    <img
                        key={idx}
                        src={img.path}
                        onClick={() => onImageClick(img.prompt)} // ✅ 이미지 클릭 시 부모로 전달
                        alt={`style-${selected}-${idx}`}
                        className="w-full rounded-lg object-cover cursor-pointer"
                    />
                ))}
            </div>
        </div>
    );
};

export default StyleOptionSheet;
