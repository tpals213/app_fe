// src/.../AdsScrollMenu.jsx
import React, { useMemo } from "react";
import AI from "../../../../assets/icons/HomeTab/auto_marketing.svg";
import Camera from "../../../../assets/icons/HomeTab/camera_marketing.svg";
import Event from "../../../../assets/icons/HomeTab/event_marketing.svg";
import { useNavigate } from "react-router-dom";
import {
    addAppMessageListener,
    postToApp,
} from "../../../../bridges/appBridge";

const cards = [
    { id: 1, title: "즉시 생성", desc: "AI 마케팅 이미지 생성", icon: AI },
    {
        id: 2,
        title: "내 사진 사용",
        desc: "원하는 이미지로 한 번에",
        icon: Camera,
    },
    { id: 3, title: "이벤트 마케팅", desc: "특별한 날에 이벤트", icon: Event },
];

export default function AdsMarketingMenu({ data }) {
    const navigate = useNavigate();
    const ua =
        typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    const isAndroid = useMemo(() => /Android/i.test(ua), [ua]);
    const isIOS = useMemo(() => /iPhone|iPad|iPod/i.test(ua), [ua]);
    const hasRNBridge =
        typeof window !== "undefined" && !!window.ReactNativeWebView;
    const isAndroidRN = hasRNBridge && isAndroid;
    const isIOSRN = hasRNBridge && isIOS;
    const isRN = isAndroidRN || isIOSRN;

    const handleManual = () => {
        if (!isRN) {
            navigate("/manual/marketing/gallery", { state: data });
            return;
        }

        // 🔹 레거시 방식 대비: 기존 RN이 window.receiveCameraImage(dataUrl)를 호출하는 경우
        const originalReceive = window.receiveCameraImage;
        window.receiveCameraImage = function (dataUri) {
            window.receiveCameraImage = originalReceive || null; // 한 번만 처리하고 원복

            if (!dataUri) {
                alert("이미지 결과가 비어 있습니다.");
                return;
            }

            navigate("/manual/marketing/gallery", {
                state: {
                    data,
                    imageDataUrl: dataUri,
                },
            });
        };

        // 이 클릭에 대한 응답 한 번만 처리
        const off = addAppMessageListener((msg) => {
            const t = msg?.type;
            const p = msg?.payload || {};

            if (t === "PICK_IMAGE_RESULT") {
                off?.();
                window.receiveCameraImage = originalReceive || null;

                // base64 dataUrl 결과
                if (p?.dataUrl) {
                    navigate("/manual/marketing/gallery", {
                        state: { data, imageDataUrl: p.dataUrl },
                    });
                    return;
                }

                if (p?.uri) {
                    navigate("/manual/marketing/gallery", {
                        state: { data, imageUri: p.uri },
                    });
                    return;
                }

                alert("이미지 결과가 비어 있습니다.");
            }

            if (t === "PICK_IMAGE_CANCEL") {
                off?.();
                window.receiveCameraImage = originalReceive || null;
            }

            if (t === "PICK_IMAGE_ERROR") {
                off?.();
                window.receiveCameraImage = originalReceive || null;
                alert(p?.message || "이미지 선택 중 오류가 발생했습니다.");
            }
        });

        setTimeout(() => {
            try {
                postToApp({
                    type: "OPEN_IMAGE_PICKER",
                    payload: { at: Date.now(), reason: "menu_manual" },
                });
            } catch (e) {
                console.warn("OPEN_IMAGE_PICKER error", e);
            }
            if (isAndroidRN) {
                try {
                    window.Android?.openGallery?.();
                } catch (e) {
                    // 레거시 미구현이면 조용히 무시
                }
            }
        }, 300);
    };

    const go = (id) => {
        if (id === 1)
            return navigate(`/auto/marketing/prompt/loading`, {
                state: { data: data },
            });
        if (id === 2) return handleManual();
        // return navigate(`/manual/marketing/gallery`, { state: data });
        if (id === 3) return navigate(`/event/marketing`, { state: data });
    };

    return (
        <div
            className="w-full pt-8"
            style={{ WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" }}
        >
            <h3
                className="px-4 pb-3 font-extrabold text-[#0F172A]"
                style={{ fontSize: 18, lineHeight: "22px" }}
            >
                나만의 홍보물 만들기
            </h3>

            {/* ✅ 기본부터 2열·2행, 첫 카드가 2행 차지(좌측 큰 카드) */}
            <div className="px-4 grid gap-3 grid-cols-2 grid-rows-2">
                {/* LEFT: big card (row-span-2) */}
                <button
                    onClick={() => go(cards[0].id)}
                    className="row-span-2 w-full rounded-2xl bg-[#F5F6F9] text-left
                     transition-shadow p-5 flex flex-col justify-between min-h-[240px]"
                >
                    <div>
                        <div className="font-extrabold text-lg">
                            {cards[0].title}
                        </div>
                        <div className="pt-1 text-[#475569] text-xs">
                            {cards[0].desc}
                        </div>
                    </div>
                    <img
                        src={cards[0].icon}
                        alt=""
                        className="object-contain self-start"
                    />
                </button>

                {/* RIGHT TOP: small */}
                {/* RIGHT TOP: small (image top, text bottom) */}
                <button
                    onClick={() => go(cards[1].id)}
                    className="w-full rounded-2xl bg-[#F5F6F9] text-left
                    transition-shadow p-2 
                    flex flex-col items-start gap-2"
                >
                    <img
                        src={cards[1].icon}
                        alt=""
                        className=" object-contain"
                    />

                    <div className="min-w-0">
                        <div className="font-bold text-lg">
                            {cards[1].title}
                        </div>
                        <div className="text-[#64748B] text-xs">
                            {cards[1].desc}
                        </div>
                    </div>
                </button>

                {/* RIGHT BOTTOM: small (image top, text bottom) */}
                <button
                    onClick={() => go(cards[2].id)}
                    className="w-full rounded-2xl bg-[#F5F6F9] text-left
             transition-shadow p-2
             flex flex-col items-start gap-2"
                >
                    <img
                        src={cards[2].icon}
                        alt=""
                        className=" object-contain"
                    />

                    <div className="min-w-0">
                        <div className="font-bold text-lg">
                            {cards[2].title}
                        </div>
                        <div className="text-[#64748B] text-xs">
                            {cards[2].desc}
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
}
