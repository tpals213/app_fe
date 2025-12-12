import React, { useRef, useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import clsx from "classnames";
import ManualMarketingOptions from "../ManualMarketingCamera/components/ManualMarketingCameraOptions";
import CameraChannelOptionSheet from "../ManualMarketingCamera/components/CameraChannelOptionSheet";
import CameraTitleOptionSheet from "../ManualMarketingCamera/components/CameraTitleOptionSheet";
import CameraAgeOptionSheet from "../ManualMarketingCamera/components/CameraAgeOptionSheet";
import CameraStyleOptionSheet from "../ManualMarketingCamera/components/CameraStyleOptionSheet";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { X } from "lucide-react";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";

export default function ManualMarketingGallery() {
    const navigate = useNavigate();
    const { state: data } = useLocation();
    const initialFromMenu = data?.initialImageFromMenu;
    const initialImageFile = data?.imageFile ?? null;
    const initialImagePreview = data?.imageDataUrl || data?.imageUri || undefined;

    // ── 환경 판별 ─────────────────────────────────────────────
    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    const isAndroid = useMemo(() => /Android/i.test(ua), [ua]);
    const isRN = typeof window !== "undefined" && !!window.ReactNativeWebView;
    const isAndroidRN = isAndroid && isRN;

    // ── 이미지 상태 ───────────────────────────────────────────
    const fileInputRef = useRef(null);
    const [imageFile, setImageFile] = useState(initialImageFile);
    const [imagePreview, setImagePreview] = useState(initialImagePreview);

    // ── 옵션/시트 ────────────────────────────────────────────
    const [selectedChannel, setSelectedChannel] = useState("홍보채널");
    const [selectedTitle, setSelectedTitle] = useState("맞춤주제");
    const [selectedAge, setSelectedAge] = useState("대상고객");
    const [selectedStyle, setSelectedStyle] = useState("스타일");
    const [selectedBgPrompt, setSelectedBgPrompt] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("");
    const [activeSheet, setActiveSheet] = useState(null);
    const [titleChosen, setTitleChosen] = useState(false);

    const [customText, setCustomText] = useState("");
    const [styleMsg, setStyleMsg] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loading, setLoading] = useState(false);

    // ── AI 추천 기본값 ───────────────────────────────────────
    const channel = localStorage.getItem("aiChannel") || "1";
    const title = localStorage.getItem("aiTitle") || "1";
    const age = localStorage.getItem("aiAge") || "3";
    const style = localStorage.getItem("aiStyle") || "1";

    const channelMap = { "1": "카카오톡", "2": "인스타 스토리", "3": "인스타 게시물", "6": "네이버 밴드" };
    const titleMap = { "1": "매장 홍보", "2": "상품소 개", "3": "이벤트" };
    const styleMap = { "7": "원본 사용", "8": "배경만 제거", "9": "배경 AI변경", "10": "필터" };
    const ageMap = { "1": "10대", "2": "20대", "3": "30대", "4": "40대", "5": "50대", "6": "60대 이상" };

    const aiChannel = channelMap[channel] || "홍보채널";
    const aiTitle = titleMap[title] || "맞춤주제";
    const aiStyle = styleMap[style] || "스타일";
    const aiAge = ageMap[age] || "대상고객";

    // ── 중복 트리거 방지(마운트 당 1회) ──────────────────────
    const triggeredRef = useRef(false);

    // ── RN → 웹 브리지 수신 ─────────────────────────────────
    useEffect(() => {
        const off = addAppMessageListener((msg) => {
            const t = msg?.type;
            const p = msg?.payload || {};

            if (t === "PICK_IMAGE_RESULT") {
                if (p?.dataUrl) {
                    try {
                        setImagePreview(p.dataUrl);
                        const [h, b] = p.dataUrl.split(",");
                        const mime = h.match(/:(.*?);/)?.[1] || "image/jpeg";
                        const bin = atob(b);
                        const u8 = new Uint8Array(bin.length);
                        for (let i = 0; i < bin.length; i++) u8[i] = b.charCodeAt(i);
                        const file = new File([new Blob([u8], { type: mime })], "picked.jpg", { type: mime });
                        setImageFile(file);
                        return;
                    } catch (e) {
                        alert("이미지 처리 실패: " + (e?.message || e));
                        navigate(-1);
                        return;
                    }
                }
                if (p?.uri) {
                    goNext({ imageUri: p.uri });
                    return;
                }
                if (imageFile || imagePreview) {
                    return;
                }
                alert("이미지 결과가 비어 있습니다.");
                navigate(-1);
            }

            if (t === "PICK_IMAGE_CANCEL") navigate(-1);
            if (t === "PICK_IMAGE_ERROR") {
                alert(p?.message || "이미지 선택 오류");
                navigate(-1);
            }

            // ACK/INSTALLATION_ID 수신 시 아직 안 쐈다면 즉시 한 번 발사
            if ((t === "WEB_READY_ACK" || t === "INSTALLATION_ID") && isAndroidRN && !triggeredRef.current) {
                triggeredRef.current = true;
                try { postToApp({ type: "OPEN_IMAGE_PICKER", payload: { at: Date.now(), reason: "after_ack" } }); } catch { }
            }
        });
        return () => { try { off?.(); } catch { } };
    }, [navigate, isAndroidRN]);

    // 레거시 base64 콜백
    useEffect(() => {
        window.receiveCameraImage = function (dataUri) {
            setImagePreview(dataUri);
            try {
                const [h, b] = dataUri.split(",");
                const mime = h.match(/:(.*?);/)?.[1] || "image/jpeg";
                const bin = atob(b);
                const u8 = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
                const file = new File([new Blob([u8], { type: mime })], "captured.jpg", { type: mime });
                setImageFile(file);
            } catch (err) {
                alert("❌ base64 처리 실패\n" + (err?.message || JSON.stringify(err)));
            }
        };
    }, []);

    // ── 진입 트리거: 안드로이드RN은 즉시/폴백, 그 외는 파일창 ─────────
    useEffect(() => {
        if (triggeredRef.current) return;

        if (initialFromMenu || initialImageFile || initialImagePreview) return;

        triggeredRef.current = true;

        triggeredRef.current = true;

        if (isAndroidRN) {
            // 즉시 한 번
            try { postToApp({ type: "OPEN_IMAGE_PICKER", payload: { at: Date.now(), reason: "mount_fire" } }); } catch { }

            // 1초 폴백 한 번 더 (ACK 못 받는 경우 대비)
            const t = setTimeout(() => {
                try { postToApp({ type: "OPEN_IMAGE_PICKER", payload: { at: Date.now(), reason: "fallback_fire" } }); } catch { }
                // 아주 옛날 외주 브리지 호환
                try { window.Android?.openGallery?.(); } catch { }
            }, 300);
            return () => clearTimeout(t);
        }

        // 브라우저: 자동 클릭 시도 + 실패 시 버튼으로
        const t = setTimeout(() => {
            try {
                fileInputRef.current?.click();
            } catch { }
        }, 300);
        return () => clearTimeout(t);
    }, [isAndroidRN]);

    // 브라우저 파일 선택
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        const reader = new FileReader();
        reader.onload = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    // 네이티브/브라우저 수동 버튼 (항상 노출)
    const openPickerManually = () => {
        if (isAndroidRN) {
            try { postToApp({ type: "OPEN_IMAGE_PICKER", payload: { at: Date.now(), reason: "manual_button" } }); } catch { }
            try { window.Android?.openGallery?.(); } catch { }
        } else {
            fileInputRef.current?.click();
        }
    };

    // 뒤로가기 호환
    useEffect(() => {
        window.onCameraCancelled = () => navigate(-1);
    }, [navigate]);

    const goNext = ({ imageFile, imageUri }) => {
        navigate("/manual/marketing/camera/loading", {
            replace: true,
            state: {
                imageFile,
                imageUri,
                channel: selectedChannel,
                title: selectedTitle,
                age: selectedAge,
                style: selectedStyle,
                bg_prompt: selectedBgPrompt,
                filter: selectedFilter,
                category: data?.detail_category_name,
                store_name: data?.store_name,
                road_name: data?.road_name,
                district_name: data?.district_name,
                main: data?.main,
                temp: data?.temp,
                data,
                customText,
            },
        });
    };

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber: data?.store_business_number } });
    };

    const aiReco = async () => {
        setLoading(true);
        setTimeout(() => {
            setStyleMsg(true);
            setSelectedChannel(channelMap[channel] || "홍보채널");
            setSelectedTitle(titleMap[title] || "맞춤주제");
            setTitleChosen(true); // 주제 선택됨 처리 (맞춤주제 + customText 빈칸도 OK
            setSelectedStyle(styleMap[style] || "스타일");
            setSelectedAge(ageMap[age] || "대상고객");
            setLoading(false);
        }, 700);
    };

    const isAllSelected = ![
        !imageFile,
        selectedChannel === "홍보채널",
        // selectedTitle === "맞춤주제",
        !titleChosen,
        selectedAge === "대상고객",
        selectedStyle === "스타일",
    ].some(Boolean);

    const onGenerate = () => {
        if (!selectedStyle) return alert("스타일을 선택해주세요.");
        if (!imageFile) return alert("이미지를 먼저 선택해주세요.");
        setIsLoading(true);
        setTimeout(() => {
            goNext({ imageFile });
            setIsLoading(false);
        }, 500);
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <div className="flex flex-col p-4">
                {/* 숨김 파일 입력(브라우저 전용) */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />

                {/* 헤더 */}
                <div className="flex justify-between items-center pb-4 pt-2">
                    <button onClick={returnHome}><X className="w-6 h-6 text-gray-600" /></button>
                    <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                    <span className="w-6" />
                </div>

                {/* 수동 열기 버튼(항상 표시) */}
                <div className="flex justify-center">
                    <button
                        className="mt-2 px-4 py-2 rounded-md border text-sm"
                        onClick={openPickerManually}
                    >
                        {isAndroidRN ? "사진 선택 (앱 열기)" : "사진 선택 (파일 열기)"}
                    </button>
                </div>

                {/* 이미지 미리보기 */}
                <div className="justify-center items-center flex mt-3">
                    {imagePreview ? (
                        <img src={imagePreview} alt="촬영 이미지" className="object-cover max-h-[80vh]" />
                    ) : (
                        <div className="h-[140px] w-full flex items-center justify-center text-gray-400">
                            이미지 미리보기
                        </div>
                    )}
                </div>
            </div>

            {styleMsg && <div className="px-6 pt-2 text-center">스타일 버튼을 눌러 스타일을 선택해주세요</div>}

            <ManualMarketingOptions
                selectedChannel={selectedChannel}
                selectedTitle={selectedTitle}
                selectedAge={selectedAge}
                selectedStyle={selectedStyle}
                onOpenSheet={(key) => setActiveSheet(key)}
            />

            {/* 하단 버튼 */}
            <div className="sticky bottom-0 bg-white px-6 pt-4 pb-6 z-10">
                <div className="flex gap-4">
                    <button
                        className="bg-[#7864F9] text-white rounded-xl py-3 w-full flex justify-center items-center"
                        onClick={aiReco}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>
                                <span className="text-base">AI자동추천</span>
                                <span className="text-base pl-2">+</span>
                            </>
                        )}
                    </button>
                    <button
                        className={clsx(
                            "rounded-xl w-full py-3 text-white",
                            "flex justify-center items-center",
                            isAllSelected ? "bg-[#7864F9]" : "bg-gray-200 cursor-not-allowed"
                        )}
                        disabled={!isAllSelected || isLoading}
                        onClick={onGenerate}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>이미지 생성</>
                        )}
                    </button>
                </div>
            </div>

            <BottomSheet
                isOpen={!!activeSheet}
                onClose={() => setActiveSheet(null)}
                height={
                    activeSheet === "channel" ? "h-[43%]"
                        : activeSheet === "title" ? "h-[70%]"
                            : activeSheet === "age" ? "h-[30%]"
                                : activeSheet === "style" ? "h-[25%]"
                                    : "h-[43%]"
                }
            >
                {activeSheet === "channel" && (
                    <CameraChannelOptionSheet
                        selected={selectedChannel}
                        aiRecommended={aiChannel}
                        onSelect={(val) => { setSelectedChannel(val); setActiveSheet(null); }}
                    />
                )}
                {activeSheet === "title" && (
                    <CameraTitleOptionSheet
                        selected={selectedTitle}
                        aiRecommended={aiTitle}
                        customText={customText}
                        setCustomText={setCustomText}
                        data={data}
                        onSelect={(val, text) => {
                            setSelectedTitle(val);
                            if (typeof text === "string") setCustomText(text);
                            setTitleChosen(true);  // 주제 선택됨(맞춤주제 포함, customText는 비어도 O)
                            setActiveSheet(null);
                        }}
                        onClose={() => setActiveSheet(null)}
                    />
                )}
                {activeSheet === "age" && (
                    <CameraAgeOptionSheet
                        selected={selectedAge}
                        aiRecommended={aiAge}
                        onSelect={(val) => { setSelectedAge(val); setActiveSheet(null); }}
                    />
                )}
                {activeSheet === "style" && (
                    <CameraStyleOptionSheet
                        selected={selectedStyle}
                        aiRecommended={aiStyle}
                        onSelect={(val, prompt, filter) => {
                            setSelectedStyle(val);
                            setSelectedBgPrompt(prompt || "");
                            setSelectedFilter(filter || "");
                            setActiveSheet(null);
                            setStyleMsg(false);
                        }}
                    />
                )}
            </BottomSheet>
        </div>
    );
}
