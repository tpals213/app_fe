import React, { useRef, useEffect, useState } from "react";
import "../../../../styles/drag.css";
import Auto from "../../../../assets/image/main/auto_icon.png";
import Passive from "../../../../assets/image/main/camera_icon.png";
import Event from "../../../../assets/image/main/event_icon.png";
import OneToOne from "../../../../assets/image/main/1_to_1_icon.png";
// import Banner from "../../../../assets/image/main/banner_icon.png";
// import Content from "../../../../assets/image/main/content_icon.png";
// import Message from "../../../../assets/image/main/message_icon.png";
// import Name from "../../../../assets/image/main/name_icon.png";
// import Model from "../../../../assets/image/main/model_icon.png";


import { useNavigate } from "react-router-dom";
import axios from "axios";

const menuItems = [
    { id: 1, label: "AI 마케팅", icon: Auto },
    { id: 2, label: "내 사진 사용", icon: Passive },
    { id: 3, label: "이벤트 만들기", icon: Event },
    { id: 4, label: "카톡 마케팅", icon: OneToOne },
    // { id: 5, label: "AI 모델 생성", count: 0, icon: Banner },
    // { id: 6, label: "콘텐츠 제작", count: 0, icon: Content },
    // { id: 7, label: "메시지 카드", count: 0, icon: Message },
    // { id: 8, label: "네임카드", count: 0, icon: Name },
    // { id: 9, label: "AI모델생성", count: 0, icon: Model },
];

const AdsScrollMenu = ({ data }) => {

    const userId = localStorage.getItem("user_id");

    const [autoReco, setAutoReco] = useState(null);
    const [manualReco, setManualReco] = useState(null);
    const [eventReco, setEventReco] = useState(null); 
    const [directReco, setDirectReco] = useState(null);

    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/info`,
                    { userId },
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );

                const records = response.data.record || [];
                const auto = records.filter((item) => item.upload_type === "manual" && item.style <= 6).length;
                const manual = records.filter((item) => item.upload_type === "manual" && item.style >= 7).length;
                const event = records.filter((item) => item.title === "3").length;
                const direct = records.filter((item) => item.channel === 1).length;

                setAutoReco(auto);
                setManualReco(manual);
                setEventReco(event)
                setDirectReco(direct);

                localStorage.setItem("registerTag", response.data.info.register_tag);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };

        sendGenerateRequest();
    }, [userId]);

    const navigate = useNavigate();

    const redirect = (id) => {
        switch (id) {
            case 1:
                navigate(`/manual/marketing/ai`, { state: data });
                break;
            case 2:
                navigate(`/manual/marketing`, { state: data });
                break;
            case 3:
                navigate("/event/marketing", { state: data });
                break;
            default:
                navigate(`/katalk/marketing`, { state: data });
                break;
        }
    };


    const containerRef = useRef(null);
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;

    const handleMouseDown = (e) => {
        isDragging = true;
        startX = e.pageX - containerRef.current.offsetLeft;
        scrollLeft = containerRef.current.scrollLeft;
    };

    const handleMouseLeave = () => {
        isDragging = false;
    };

    const handleMouseUp = () => {
        isDragging = false;
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const walk = (x - startX) * 1; // 스크롤 속도 조절
        containerRef.current.scrollLeft = scrollLeft - walk;
    };

    return (
        // <div className="overflow-x-auto pt-4 no-scrollbar cursor-grab active:cursor-grabbing"
        <div className="fixed left-4 right-0 bottom-[104px] z-50 overflow-x-auto no-scrollbar cursor-grab active:cursor-grabbing"
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            style={{ touchAction: 'pan-x' }}
        >
            <div className="flex justify-start space-x-2 px-1">
            {/* <div className="fixed bottom-[100px] flex justify-start space-x-2 px-1"> */}
                {menuItems.map((item) => {
                    let dynamicCount = item.count; // 기본값 유지

                    if (item.id === 1 && autoReco !== null) dynamicCount = autoReco;
                    if (item.id === 2 && manualReco !== null) dynamicCount = manualReco;
                    if (item.id === 3 && eventReco !== null) dynamicCount = eventReco;
                    if (item.id === 4 && directReco !== null) dynamicCount = directReco;

                    return (
                        <button
                            key={item.id}
                            onClick={() => redirect(item.id)}
                            className="flex flex-col items-start p-2 w-28 h-28 rounded-lg shadow-md bg-[#A9BBAE80] text-white flex-shrink-0
                       hover:bg-[#B3FA60CC] active:bg-[#B3FA60CC]
                       hover:text-black active:text-black
                       transition-colors duration-200"
                        >
                            <div className="w-8 h-8 border border-white rounded-full flex items-center justify-center">
                                <img
                                    src={item.icon}
                                    alt={`${item.label} 아이콘`}
                                    className="rounded-full object-cover w-6 h-6"
                                />
                            </div>
                            <div className="text-base pt-4 font-semibold truncate">{item.label}</div>
                            <div className="text-base">{dynamicCount}</div>
                        </button>
                    );
                })}

            </div>
        </div>

    );
};

export default AdsScrollMenu;
