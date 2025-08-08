import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "classnames";
import ManualMarketingOptions from "../../ManualMarketing/components/ManualMarketingCamera/components/ManualMarketingCameraOptions";
import CameraChannelOptionSheet from "../../ManualMarketing/components/ManualMarketingCamera/components/CameraChannelOptionSheet"; // ✅ 추가
import CameraTitleOptionSheet from "../../ManualMarketing/components/ManualMarketingCamera/components/CameraTitleOptionSheet";
import CameraAgeOptionSheet from "../../ManualMarketing/components/ManualMarketingCamera/components/CameraAgeOptionSheet";
import CameraStyleOptionSheet from "../../ManualMarketing/components/ManualMarketingCamera/components/CameraStyleOptionSheet";
import BottomSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
// import axios from "axios";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";

const EventMarketingCamera = () => {

    useEffect(() => {
        if (typeof window !== "undefined") {
            if (window.Android?.openCamera) {
                // ✅ Android WebView 환경: 네이티브에 카메라 열기 요청
                window.Android.openCamera();
            } else if (fileInputRef.current) {
                // ✅ 일반 웹 브라우저 환경: 파일 선택창 열기
                fileInputRef.current.click();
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
    const data = location.state.data;
    const fileInputRef = useRef();
    const [imageFile, setImageFile] = useState(null);

    // const [imagePreview, setImagePreview] = useState(SujiImage);
    const [imagePreview, setImagePreview] = useState();
    const [selectedChannel, setSelectedChannel] = useState("홍보채널");
    const [aiChannel, setAiChannel] = useState("")
    const [selectedTitle, setSelectedTitle] = useState("이벤트")
    const [aiTitle, setAiTitle] = useState('')
    const [selectedAge, setSelectedAge] = useState("대상고객")
    const [aiAge, setAiAge] = useState('')
    const [selectedStyle, setSelectedStyle] = useState("스타일")
    const [aiStyle, setAiStyle] = useState("")

    const [activeSheet, setActiveSheet] = useState(null); // ✅ "channel" | "age" | "title" 등

    const [isLoading, setIsLoading] = useState(false)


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


    useEffect(() => {
        if (data) {
            // 기본값 설정
            if (data.age) setSelectedAge(data.age);
            if (data.channel === "카카오톡") setSelectedChannel(data.channel);
            else if (data.channel === "블로그") setSelectedChannel(data.channel)
            else if (data.subChannel === "스토리") setSelectedChannel("인스타 스토리");
            else setSelectedChannel("인스타그램");

            setSelectedTitle("이벤트");

            // aiRec이 존재하면 AI 추천값도 함께 설정
            const aiRec = data.aiRec;
            if (aiRec) {
                const channelMap = {
                    "1": "카카오톡",
                    "2": "인스타 스토리",
                    "3": "인스타그램",
                };
                const titleMap = {
                    "1": "매장홍보",
                    "2": "상품소개",
                    "3": "이벤트",
                };
                const styleMap = {
                    "7": "원본 사용",
                    "8": "배경만 제거",
                    // "9": "배경 AI변경",
                };

                // 채널
                if (aiRec.channel) {
                    const mappedChannel = channelMap[aiRec.channel] || "홍보채널";
                    setAiChannel(mappedChannel);
                }

                // 타이틀
                if (aiRec.title) {
                    const mappedTitle = titleMap[aiRec.title] || "이벤트";
                    setAiTitle(mappedTitle);
                }

                // 스타일
                if (aiRec.style) {
                    const mappedStyle = styleMap[aiRec.style] || "스타일";
                    setSelectedStyle(mappedStyle);
                    setAiStyle(mappedStyle);
                }

                // 연령대
                if (aiRec.female_text) {
                    const raw = aiRec.female_text;
                    const matched = raw.match(/(10|20|30|40|50|60)대( 이상)?/)?.[0];
                    const mappedAge = matched === "60대 이상" ? "60대이상" : matched;
                    if (mappedAge) {
                        setAiAge(mappedAge);
                    }
                }
            }
        }
    }, [data]);

    const isAllSelected = ![
        selectedChannel === "홍보채널",
        selectedTitle === "맞춤주제",
        selectedAge === "대상고객",
        selectedStyle === "스타일"
    ].some(Boolean);


    // 선택된 값들로 템플릿 생성
    // 분기 나누기
    const onGenerate = () => {
        switch (selectedStyle) {
            case "원본 사용":
                handleGenerateRemoveBg();
                break;
            case "배경만 제거":
                handleGenerateRemoveBg();
                break;
            case "배경 AI변경":
                handleGenerateAIBackground();
                break;
            // case "필터":
            //     handleGenerateWithFilter();
            //     break;
            default:
                alert("스타일을 선택해주세요.");
        }
    };

    // 원본 사용 또는 배경 제거
    const handleGenerateRemoveBg = async () => {
        navigate("/event/marketing/camera/loading", {
            state: {
                imageFile,
                channel: selectedChannel,
                title: selectedTitle,
                age: selectedAge,
                style: selectedStyle,
                customMenu: data.customMenu,
                customText: data.customText,
                category: data.detail_category_name,
                store_name: data.store_name,
                store_business_number: data.store_business_number,
                road_name: data.road_name,
                district_name: data.district_name,
                main: data.main,
                temp: data.temp,
                // aiRec: data.aiRec
            }
        });
    };



    // 배경 AI 변환
    const handleGenerateAIBackground = async () => {
        setIsLoading(true)

        const kakaoJsKey = process.env.REACT_APP_KAKAO_JS_API_KEY;
        if (!kakaoJsKey) {
            console.error("Kakao JavaScript Key가 설정되지 않았습니다.");
            return;
        }

        if (!window.Kakao) {
            const script = document.createElement("script");
            script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
            script.async = true;
            script.onload = () => {
                if (!window.Kakao.isInitialized()) {
                    window.Kakao.init(kakaoJsKey);
                }
                handleGenerateAIBackground(); // ✅ 인자 없이 재호출
            };
            document.body.appendChild(script);
            return;
        }

        if (!window.Kakao.isInitialized()) {
            window.Kakao.init(kakaoJsKey);
        }

        let uploadedImageUrl = null;
        try {
            const response = await window.Kakao.Share.uploadImage({ file: [imageFile] });
            if (response?.infos?.original?.url) {
                uploadedImageUrl = response.infos.original.url;
            } else {
                console.error("❌ 카카오 이미지 업로드 실패 (응답 없음):", response);
                return;
            }
        } catch (uploadError) {
            console.error("❌ 카카오 이미지 업로드 중 오류 발생:", uploadError);
            return;
        } finally {
            setIsLoading(false)
        }

        navigate("/event/marketing/camera/loading", {
            state: {
                imageFile,
                imageUrl: uploadedImageUrl,
                channel: selectedChannel,
                title: selectedTitle,
                age: selectedAge,
                style: selectedStyle,
                customMenu: data.customMenu,
                customText: data.customText,
                category: data.detail_category_name,
                store_name: data.store_name,
                store_business_number: data.store_business_number,
                road_name: data.road_name,
                district_name: data.district_name,
                main: data.main,
                temp: data.temp,
                // data: data
            }
        });
    };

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
            console.log("카메라/갤러리 취소됨");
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
                    capture="environment"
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
            <div className="px-6 pt-2 text-center">스타일 버튼을 눌러 스타일을 선택해주세요</div>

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
                        className={clsx(
                            "rounded-xl w-full py-3 text-white",
                            "flex justify-center items-center",
                            isAllSelected ? "bg-[#7864F9]" : "bg-gray-200 cursor-not-allowed"
                        )}
                        disabled={!isAllSelected && isLoading}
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
                isOpen={activeSheet === "style"}
                onClose={() => setActiveSheet(null)}
                height={
                    activeSheet === "channel" ? "h-[43%]" :
                        activeSheet === "title" ? "h-[50%]" :
                            activeSheet === "age" ? "h-[40%]" :
                                activeSheet === "style" ? "h-[35%]" :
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
                        onSelect={(val) => {
                            setSelectedTitle(val);
                            setActiveSheet(null);
                        }}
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
                        onSelect={(val) => {
                            setSelectedStyle(val);
                            setActiveSheet(null);
                        }}
                    />
                )}
            </BottomSheet>

        </div>
    );
};

export default EventMarketingCamera;
