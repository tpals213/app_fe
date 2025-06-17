import React, { useRef } from "react";
import "../../../../styles/drag.css";
import Auto from "../../../../assets/main/auto_icon.png";
import Passive from "../../../../assets/main/camera_icon.png";
import Event from "../../../../assets/main/event_icon.png";
import OneToOne from "../../../../assets/main/1_to_1_icon.png";
import Thanks from "../../../../assets/main/thanks_greeting_icon.png";
import Record from "../../../../assets/main/marketing_record_icon.png";
import { useNavigate } from "react-router-dom";

const menuItems = [
    { id: 1, label: "자동 마케팅", count: 246, icon: Auto },
    { id: 2, label: "수동 마케팅", count: 8, icon: Passive },
    { id: 3, label: "이벤트", count: 3, icon: Event },
    { id: 4, label: "1:1 마케팅", count: 59, icon: OneToOne },
    { id: 5, label: "감사인사", count: 3, icon: Thanks },
    { id: 6, label: "마케팅 기록", count: 852, icon: Record },
];

const AdsScrollMenu = ({ data }) => {

    const navigate = useNavigate();

    const redirect = (id) => {
        switch (id) {
            case 1:
                navigate(`/auto/marketing/${data.store_business_number}`, { state: data });
                break;
            case 2:
                navigate(`/manual/marketing/${data.store_business_number}`, { state: data });
                break;
            case 3:
                navigate("/event");
                break;
            default:
                navigate("/manual");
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
        <div className="overflow-x-auto pt-4 no-scrollbar cursor-grab active:cursor-grabbing"
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
        >
            <div className="flex justify-start space-x-2 px-2">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => redirect(item.id)}
                        className="flex flex-col items-start p-3 w-28 h-28 rounded-lg shadow-md bg-gray-300 text-white flex-shrink-0
                           hover:bg-[#B3FA60CC] active:bg-[#B3FA60CC]
                           hover:text-black active:text-black
                           transition-colors duration-200"
                    >
                        <div className="w-8 h-8 bg-gray-500 rounded-full mb-2 flex items-center justify-center">
                            <img
                                src={item.icon}
                                alt={`${item.label} 아이콘`}
                                className="rounded-full object-cover w-6 h-6"
                            />
                        </div>
                        <div className="text-sm font-semibold truncate">{item.label}</div>
                        <div className="text-sm">{item.count}</div>
                    </button>
                ))}
            </div>
        </div>

    );
};

export default AdsScrollMenu;
