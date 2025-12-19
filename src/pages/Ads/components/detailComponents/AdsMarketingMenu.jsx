// src/.../AdsMarketingMenu.jsx
import React, { useMemo, useRef, useState } from "react";
import AI from "../../../../assets/icons/HomeTab/auto_marketing.svg";
import Camera from "../../../../assets/icons/HomeTab/camera_marketing.svg";
import Event from "../../../../assets/icons/HomeTab/event_marketing.svg";
import { useNavigate } from "react-router-dom";
import {
    addAppMessageListener,
    postToApp,
} from "../../../../bridges/appBridge";
import TokenPopup from "./TokenPopup"
import Popup from "../../../../assets/components/PopupGroup";
import { TwinColumn } from "../../../../assets/components/ButtonGroup";
import checkOn from "../../../../assets/icons/Select/check_checked.svg"
import checkOff from "../../../../assets/icons/Select/check_unchecked.svg"
import axios from "axios";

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

const POPUP_KEY = "popup";

export default function AdsMarketingMenu({ data, tokenAll }) {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [showTokenModal, setShowTokenModal] = useState(false);
    const [popupOpen, setPopupOpen] = useState(false);
    const [noPopup, setNoPopup] = useState(false); // 기본: 체크 ON
    // const popupLocal = localStorage.getItem("popup");

    const NoPopup = () => {
        setNoPopup((prev) => !prev);
    };

    const ua =
        typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    const isAndroid = useMemo(() => /Android/i.test(ua), [ua]);
    const isRN = typeof window !== "undefined" && !!window.ReactNativeWebView;
    const isAndroidRN = isAndroid && isRN;
    const isIOSRN = isRN && !isAndroidRN;

    // iOS RN & 웹: 파일 선택 후 Step1로 이동
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            navigate("/manual/marketing/gallery", {
                state: {
                    ...data,
                    imageFile: file,
                    imageDataUrl: reader.result,
                },
            });
        };
        reader.readAsDataURL(file);
    };

    const handleManual = () => {
        if (!isRN) {
            navigate("/manual/marketing/gallery", { state: data });
            return;
        }

        if (isIOSRN) {
            if (fileInputRef.current) {
                const input = fileInputRef.current;
                input.value = "";
                setTimeout(() => {
                    // 컴포넌트 살아있고 여전히 iOSRN인 경우에만 실행
                    if (input) input.click();
                }, 250); // 200~300ms 정도가 적당
            }
            return;
        }

        // 🔹 레거시 방식 대비: 기존 RN이 window.receiveCameraImage(dataUrl)를 호출하는 경우
        if (isAndroidRN) {
            const originalReceive = window.receiveCameraImage;
            window.receiveCameraImage = function (dataUri) {
                window.receiveCameraImage = originalReceive || null;

                if (!dataUri) {
                    alert("이미지 결과가 비어 있습니다.");
                    return;
                }

                try {
                    // base64 → File 변환
                    const [h, b] = dataUri.split(",");
                    const mime = h.match(/:(.*?);/)?.[1] || "image/jpeg";
                    const bin = atob(b);
                    const u8 = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);

                    const file = new File(
                        [new Blob([u8], { type: mime })],
                        "picked.jpg",
                        { type: mime }
                    );

                    navigate("/manual/marketing/gallery", {
                        state: {
                            ...data,
                            imageFile: file,
                            imageDataUrl: dataUri,
                            initialImageFromMenu: true,
                        },
                    });
                } catch (e) {
                    alert("이미지 처리에 실패했습니다.");
                }
            };

            const off = addAppMessageListener((msg) => {
                const t = msg?.type;
                const p = msg?.payload || {};

                if (t === "PICK_IMAGE_RESULT") {
                    off?.();
                    window.receiveCameraImage = originalReceive || null;

                    // base64 dataUrl 결과
                    const dataUrl =
                        p?.dataUrl ||
                        (Array.isArray(p?.dataUrls) && p.dataUrls.length > 0
                            ? p.dataUrls[0]
                            : null);

                    if (dataUrl) {
                        try {
                            const [h, b] = dataUrl.split(",");
                            const mime = h.match(/:(.*?);/)?.[1] || "image/jpeg";
                            const bin = atob(b);
                            const u8 = new Uint8Array(bin.length);
                            for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);

                            const file = new File(
                                [new Blob([u8], { type: mime })],
                                "picked.jpg",
                                { type: mime }
                            );

                            navigate("/manual/marketing/gallery", {
                                state: {
                                    ...data,
                                    imageFile: file,
                                    imageDataUrl: dataUrl,
                                    initialImageFromMenu: true,
                                },
                            });
                        } catch (e) {
                            alert("이미지 처리에 실패했습니다.");
                        }
                        return;
                    }

                    // uri만 주는 경우 – 이 경우는 뒤에서 uri 기반 처리하기로
                    if (p?.uri) {
                        navigate("/manual/marketing/gallery", {
                            state: {
                                ...data,
                                imageUri: p.uri,
                                initialImageFromMenu: true,
                            },
                        });
                        return;
                    }

                    alert("이미지 결과가 비어 있습니다.");
                }

                if (t === "PICK_IMAGE_CANCEL" || t === "PICK_IMAGE_ERROR") {
                    off?.();
                    // alert(p?.message || "이미지 선택 중 오류가 발생했습니다.");
                }
            });

            setTimeout(() => {
                try {
                    postToApp({
                        type: "OPEN_IMAGE_PICKER",
                        payload: { at: Date.now(), reason: "menu_manual" },
                    });
                } catch (_) { }
                try {
                    window.Android?.openGallery?.();
                } catch (_) { }
            }, 300);

            return;
        }

    };

    const goAuto = () => {
        navigate(`/auto/marketing/prompt/loading`, {
            state: { data: data },
        });
    }

    const onOut = () => {
        setPopupOpen(false);
    }

    const handlePopupConfirm = async () => {
        const popupValue = noPopup ? "1" : "0";

        try {
            localStorage.setItem(POPUP_KEY, popupValue);

            // 2) DB 저장 (popup: bool로 보냄 → BE에서 TINYINT(1) 0/1로 저장)
            await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/popup`, {
                user_id: data.user_id,
                popup: noPopup, // true 또는 false
            });

        } catch (e) {
            console.error("update popup pref error:", e);
            // 실패해도 일단 즉시 생성은 진행
        }

        setPopupOpen(false);
        goAuto();
    };

    const go = (id) => {
        // 공통: 토큰 없으면 TokenPopup만 띄우고 리턴
        if (tokenAll <= 0) {
            setShowTokenModal(true);
            return;
        }

        if (id === 1) {
            const serverSkip = !!data.popup; // 1 또는 true면 true

            // 2) localStorage 값
            const localPref = localStorage.getItem(POPUP_KEY); // "1" / "0" / null
            const localSkip = localPref === "1";

            // 3) 둘 중 하나라도 스킵이면 바로 goAuto
            if (serverSkip || localSkip) {
                goAuto();
                return;
            }

            // 그 외에는 팝업 띄우기
            setNoPopup(true);
            setPopupOpen(true);
            return;
        }
        // return navigate(`/auto/marketing/prompt/loading`, {
        //     state: { data: data },
        // });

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

            {/* 기본부터 2열·2행, 첫 카드가 2행 차지(좌측 큰 카드) */}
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

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
            />

            {/* 공용 토큰 팝업 */}
            <TokenPopup
                isOpen={showTokenModal}
                onClose={() => setShowTokenModal(false)}
            />
            <Popup
                isOpen={popupOpen}
                onClose={onOut}
                title="앞으로도 즉시 생성하시겠어요?"
                subtitle={
                    "즉시 생성은 AI가 추천한 옵션으로 이미지를 즉시 생성하며, 토큰이 한 개 차감됩니다."
                }

                renderButtons={
                    <>
                        <button
                            type="button"
                            className="flex items-center p-[24px] pb-[16px]"
                            onClick={NoPopup}
                        >
                            <img
                                src={noPopup ? checkOn : checkOff}
                                alt=""
                                className="pr-[8px]"
                            />
                            <span className="text-b1 text-text-default">
                                다음에 묻지 않고 진행하기
                            </span>
                        </button>
                        <TwinColumn
                            topType={"fill"}
                            topText={"즉시 생성하기"}
                            onTop={handlePopupConfirm}
                            bottomType={"empty"}
                            bottomText={"나가기"}
                            onBottom={onOut}
                        />
                    </>
                }
            />
        </div>
    );
}
