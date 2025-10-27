import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "classnames";
import ManualMarketingOptions from "../ManualMarketingCamera/components/ManualMarketingCameraOptions";
import CameraChannelOptionSheet from "../ManualMarketingCamera/components/CameraChannelOptionSheet"; // ✅ 추가
import CameraTitleOptionSheet from "../ManualMarketingCamera/components/CameraTitleOptionSheet";
import CameraAgeOptionSheet from "../ManualMarketingCamera/components/CameraAgeOptionSheet";
import CameraStyleOptionSheet from "../ManualMarketingCamera/components/CameraStyleOptionSheet";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { X } from "lucide-react";
// import axios from "axios";
import { useLocation } from "react-router-dom";


const ManualMarketingGallery = () => {
    const [styleMsg, setStyleMsg] = useState(false);
    // const [revealReco, setRevealReco] = useState(false); // 추천값 표시 애니메이션용
    const delayTimerRef = useRef(null)

    const [customText, setCustomText] = useState("");

    useEffect(() => {
        return () => {
            if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
        };
    }, []);


    useEffect(() => {
        if (typeof window !== "undefined") {
            if (window.Android?.openGallery) {
                window.Android.openGallery(); // ✅ 안드로이드에서 갤러리 열기
            } else if (fileInputRef.current) {
                fileInputRef.current.click(); // ✅ 일반 브라우저용
            }
        }
    }, []);

    useEffect(() => {
        if (typeof window !== "undefined") {
            window.receiveCameraImage = function (dataUri) {
                setImagePreview(dataUri);  // ✅ <img src={...} />
                try {
                    // ✅ base64 → Blob 변환
                    const arr = dataUri.split(',');
                    if (!arr[1]) throw new Error("base64 데이터 없음");

                    const mime = arr[0].match(/:(.*?);/)[1];
                    const bstr = atob(arr[1]);  // ← 여기서 자주 실패함

                    let n = bstr.length;
                    const u8arr = new Uint8Array(n);
                    while (n--) {
                        u8arr[n] = bstr.charCodeAt(n);
                    }

                    const blob = new Blob([u8arr], { type: mime });
                    const file = new File([blob], "captured.jpg", { type: mime });
                    setImageFile(file);  // ✅ 다음 단계로 전달

                } catch (err) {
                    alert("❌ base64 처리 실패\n" + (err?.message || JSON.stringify(err)));
                }
            };
        }
    }, []);



    const navigate = useNavigate();
    const location = useLocation();
    const data = location.state;
    const fileInputRef = useRef();
    const [imageFile, setImageFile] = useState(null); // ← 추가
    // const [imagePreview, setImagePreview] = useState(SujiImage);
    const [imagePreview, setImagePreview] = useState();
    const [selectedChannel, setSelectedChannel] = useState("홍보채널");
    const [selectedTitle, setSelectedTitle] = useState("맞춤주제")
    const [selectedAge, setSelectedAge] = useState("대상고객")
    const [selectedStyle, setSelectedStyle] = useState("스타일")
    const [selectedBgPrompt, setSelectedBgPrompt] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("");

    const [activeSheet, setActiveSheet] = useState(null); // ✅ "channel" | "age" | "title" 등

    const [isLoading, setIsLoading] = useState(false)
    const [loading, setLoading] = useState(false);

    const channel = localStorage.getItem("aiChannel") || "1";
    const title = localStorage.getItem("aiTitle") || "1";
    const age = localStorage.getItem("aiAge") || "3";
    const style = localStorage.getItem("aiStyle") || "1";

    const channelMap = {
        "1": "카카오톡",
        "2": "인스타 스토리",
        "3": "인스타그램",
        // "4": "블로그"
    };
    const titleMap = {
        "1": "매장홍보",
        "2": "상품소개",
        "3": "이벤트",
    };
    const styleMap = {
        "7": "원본 사용",
        "8": "배경만 제거",
        "9": "배경 AI변경",
        "10": "필터",
    };

    const ageMap = {
        "1": "10대",
        "2": "20대",
        "3": "30대",
        "4": "40대",
        "5": "50대",
        "6": "60대 이상",
    };

    const aiChannel = channelMap[channel] || "홍보채널"
    const aiTitle = titleMap[title] || "맞춤주제"
    const aiStyle = styleMap[style] || "스타일"
    const aiAge = ageMap[age] || "대상고객"

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setImageFile(file); // ← 파일 저장

        const reader = new FileReader();
        reader.onload = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const returnHome = () => {
        navigate(`/ads/main`, { state: { storeBusinessNumber: data.store_business_number } });
    }

    // AI자동추천 값 받기
    const aiReco = async () => {
        setLoading(true)
        // setRevealReco(false);
        if (delayTimerRef.current) clearTimeout(delayTimerRef.current);

        delayTimerRef.current = setTimeout(() => {
            setStyleMsg(true);

            setSelectedChannel(channelMap[channel] || "홍보채널");
            setSelectedTitle(titleMap[title] || "맞춤주제");
            setSelectedStyle(styleMap[style] || "스타일");
            setSelectedAge(ageMap[age] || "대상고객");
            // requestAnimationFrame(() => setRevealReco(true));
            setLoading(false);
        }, 700); // 0.7초 후 실행   
    };

    const isAllSelected = ![
        selectedChannel === "홍보채널",
        selectedTitle === "맞춤주제",
        selectedAge === "대상고객",
        selectedStyle === "스타일"
    ].some(Boolean);


    // 선택된 값들로 템플릿 생성
    // 분기 나누기
    const onGenerate = () => {
        if (!!selectedStyle) {
            handleImage();
        } else {
            alert("스타일을 선택해주세요.");
        }
    };

    // loading으로 전송
    const handleImage = async () => {
        setIsLoading(true);

        try {
            // ✅ 0.5초 대기
            await new Promise((res) => setTimeout(res, 500));
            navigate("/manual/marketing/camera/loading", {
                state: {
                    imageFile,
                    channel: selectedChannel,
                    title: selectedTitle,
                    age: selectedAge,
                    style: selectedStyle,
                    bg_prompt: selectedBgPrompt,
                    filter: selectedFilter,
                    category: data.detail_category_name,
                    store_name: data.store_name,
                    road_name: data.road_name,
                    district_name: data.district_name,
                    main: data.main,
                    temp: data.temp,
                    data: data,
                    customText: customText,
                }
            });
        } finally {
            setIsLoading(false);
        }
    };



    // // 배경 AI 변환
    // const handleGenerateAIBackground = async () => {
    //     setIsLoading(true)

    //     const kakaoJsKey = process.env.REACT_APP_KAKAO_JS_API_KEY;
    //     if (!kakaoJsKey) {
    //         console.error("Kakao JavaScript Key가 설정되지 않았습니다.");
    //         return;
    //     }

    //     if (!window.Kakao) {
    //         const script = document.createElement("script");
    //         script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
    //         script.async = true;
    //         script.onload = () => {
    //             if (!window.Kakao.isInitialized()) {
    //                 window.Kakao.init(kakaoJsKey);
    //             }
    //             handleGenerateAIBackground(); // ✅ 인자 없이 재호출
    //         };
    //         document.body.appendChild(script);
    //         return;
    //     }

    //     if (!window.Kakao.isInitialized()) {
    //         window.Kakao.init(kakaoJsKey);
    //     }

    //     let uploadedImageUrl = null;
    //     try {
    //         const response = await window.Kakao.Share.uploadImage({ file: [imageFile] });
    //         if (response?.infos?.original?.url) {
    //             uploadedImageUrl = response.infos.original.url;
    //         } else {
    //             console.error("❌ 카카오 이미지 업로드 실패 (응답 없음):", response);
    //             return;
    //         }
    //     } catch (uploadError) {
    //         console.error("❌ 카카오 이미지 업로드 중 오류 발생:", uploadError);
    //         return;
    //     } finally {
    //         setIsLoading(false)
    //     }

    //     navigate("/manual/marketing/camera/loading", {
    //         state: {
    //             imageFile,
    //             imageUrl: uploadedImageUrl,
    //             channel: selectedChannel,
    //             title: selectedTitle,
    //             age: selectedAge,
    //             style: selectedStyle,
    //             category: data.detail_category_name,
    //             store_name: data.store_name,
    //             road_name: data.road_name,
    //             district_name: data.district_name,
    //             main: data.main,
    //             temp: data.temp,
    //             data: data
    //         }
    //     });
    // };

    useEffect(() => {
        if (typeof window === "undefined") return;

        const handleFocus = () => {
            // focus 발생 후 일정 시간 후 imageFile 상태 확인
            setTimeout(() => {
                const input = fileInputRef.current;
                if (input?.files?.length === 0) {
                    navigate(-1); // 실제 선택 안 했을 때만 뒤로 감
                }
            }, 300);
        };

        window.addEventListener("focus", handleFocus);
        return () => window.removeEventListener("focus", handleFocus);
    }, [navigate]);

    useEffect(() => {
        // ✅ 네이티브에서 실패 알림 받을 함수 등록
        window.onCameraCancelled = () => {
            navigate(-1);  // 또는 returnHome();
        };
    }, [navigate]);


    return (
        <div className="min-h-screen flex flex-col bg-white">
            <div className="flex flex-col p-4">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />

                {/* 헤더 */}
                <div className="flex justify-between items-center pb-4 pt-2">
                    <button onClick={returnHome}>
                        <X className="w-6 h-6 text-gray-600" />
                    </button>
                    <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                    <span className="w-6" />
                </div>

                {/* 이미지 미리보기 */}
                <div className="justify-center items-center flex">
                    <img
                        src={imagePreview}
                        alt="촬영 이미지"
                        className="object-cover max-h-[80vh]"
                    />
                </div>
            </div>

            {/* <div
                className={`transition-all duration-700 ease-out
                            ${revealReco ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
                > */}
            {styleMsg && (<div className="px-6 pt-2 text-center">스타일 버튼을 눌러 스타일을 선택해주세요</div>)}
            {/* </div> */}
            {/* 옵션 버튼들 */}
            <ManualMarketingOptions
                selectedChannel={selectedChannel}
                selectedTitle={selectedTitle}
                selectedAge={selectedAge}
                selectedStyle={selectedStyle}
                onOpenSheet={(key) => setActiveSheet(key)}
            />

            {/* 바텀 버튼 */}
            <div className="sticky bottom-0 bg-white px-6 pt-4 pb-6  z-10">
                <div className="flex gap-4">
                    <button
                        className="bg-[#7864F9] text-white rounded-xl py-3 w-full flex justify-center items-center"
                        onClick={aiReco}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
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
                            <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <>
                                이미지 생성
                            </>
                        )}
                    </button>
                </div>
            </div>


            <BottomSheet
                isOpen={!!activeSheet}
                onClose={() => setActiveSheet(null)}
                height={
                    activeSheet === "channel" ? "h-[43%]" :
                        activeSheet === "title" ? "h-[70%]" :
                            activeSheet === "age" ? "h-[30%]" :
                                activeSheet === "style" ? "h-[25%]" :
                                    "h-[43%]"
                }
            >
                {activeSheet === "channel" && (
                    <CameraChannelOptionSheet
                        selected={selectedChannel}
                        aiRecommended={aiChannel}
                        onSelect={(val) => {
                            setSelectedChannel(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "title" && (
                    <CameraTitleOptionSheet
                        selected={selectedTitle}
                        aiRecommended={aiTitle}
                        customText= {customText}
                        setCustomText= {setCustomText}
                        data= {data}
                        onSelect={(val, text) => {
                            setSelectedTitle(val);
                            if (typeof text === "string") setCustomText(text);
                            setActiveSheet(null);
                        }}
                        onClose={() => setActiveSheet(null)}
                    />
                )}
                {activeSheet === "age" && (
                    <CameraAgeOptionSheet
                        selected={selectedAge}
                        aiRecommended={aiAge}
                        onSelect={(val) => {
                            setSelectedAge(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
                {activeSheet === "style" && (
                    <CameraStyleOptionSheet
                        selected={selectedStyle}
                        aiRecommended={aiStyle}
                        onSelect={(val, prompt, filter) => {
                            setSelectedStyle(val);
                            setSelectedBgPrompt(prompt || "");
                            setSelectedFilter(filter || "")
                            setActiveSheet(null);
                            setStyleMsg(false); // 스타일 선택 후 메시지 숨김
                        }}
                    />
                )}
            </BottomSheet>

        </div>
    );
};

export default ManualMarketingGallery;
