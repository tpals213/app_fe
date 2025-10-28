// src/.../AdsScrollMenu.jsx
import React, { useEffect, useRef, useState } from "react";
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

    // 글자 확대 시 버튼 높이가 일정 임계치를 넘으면 1열(1x4)로 전환
    const [stacked, setStacked] = useState(false);
    const gridRef = useRef(null);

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
                // 현재 UI에 카운트 노출 안 함. 필요 시 setState 복원.
                localStorage.setItem("registerTag", res.data.info.register_tag);
            } catch (e) {
                console.error("추천 정보 로드 실패:", e);
            }
        };
        load();
    }, [userId]);

    // ✅ 핵심: 버튼 높이 관찰 → 크면 1열로 전환
    useEffect(() => {
        if (!gridRef.current) return;
        const ro = new ResizeObserver(() => {
            const btns = gridRef.current.querySelectorAll("button[data-menu-btn]");
            if (!btns.length) return;
            // 임계값: 보통 기본 높이 44~48px. 56px 넘으면 "글자 커졌다"로 간주.
            const tooTall = Array.from(btns).some((b) => b.clientHeight >= 56);
            setStacked(tooTall);
        });
        ro.observe(gridRef.current);
        return () => ro.disconnect();
    }, []);

    const redirect = (id) => {
        switch (id) {
            case 1: navigate(`/manual/marketing/ai`, { state: data }); break;
            case 2: navigate(`/manual/marketing/gallery`, { state: data }); break;
            case 3: navigate(`/event/marketing`, { state: data }); break;
            default: navigate(`/katalk/marketing`, { state: data }); break;
        }
    };

    return (
        <div className="w-full pt-8" ref={gridRef}>
            {/* 섹션 타이틀 */}
            <h3 className="px-4 pb-3 text-lg font-extrabold text-[#0F172A]">
                나만의 홍보물 만들기
            </h3>

            {/* 
        ✨ 반응형 포인트
        - 기본 2열(grid-cols-2)
        - 글자 커져 버튼이 커지면 stacked=true → 1열(grid-cols-1)
        - 또한 뷰포트가 좁거나 글자 확대가 커지면 em 기반 브레이크포인트로도 1열 전환 (max-[40em])
      */}
            <div
                className={[
                    "px-2 grid gap-3 pb-4",
                    stacked ? "grid-cols-1" : "grid-cols-2",
                    "max-[40em]:grid-cols-1", // em 기반: 사용자 글자확대 시 더 일찍 1열 전환
                ].join(" ")}
            >
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        data-menu-btn
                        onClick={() => redirect(item.id)}
                        className="
              flex items-center gap-2
              w-full
              rounded-xl
              bg-[#ECF0FF] text-[#0F172A]
              shadow-sm
              hover:bg-[#E6EAFF] active:bg-[#DDE2FF]
              transition-colors
              /* 🔒 고정 높이(h-11) 제거 → 자동 높이 + 최소 높이 */
              min-h-11 h-auto py-2 px-4
              /* 긴 텍스트 안전망 */
              min-w-0
            "
                    >
                        <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full">
                            <img src={item.icon} alt="" className="w-5 h-5 object-contain" />
                        </span>

                        {/* 글자 확대 대응: rem 기반 + 두 줄 허용 + 줄임표 보호 */}
                        <span
                            className="
                flex-1 min-w-0 font-semibold leading-snug
                text-base    /* rem 기반 → 시스템 글자확대에 비례 */
                break-keep line-clamp-2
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
