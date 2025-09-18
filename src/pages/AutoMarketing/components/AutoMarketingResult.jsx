import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../Ads/components/detailComponents/AdsSwiper";
// import AdsSlider from "../../Ads/components/detailComponents/AdsSlider";
import SelectOptionButton from "../components/detailComponents/SelectOptionButton"
import InstaTextArea from "../components/detailComponents/InstaTextArea"
import RetryColor from "../../../assets/image/main/retry_color.png"
import BottomSheet from "./detailComponents/BottomSheet/BottomSheet";
import AgeOptionSheet from "./detailComponents/BottomSheet/AgeOptinSheet";
import TitleOptionSheet from "./detailComponents/BottomSheet/TitleOptionSheet"
import ChannelOptionSheet from "./detailComponents/BottomSheet/ChannelOptionSheet";
import StyleOptionSheet from "./detailComponents/BottomSheet/StyleOptionSheet";
import { toCanvas } from "html-to-image";
import { X } from "lucide-react";
import couponImg from "../../../assets/image/icon/coupon.png";

const styleOptions = {
    "1": "3D 감성", "2": "포토실사", "3": "캐릭터/만화",
    "4": "레트로", "5": "AI모델", "6": "예술",
};

const titleOptions = {
    "1": "매장홍보", "2": "상품소개", "3": "이벤트", "4": "감사 인사",
};

const channelOptions = {
    "1": "카카오톡", "2": "인스타스토리", "3": "인스타그램",
};

const ageOptions = {
    "1": "10대", "2": "20대", "3": "30대", "4": "40대", "5": "50대", "6": "60대 이상",
};

