// src/.../AdsScrollMenu.jsx
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import AI from "../../../../assets/icons/HomeTab/ai_marketing.svg";
import Camera from "../../../../assets/icons/HomeTab/camera_marketing.svg";
import Event from "../../../../assets/icons/HomeTab/event_marketing.svg";
import KakaoMarketing from "../../../../assets/icons/HomeTab/kakao_marketing_empty.svg";
import { useNavigate } from "react-router-dom";

const menuItems = [
    { id: 1, label: "AI 이미지생성", icon: AI },
    { id: 2, label: "내 사진 사용", icon: Camera },
    { id: 3, label: "이벤트 만들기", icon: Event },
    { id: 4, label: "카톡 마케팅", icon: KakaoMarketing },
];

const AdsMarketingMenu = ({ data }) => {
    const navigate = useNavigate();
    const rootRef = useRef(null);
    const [stacked, setStacked] = useState(false);

    // 버튼 실제 높이 측정 → 임계치 넘으면 1열 전환
    useLayoutEffect(() => {
        if (!rootRef.current) return;

        const container = rootRef.current;
        const H_ON = 60;  // 이상이면 1열
        const H_OFF = 54; // 이하이면 2열
        let raf = 0;

        const measure = () => {
            raf = 0;
            const btn = container.querySelector("button[data-menu]");
            if (!btn) return;
            const h = btn.getBoundingClientRect().height;

            if (!stacked && h >= H_ON) setStacked(true);
            else if (stacked && h <= H_OFF) setStacked(false);
        };

        const ro = new ResizeObserver(() => {
            if (!raf) raf = requestAnimationFrame(measure);
        });
        ro.observe(container);

        // 최초 1회
        measure();

        const onResize = () => {
            if (!raf) raf = requestAnimationFrame(measure);
        };
        window.addEventListener("resize", onResize);

        return () => {
            ro.disconnect();
            window.removeEventListener("resize", onResize);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [stacked]);

    const redirect = (id) => {
        switch (id) {
            case 1:
                navigate(`/manual/marketing/ai`, { state: data });
                break;
            case 2:
                navigate(`/manual/marketing/gallery`, { state: data });
                break;
            case 3:
                navigate(`/event/marketing`, { state: data });
                break;
            default:
                navigate(`/katalk/marketing`, { state: data });
                break;
        }
    };

    return (
        <div
            ref={rootRef}
            className="w-full pt-8"
            // OS/브라우저 자동 글자확대 방지
            style={{ WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" }}
        >
            <h3
                className="px-4 pb-3 font-extrabold text-[#0F172A]"
                // px 단위로 고정 (환경 글자크기 무시)
                style={{ fontSize: 18, lineHeight: "22px" }}
            >
                나만의 홍보물 만들기
            </h3>

            {/* 기본 2열, 필요 시 1열 전환 */}
            <div className={`px-2 grid gap-3 pb-4 ${stacked ? "grid-cols-1" : "grid-cols-2"}`}>
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        data-menu
                        onClick={() => redirect(item.id)}
                        className="
              flex items-center gap-2
              w-full rounded-xl
              bg-[#ECF0FF] text-[#0F172A] shadow-sm
              hover:bg-[#E6EAFF] active:bg-[#DDE2FF] transition-colors
              min-h-11 h-auto py-2 px-4 min-w-0
            "
                        style={{ WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" }}
                    >
                        <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full">
                            <img src={item.icon} alt="" className="w-5 h-5 object-contain" />
                        </span>

                        {/* 한 줄 + 말줄임 + px 고정 */}
                        <span
                            className="flex-1 min-w-0 font-semibold break-keep truncate"
                            title={item.label}
                            style={{ fontSize: 16, lineHeight: "20px" }}
                        >
                            {item.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AdsMarketingMenu;
