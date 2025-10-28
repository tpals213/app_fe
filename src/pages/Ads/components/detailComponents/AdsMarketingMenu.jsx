// src/.../AdsScrollMenu.jsx
import React, { useEffect } from "react";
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
                // 카운트는 현재 UI 미사용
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
            <h3 className="px-4 pb-3 text-lg font-extrabold text-[#0F172A]">
                나만의 홍보물 만들기
            </h3>

            {/* 기본 2열 → 글자 확대/좁은 화면에서 1열 (em 기반) */}
            <div className="px-2 grid gap-3 pb-4 grid-cols-2 max-[40em]:grid-cols-1">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => redirect(item.id)}
                        className="
              flex items-center gap-2
              w-full
              rounded-xl
              bg-[#ECF0FF] text-[#0F172A]
              shadow-sm
              hover:bg-[#E6EAFF] active:bg-[#DDE2FF]
              transition-colors
              min-h-11 h-auto py-2 px-4
              min-w-0
            "
                    >
                        <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full">
                            <img src={item.icon} alt="" className="w-5 h-5 object-contain" />
                        </span>

                        <span
                            className="
                flex-1 min-w-0 font-semibold leading-snug
                text-base
                break-keep truncate
              "
                            title={item.label}
                        >
                            {item.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AdsScrollMenu;
