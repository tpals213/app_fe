// src/.../AdsScrollMenu.jsx
import React, { useEffect, useState } from "react";
import AI from "../../../../assets/icons/HomeTab/ai_marketing.svg";
import Camera from "../../../../assets/icons/HomeTab/camera_marketing.svg";
import Event from "../../../../assets/icons/HomeTab/event_marketing.svg";
import KakaoMarketing from "../../../../assets/icons/HomeTab/kakao_marketing_empty.svg";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const menuItems = [
    { id: 1, label: "AI 이미지생성", icon: AI },
    { id: 2, label: "내 사진 사용", icon: Camera },
    { id: 3, label: "이벤트 만들기", icon: Event },
    { id: 4, label: "카톡 마케팅", icon: KakaoMarketing },
];

const AdsScrollMenu = ({ data }) => {
    const navigate = useNavigate();
    const userId = localStorage.getItem("user_id");

    // 필요하면 유지 (지금 UI에는 카운트 표시 안 함)
    // const [autoReco, setAutoReco] = useState(null);
    // const [manualReco, setManualReco] = useState(null);
    // const [eventReco, setEventReco] = useState(null);
    // const [directReco, setDirectReco] = useState(null);
    const [, setAutoReco] = useState(null);
    const [, setManualReco] = useState(null);
    const [, setEventReco] = useState(null);
    const [, setDirectReco] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/info`,
                    { userId },
                    { headers: { "Content-Type": "application/json" } }
                );
                const records = res.data.record || [];
                const auto = records.filter((r) => r.upload_type === "manual" && r.style <= 6).length;
                const manual = records.filter((r) => r.upload_type === "manual" && r.style >= 7).length;
                const event = records.filter((r) => r.title === "3").length;
                const direct = records.filter((r) => r.channel === 1).length;
                setAutoReco(auto); setManualReco(manual); setEventReco(event); setDirectReco(direct);
                localStorage.setItem("registerTag", res.data.info.register_tag);
            } catch (e) {
                console.error("추천 정보 로드 실패:", e);
            }
        };
        load();
    }, [userId]);

    const redirect = (id) => {
        switch (id) {
            case 1: navigate(`/manual/marketing/ai`, { state: data }); break;
            case 2: navigate(`/manual/marketing/gallery`, { state: data }); break;
            case 3: navigate(`/event/marketing`, { state: data }); break;
            default: navigate(`/katalk/marketing`, { state: data }); break;
        }
    };

    return (
        <div className="w-full pt-8">
            {/* 섹션 타이틀 */}
            <h3 className="px-4 pb-3 text-lg font-extrabold text-[#0F172A]">
                나만의 홍보물 만들기
            </h3>

            {/* 2×2 그리드 버튼 */}
            <div className="px-2 grid grid-cols-2 gap-3 pb-4">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => redirect(item.id)}
                        className="
                            flex items-center gap-1
                            h-11 px-4 w-full
                            rounded-xl
                            bg-[#ECF0FF] text-[#0F172A]
                            shadow-sm
                            hover:bg-[#E6EAFF] active:bg-[#DDE2FF]
                            transition-colors
                        "
                    >
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full ">
                            <img src={item.icon} alt="" className="w-5 h-5 object-contain" />
                        </span>
                        <span className="font-semibold text-base">{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AdsScrollMenu;