const AutoMarketingResult = () => {
    const { state } = useLocation();
    const navigate = useNavigate();

    // 초기 값
    const {
        store_business_number: storeBusinessNumber,
        origin_image,
        style: initStyle,
        title: initTitle,
        channel: initChannel,
        insta_copyright,
        copyright,
        core_f,
        store_name,
        road_name,
        district_name,
        main,
        temp,
        detail_category_name,
        register_tag,
        prompt,
        ad_text
    } = state || {};

    const effectiveTag =
        register_tag ??
        localStorage.getItem("registerTag") ??
        detail_category_name;

    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;
    const [weekday, setWeekday] = useState('');
    const [isLoading, setIsLoading] = useState(false)
    const [checkedBox, setCheckedBox] = useState(false);

    function loadReadyImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                if (img.decode) {
                    img.decode().then(() => resolve(img)).catch(() => resolve(img));
                } else {
                    resolve(img);
                }
            };
            img.onerror = reject;
            img.src = src;
        });
    }

    function nextFrame() {
        return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    useEffect(() => {
        const handleMessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === "SHARE_INSTAGRAM") {
                    const url = data.payload.url;
                    window.Android?.shareInstagram(url);  // ✅ 안드로이드 native 함수 호출
                }
            } catch (e) {
                console.error("메시지 처리 오류", e);
            }
        };

        document.addEventListener("message", handleMessage);

        return () => {
            document.removeEventListener("message", handleMessage);
        };
    }, []);


    useEffect(() => {
        const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);

    // 바텀 시트 설정 값
    const [activeOption, setActiveOption] = useState(null);

    const openOption = (key) => {
        setActiveOption(key);
    };

    const closeSheet = () => {
        setActiveOption(null);
    };

    const sheetHeights = {
        channel: "h-[50%]",
        title: "h-[75%]",
        style: "h-[75%]",
        age: "h-[45%]",
    };

    // 바텀 시트 초기 값 설정
    // 나이
    const defaultAge = core_f || "3"
    const recommendedAge = localStorage.getItem("aiAge") || "3";
    const [selectedAge, setSelectedAge] = useState(defaultAge);

    // 주제
    const defaultTitle = initTitle || "1"; // 문자열 "1"로 고정해야 titleOptions 키와 일치
    const recommendedTitle = localStorage.getItem("aiTitle") || "1";
    const [selectedTitle, setSelectedTitle] = useState(defaultTitle);

    const [adText, setAdText] = useState(ad_text || "");

    // 채널
    const defaultChannel = initChannel || "1";
    const recommendedChannel = localStorage.getItem("aiChannel") || "1";
    const [selectedChannel, setSelectedChannel] = useState(defaultChannel)

    // 스타일
    const defaultStyle = initStyle || "1";
    const recommendedStyle = localStorage.getItem("aiStyle") || "1";
    const [selectedStyle, setSelectedStyle] = useState(defaultStyle)

    const [selections, setSelections] = useState({
        style: initStyle,
        title: defaultTitle,
        channel: defaultChannel,
        age: defaultAge,
    });

    const [editingKey, setEditingKey] = useState(null);

    // 시트 열기
    const handleEdit = (key) => {
        setEditingKey(editingKey === key ? null : key);
        openOption(key); // ✅ 바텀시트 열기
    };

    const selectedTags = [
        { key: "channel", label: channelOptions[selections.channel] },
        { key: "title", label: titleOptions[selections.title] },
        { key: "age", label: ageOptions[selections.age] },
        { key: "style", label: styleOptions[selections.style] },
    ];



    // 생성된 이미지 처리
    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스
    // const [uploadImages, setUploadImages] = useState([]); // 선택된 이미지들


    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        // if (initChannel === 3) {
        //     // 다수 선택 가능
        //     if (checkImages.includes(index)) {
        //         // 이미 선택된 이미지를 다시 클릭 → 선택 해제
        //         const updatedCheckImages = checkImages.filter((i) => i !== index);
        //         const updatedUploadImages = uploadImages.filter(
        //             (_, i) => checkImages[i] !== index
        //         );
        //         setCheckImages(updatedCheckImages);
        //         setUploadImages(updatedUploadImages);
        //     } else {
        //         // 새로운 이미지를 추가로 선택
        //         setCheckImages([...checkImages, index]);
        //         setUploadImages([...uploadImages, [imageSrc][index]]);
        //     }
        // } else {
        // 단일 선택만 가능
        if (checkImages.includes(index)) {
            // 이미 선택된 이미지를 클릭하면 선택 해제
            setCheckImages([]);
            // setUploadImages([]);
        } else {
            // 새로운 이미지를 선택
            setCheckImages([index]);
            // setUploadImages([[imageSrc][index]]);
        }
        // }
    };

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }

    // 인스타 텍스트 처리
    const [instaText, setInstaText] = useState(insta_copyright || "")

    const handleTextChange = (e) => {
        setInstaText(e.target.value);
    };


    // 재생성하기
    const [initPrompt, setInitPrompt] = useState(prompt)

    const reGenerate = () => {
        navigate(`/auto/marketing/regen/loading`, {
            state: {
                style: String(selectedStyle),      // ✅ 숫자면 문자열로 변환
                title: String(selectedTitle),
                channel: String(selectedChannel),
                age: String(selectedAge),
                prompt: initPrompt || "기본 프롬프트",
                main: main,
                temp: temp,
                store_name: store_name,
                detail_category_name: detail_category_name,
                // custom_menu: localStorage.getItem("customMenu"),
                register_tag: localStorage.getItem("registerTag"),
                road_name: road_name,
                district_name: district_name,
                store_business_number: storeBusinessNumber,
                ad_text: adText
            },
        });
    }



    // 템플릿 -> 이미지 캡쳐
    const captureImageFromTemplate = async (index, titlePath, useOptionPath) => {
        const templateElement = document.getElementById(`template_${titlePath}_${useOptionPath}_${index}`);
        if (!templateElement) return null;

        const cursorElements = templateElement.querySelectorAll(".blinking-cursor");
        cursorElements.forEach((el) => {
            el.classList.remove("blinking-cursor");
            el.classList.add("no-blinking");
        });

        const editableElements = templateElement.querySelectorAll(".editable-text");
        editableElements.forEach((el) => {
            el.setAttribute("data-prev-border", el.style.border || "");
            el.style.border = "none";
        });

        let couponEl = null;
        try {
            if (checkedBox) {
                await loadReadyImage(couponImg); // 로드 보장
                couponEl = document.createElement("img");
                couponEl.src = couponImg;
                couponEl.alt = "쿠폰";
                couponEl.className = "w-16 h-16 object-contain";
                couponEl.style.position = "absolute";
                couponEl.style.bottom = "28px";   // AdsSwiper onSave와 동일 좌표
                couponEl.style.right = "20px";
                couponEl.style.zIndex = "99";
                // 템플릿 루트가 기준이 되도록
                if (getComputedStyle(templateElement).position === "static") {
                    templateElement.style.position = "relative";
                }
                templateElement.appendChild(couponEl);
                await nextFrame();
            }
            const canvas = await toCanvas(templateElement, { cacheBust: true });
            return canvas.toDataURL("image/png", 1.0);
        } catch (e) {
            console.error("캡처 실패:", index, e);
            return null;
        } finally {
            if (couponEl && couponEl.parentNode) templateElement.removeChild(couponEl);
            cursorElements.forEach((el) => {
                el.classList.remove("no-blinking");
                el.classList.add("blinking-cursor");
            });
            editableElements.forEach((el) => {
                el.style.border = el.getAttribute("data-prev-border") || "";
                el.removeAttribute("data-prev-border");
            });
        }
    };



    // 업로드
    const onUpload = async () => {
        setIsLoading(true);

        let useOptionPath = "";
        let titlePath = "";

        if (selections.title === "1" || selections.title === "2") {
            titlePath = "intro";
        } else if (selections.title === "3") {
            titlePath = "event";
        }

        if (selections.channel === "1" || selections.channel === "2") {
            useOptionPath = "4to7";
        } else if (selections.channel === "3" || selections.channel === "4") {
            useOptionPath = "1to1";
        }

        const index = checkImages[0];

        // const imageData = await captureImageFromTemplate(index, titlePath, useOptionPath);

        if (!index) {
            alert("템플릿이 적용된 이미지를 선택해 주세요.");
            setIsLoading(false);
            return;
        }

        try {

            const templateElement = document.getElementById(
                `template_${titlePath}_${useOptionPath}_${index}`
            );

            if (!index) {
                alert("템플릿이 적용된 이미지를 선택해 주세요.");
                setIsLoading(false);
                return;
            } else if (!templateElement)
                throw new Error("템플릿 요소를 찾을 수 없습니다.");

            // ✅ 깜빡임 제거 (클래스 교체)
            const cursorElements =
                templateElement.querySelectorAll(".blinking-cursor");
            cursorElements.forEach((el) => {
                el.classList.remove("blinking-cursor");
                el.classList.add("no-blinking");
            });

            // ✅ 테두리 제거 (인라인 스타일로)
            const editableElements =
                templateElement.querySelectorAll(".editable-text");
            editableElements.forEach((el) => {
                el.setAttribute("data-prev-border", el.style.border || ""); // 백업
                el.style.border = "none"; // 제거
            });

            let couponEl = null;
            try {
                if (checkedBox) {
                    await loadReadyImage(couponImg); // 로드 보장
                    couponEl = document.createElement("img");
                    couponEl.src = couponImg;
                    couponEl.alt = "쿠폰";
                    couponEl.className = "w-16 h-16 object-contain";
                    couponEl.style.position = "absolute";
                    couponEl.style.bottom = "28px";   // AdsSwiper onSave와 동일 좌표
                    couponEl.style.right = "20px";
                    couponEl.style.zIndex = "99";
                    // 템플릿 루트가 기준이 되도록
                    if (getComputedStyle(templateElement).position === "static") {
                        templateElement.style.position = "relative";
                    }
                    templateElement.appendChild(couponEl);
                    await nextFrame();
                }
                const canvas = await toCanvas(templateElement, {
                    cacheBust: true,
                });

                const imageData = canvas.toDataURL("image/png", 1.0);


                // 이미지 저장
                const ageStr = core_f.match(/\d+/)?.[0];

                const styleMap = {
                    "원본 사용": 7,
                    "배경만 제거": 8,
                    "배경 AI변경": 9,
                    "필터": 10,
                };

                const getFormattedDate = () => {
                    const now = new Date();

                    const year = now.getFullYear();
                    const month = String(now.getMonth() + 1).padStart(2, '0');
                    const date = String(now.getDate()).padStart(2, '0');
                    const hours = String(now.getHours()).padStart(2, '0');
                    const minutes = String(now.getMinutes()).padStart(2, '0');

                    return {
                        fullDate: `${year}-${month}-${date} ${hours}:${minutes}`, // 전체 문자열
                        onlyDate: `${year}-${month}-${date}`, // 날짜만
                        onlyTime: `${hours}:${minutes}`      // 시간만
                    };
                };

                const { fullDate: ManualDateTime, onlyDate, onlyTime: ManualTime } = getFormattedDate();
                const manualDateRange = [onlyDate, onlyDate]

                const userId = localStorage.getItem("user_id")
                const data = {
                    title: defaultTitle + "",
                    age: ageStr,
                    style: styleMap[style] + "",
                    channel: defaultChannel + "",
                    repeat: "없음",
                    date_range: manualDateRange,
                    upload_time: ManualTime,
                    alert_check: false,
                    user_id: userId,
                    image: imageData,
                    type: "manual",
                }

                const requestId = Math.random().toString(36).slice(2);

                try {
                    const response = await axios.post(
                        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/app/save`,
                        data,
                        {
                            headers: {
                                "Content-Type": "application/json",
                            },
                        }
                    );
                    const { success, imageUrl } = response.data || {};

                    if (success && imageUrl) {
                        // console.log("저장된 경로:", imageUrl);

                        // 앱에 넘기기
                        // Web → App 표준 브릿지: START_SHARE 전송
                        const platform = platformFromChannel(channel);
                        setSharePending(true);
                        postToApp({
                            type: "share.toChannel",
                            requestId,
                            social: platform,
                            data: {
                                imageUrl: imageUrl,
                                caption: instaText || "",
                                hashtags: "#wizmarket",
                                couponEnabled: false,
                                link: "http://www.wizmarket.ai"
                            },
                        });
                        // DEV 환경(브라우저) 폴백
                        if (!window.ReactNativeWebView) {
                            console.log("[DEV] START_SHARE", { platform, caption: instaText, imageUrl: imageUrl.slice(0, 64) + "..." });
                            alert("DEV: START_SHARE가 콘솔에 출력되었습니다.");
                        }

                        // 앱의 SHARE_RESULT를 기다렸다가 이동
                        const off = addAppMessageListener((msg) => {
                            if (msg?.type !== "SHARE_RESULT") return;
                            // (선택) 플랫폼 매칭: 동시에 여러 공유가 있을 때 안전
                            if (msg?.payload?.platform && msg.payload.platform !== platform) return;

                            off?.();
                            setSharePending(false);

                            const ok = msg?.payload?.success === true;
                            if (!ok) {
                                // 실패/취소면 이동하지 않음 (필요 시 안내만)
                                alert("공유가 실패했습니다.");
                                return;
                            }

                            navigate("/auto/marketing/final", {
                                state: {
                                    image: imageData,
                                    selections: {
                                        title: defaultTitle + "",
                                        age: ageStr,
                                        channel: defaultChannel + "",
                                        style: styleMap[style],
                                    },
                                    instaText: instaText || "",
                                    storeBusinessNumber,
                                    type: "auto",
                                    time: ManualDateTime,
                                },
                            });
                        });

                        // 응답 없으면 아무것도 하지 않기 — 타임아웃 콜백만 정리
                        setTimeout(() => { off?.(); setSharePending(false); }, 150000);

                    } else {
                        alert("저장 실패");
                    }
                } catch (error) {
                    console.error("요청 실패:", error);
                    alert("저장 오류")
                }

            } catch (error) {
                console.error("Error capturing high-quality image:", error);
                alert("이미지 생성 중 오류가 발생했습니다.");
            } finally {
                if (couponEl && couponEl.parentNode) templateElement.removeChild(couponEl);
                // ✅ 깜빡임 복원
                cursorElements.forEach((el) => {
                    el.classList.remove("no-blinking");
                    el.classList.add("blinking-cursor");
                });

                // ✅ 테두리 복원
                editableElements.forEach((el) => {
                    el.style.border = el.getAttribute("data-prev-border") || "";
                    el.removeAttribute("data-prev-border");
                });

                setIsLoading(false);
            }
        } catch (error) {
            console.error("이미지 변환 실패:", error);
            alert("채널과 주제를 변경시 이미지 재생성을 먼저 해주세요.");
        } finally {
            const index = checkImages[0];
            const templateElement = document.getElementById(
                `template_${titlePath}_${useOptionPath}_${index}`
            );
            if (templateElement) {
                // ✅ 커서 복원
                const cursorElements =
                    templateElement.querySelectorAll(".no-blinking");
                cursorElements.forEach((el) => {
                    el.classList.remove("no-blinking");
                    el.classList.add("blinking-cursor");
                });

                // ✅ 테두리 복원
                const editableElements =
                    templateElement.querySelectorAll(".editable-text");
                editableElements.forEach((el) => {
                    el.style.border = el.getAttribute("data-prev-border") || "";
                    el.removeAttribute("data-prev-border");
                });
            }

            setIsLoading(false);
        }
    };

    // 초기값과 현재 selections 비교
    const hasChanged =
        selections.title !== defaultTitle ||
        selections.channel !== defaultChannel





    return (
        <div className="p-4 bg-white text-black min-h-screen">
            <div className="flex justify-between items-center">
                <button onClick={returnHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                <span className="w-6" />
            </div>

            <AdsSwiper
                imageTemplateList={[imageSrc]}
                content={copyright.replace(/["']/g, "").trim()}
                title={defaultTitle}
                useOption={defaultChannel}
                checkImages={checkImages}
                handleImageClick={handleImageClick}
                storeName={store_name}
                roadName={road_name}
                weather={main}
                // tag={detail_category_name}
                tag={effectiveTag}
                weekday={weekday}
                checkedBox={checkedBox}
            />

            {instaText && (
                <InstaTextArea
                    value={instaText}
                    onChange={handleTextChange}
                />
            )}

            <div className="flex pt-1">
                <label className="flex items-center px-1">
                    <input
                        type="checkbox"
                        checked={checkedBox}
                        onChange={(e) => setCheckedBox(e.target.checked)}
                    />
                    <p className="px-1">민생 회복 소비 쿠폰</p>
                </label>
            </div>

            <div className="flex item-center text-l font-bold pt-3">
                홍보 컨텐츠 생성 설정
                <div className="text-xs font-nomal text-gray-500 px-2 relative top-[5px]">
                    항목을 눌러 생성하실 수 있습니다.
                </div>
            </div>

            <SelectOptionButton selectedTags={selectedTags} onEdit={handleEdit} />
            {hasChanged && (
                <p className="pt-2 text-sm text-red-500">
                    채널과 주제를 변경 시 이미지 재생성을 먼저 해주세요.
                </p>
            )}

            <BottomSheet
                isOpen={!!activeOption}
                onClose={closeSheet}
                height={sheetHeights[activeOption] || "h-[50%]"}
            >
                {activeOption === "channel" && (
                    <ChannelOptionSheet
                        selected={selectedChannel}
                        recommended={recommendedChannel}
                        onSelect={(value) => {
                            setSelectedChannel(value);
                            setSelections(prev => ({ ...prev, channel: value }));
                            closeSheet();
                        }}
                    />
                )}
                {activeOption === "title" && (
                    <TitleOptionSheet
                        selected={selectedTitle}
                        recommended={recommendedTitle}
                        onSelect={(value) => {
                            setSelectedTitle(value);
                            setSelections(prev => ({ ...prev, title: value }));
                            closeSheet();
                        }}
                        detail_category_name={detail_category_name}
                        store_name={store_name}
                        road_name={road_name}
                        main={main}
                        temp={temp}
                        adText={adText}
                        setAdText={setAdText}
                    />
                )}
                {activeOption === "age" && (
                    <AgeOptionSheet
                        selected={selectedAge}
                        recommended={recommendedAge}
                        onSelect={(value) => {
                            setSelectedAge(value);
                            setSelections(prev => ({ ...prev, age: value }));
                            closeSheet();
                        }}
                    />
                )}
                {activeOption === "style" && (
                    <StyleOptionSheet
                        selected={selectedStyle}
                        recommended={recommendedStyle}
                        storeBusinessNumber={storeBusinessNumber}
                        onSelect={(value) => {
                            setSelectedStyle(value);
                            setSelections(prev => ({ ...prev, style: value }));

                        }}
                        onImageClick={(img) => {
                            setInitPrompt(img)
                            closeSheet(); // ✅ 여기서만 닫힘
                        }}
                    />
                )}
            </BottomSheet>

            <div className="flex gap-2 w-full pt-4">
                {/* 왼쪽 버튼 통일 */}
                <button
                    onClick={reGenerate}
                    className="flex items-center justify-center gap-2 border-2 border-[#7864F9] rounded-xl text-[#7864F9] text-base h-12 w-full"
                >
                    <span>다시 생성하기</span>
                    <img src={RetryColor} className="w-5 h-5" alt="재생성 아이콘" />
                </button>

                {/* 오른쪽 업로드 버튼 */}
                <button
                    onClick={onUpload}
                    disabled={isLoading || hasChanged}
                    className={`flex-grow py-3 rounded-xl text-base flex justify-center items-center h-12 w-full ${isLoading || hasChanged
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-[#7864F9] text-white"
                        }`}
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <span className="text-base">채널 업로드</span>
                    )}
                </button>
            </div>

        </div>
    );
};

export default AutoMarketingResult;