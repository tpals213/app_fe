import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../../Ads/components/detailComponents/AdsSwiper";
import SelectOptionButton from "../../../AutoMarketing/components/detailComponents/SelectOptionButton";
import InstaTextArea from "../../../AutoMarketing/components/detailComponents/InstaTextArea";
// import RetryColor from "../../../../assets/image/main/retry_color.png"
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import AgeOptionSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/AgeOptinSheet";
import TitleOptionSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/TitleOptionSheet";
import ChannelOptionSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/ChannelOptionSheet";
import StyleOptionSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/StyleOptionSheet";
import { toCanvas } from "html-to-image";
import couponImg from "../../../../assets/image/icon/coupon.png";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";
import useFormattedDateOnce from "../../../../hooks/useFormattedDate";
import platformFromChannel from "../../../../hooks/getPlatform";
import useStrictBackBlock from "../../../../bridges/useStrictBackBlock";
import { useRecordsStore } from "../../../../stores/useReordsStore";
import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import home from "../../../../assets/icons/System/close.svg";
import { SplitRowHalf } from "../../../../assets/components/ButtonGroup";
import retry from "../../../../assets/icons/System/repeat_primary.svg";


const styleOptions = {
    "1": "3D 감성", "2": "포토실사", "3": "캐릭터/만화",
    "4": "레트로", "5": "AI모델", "6": "예술",
};

const titleOptions = {
    "1": "매장홍보", "2": "상품소개", "3": "이벤트", "4": "감사 인사",
};

const channelOptions = {
    "1": "카카오톡", "2": "인스타스토리", "3": "인스타그램", "4": "블로그", "5": "문자메시지", "6": "네이버밴드", "7": "X(트위터)"
};

const ageOptions = {
    "1": "10대", "2": "20대", "3": "30대", "4": "40대", "5": "50대", "6": "60대 이상",
};

const themeLabelMap = { "1": "매장홍보", "2": "상품소개", "3": "이벤트" };

const ManualMarketingAIResult = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [checkedBox] = useState(false);

    // 글로벌 기록 스토어 저장용
    const addRecord = useRecordsStore((s) => s.addRecord);

    // 초기 값
    let {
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
        menu,
        detail_category_name,
        prompt,
        customText,
        event_title
    } = state[0] || {};

    if (initTitle === "3" && event_title !== "") {
        copyright = `제목 : ${event_title ?? ""} 내용 : ${copyright ?? ""}`;
    }


    const aiChannel = localStorage.getItem("aiChannel") || "1";
    const aiTitle = localStorage.getItem("aiTitle") || "1";
    const aiAge = localStorage.getItem("aiAge") || "3";
    const aiStyle = localStorage.getItem("aiStyle") || "1";

    const [rePrompt, setRePrompt] = useState(prompt)
    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;
    const [weekday, setWeekday] = useState('');
    const { fullDate, onlyDate, onlyTime } = useFormattedDateOnce();
    const [, setSharePending] = useState(false);

    useEffect(() => {
        const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);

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

    // 바텀 시트 설정 값
    const [activeOption, setActiveOption] = useState(null);

    const openOption = (key) => {
        setActiveOption(key);
    };

    const closeSheet = () => {
        setActiveOption(null);
    };

    const sheetHeights = {
        channel: "h-[40%]",
        title: "h-[70%]",
        style: "h-[70%]",
        age: "h-[35%]",
    };

    // 바텀 시트 초기 값 설정
    // 나이
    const defaultAge = core_f || "3"; // 예: "50" 추출
    const [selectedAge, setSelectedAge] = useState(defaultAge);

    // 주제
    const [selectedTitle, setSelectedTitle] = useState(initTitle || "1");
    // const [adText, setAdText] = useState(customText || "")

    // 입력값
    const initialAdText = state[0]?.ad_text ?? customText ?? "";
    const [adTextMap, setAdTextMap] = useState(() => ({
        "1": initTitle === "1" ? initialAdText : "",
        "2": initTitle === "2" ? initialAdText : "",
        "3": initTitle === "3" ? initialAdText : "",
    }));
    const currentAdText = adTextMap[selectedTitle] ?? "";
    const setCurrentAdText = (val) =>
        setAdTextMap(prev => ({ ...prev, [selectedTitle]: (val || "").slice(0, 100) }));
    const [adTextTheme, setAdTextTheme] = useState(() => themeLabelMap[initTitle] || null);


    // 채널
    const [selectedChannel, setSelectedChannel] = useState(initChannel || "1")

    // 스타일
    const defaultStyle = initStyle || "1";
    const [selectedStyle, setSelectedStyle] = useState(defaultStyle)

    const [selections, setSelections] = useState({
        style: initStyle,
        title: initTitle,
        channel: initChannel,
        age: core_f,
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
    const [, setIsLoading] = useState(false)



    const returnHome = () => {
        navigate(`/ads/main`, { state: { storeBusinessNumber } });
    }

    // 인스타 텍스트 처리
    const [instaText, setInstaText] = useState(insta_copyright || "")

    const handleTextChange = (e) => {
        setInstaText(e.target.value);
    };


    // 재생성하기
    const reGenerate = () => {
        // console.log(selectedChannel)
        navigate(`/auto/marketing/regen/loading`, {
            state: {
                style: selectedStyle,
                title: selectedTitle,
                channel: selectedChannel,
                age: selectedAge,
                prompt: rePrompt, // ✅ 선택한 프롬프트
                main: main,
                temp: temp,
                store_name: store_name,
                detail_category_name: detail_category_name,
                custom_menu: menu,
                road_name: road_name,
                district_name: district_name,
                store_business_number: storeBusinessNumber,
                // ad_text: adText || "",
                ad_text_override: currentAdText ?? "",
                use_override: true,
                ad_text_theme: adTextTheme ?? themeLabelMap[String(selectedTitle)] ?? null,
            },
        });
    }

    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        setCheckImages([index]);
    };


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

        try {
            // 1) selections 기반 경로 계산 (기존 로직 유지)
            let useOptionPath = "";
            let titlePath = "";

            if (selections.title === "1" || selections.title === "2") {
                titlePath = "intro";
            } else if (selections.title === "3") {
                titlePath = "event";
            }

            if (selections.channel === "1" || selections.channel === "2") {
                useOptionPath = "4to7";
            } else if (selections.channel === "3" || selections.channel === "4" || selections.channel === "6") {
                useOptionPath = "1to1";
            }

            // 2) 대상 템플릿 찾기
            const index = checkImages?.[0];
            const key = `template_${titlePath}_${useOptionPath}_${index}`;
            // const templateElement = document.getElementById(key);

            if (index === undefined || index === null) {
                console.log({ index });
                alert("템플릿이 적용된 이미지를 선택해 주세요.");
                setIsLoading(false);
                return;
            }
            // if (!templateElement) {
            //     console.log(key);
            //     alert("템플릿 요소를 찾을 수 없습니다.");
            //     setIsLoading(false);
            //     return;
            // }

            // 3) 이미지 생성: exporter 우선, 없으면 기존 캡처 함수 폴백
            let imageData;
            const exporter = window.__templateExports?.[key];

            try {
                if (typeof exporter === "function") {
                    // 템플릿 내부에서 캔버스로 직접 합성 (화면=저장 1:1)
                    // 보통 dataURL(jpeg/png) 반환
                    imageData = await exporter();
                } else {
                    // 기존 방식 유지
                    imageData = await captureImageFromTemplate(index, titlePath, useOptionPath);
                }
            } catch (e) {
                console.error("exporter/capture 실패:", e);
                // 최종 폴백 한 번 더 시도
                imageData = await captureImageFromTemplate(index, titlePath, useOptionPath);
            }

            if (index === 0) {
                imageData = imageSrc; // 이미 data:image/png;base64, ... 형식
            }

            if (!imageData) {
                alert("이미지 생성 중 오류가 발생했습니다.");
                return;
            }

            // 4) 저장 요청 payload (기존 값 그대로 사용)
            const manualDateRange = [onlyDate, onlyDate];
            const userId = localStorage.getItem("user_id");
            const data = {
                title: initTitle + "",
                age: core_f + "0",
                style: initStyle + "",
                channel: initChannel + "",
                repeat: "없음",
                date_range: manualDateRange,
                upload_time: onlyTime,
                alert_check: false,
                user_id: userId,
                image: imageData,
                type: "manual",
            };

            // 5) 백엔드 저장
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/app/save`,
                data,
                { headers: { "Content-Type": "application/json" } }
            );

            const { success, imageUrl } = response.data || {};
            if (!success || !imageUrl) {
                alert("저장 실패");
                return;
            }

            const newRecord = {
                image_path: imageUrl,                         // 썸네일/원본 URL
                title: String(initTitle),                  // "1" | "2" | "3"
                age: typeof core_f === "string" ? Number(core_f) : core_f,
                style: initStyle,                       // 숫자 or 문자열: Records에서 쓰는 타입에 맞추기
                channel: Number(initChannel),
                repeat_time: "없음",
                start_date: Array.isArray(manualDateRange) ? manualDateRange[0] : undefined,
                end_date: Array.isArray(manualDateRange) ? manualDateRange[1] : undefined,
            };

            addRecord(newRecord);

            // 6) 앱 공유
            const requestId = Math.random().toString(36).slice(2);

            // const makeNaverSearchUrl = (name, region) =>
            //     `https://map.naver.com/p/search/${encodeURIComponent(`${region} ${name}`)}`;

            const platform = platformFromChannel(initChannel);
            let link = ""
            // if (platform === 'KAKAO') {
            //     link = makeNaverSearchUrl((localStorage.getItem("storeName")), (localStorage.getItem("roadName")));
            // }
            if (platform === "KAKAO") {
                const name   = (localStorage.getItem("storeName") || "").trim();
                const region = (localStorage.getItem("roadName")  || "").trim();
                if (name && region) {
                    const label = `${region} ${name}`.trim();
                    const long  = `https://map.naver.com/p/search/${encodeURIComponent(label)}`;
                    // 👇 성공시에만 link 세팅, 실패하면 빈 문자열 유지
                    link = await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/g`, { url: long })
                        .then(r => r.data?.short || "")
                        .catch(() => "");
                }
            }

            setSharePending(true);
            postToApp({
                type: "share.toChannel",
                requestId,
                social: platform,
                data: {
                    imageUrl,
                    caption: instaText || "",
                    // hashtags: "#wizmarket",
                    couponEnabled: false,
                    // link: link,
                    ...(platform === "KAKAO" && link && { link }),
                },
            });

            // DEV 폴백
            if (!window.ReactNativeWebView) {
                console.log("[DEV] START_SHARE", {
                    platform,
                    caption: instaText,
                    imageUrl: imageUrl.slice(0, 64) + "...",
                });

                navigate("/manual/marketing/final", {
                    state: {
                        image: imageData,
                        selections: {
                            title: initTitle,
                            age: core_f + "0",
                            channel: initChannel,
                            style: initStyle,
                        },
                        instaText: instaText || "",
                        storeBusinessNumber,
                        type: "manual",
                        time: fullDate,
                    },
                });
            }

            // 7) 앱의 SHARE_RESULT 기다리기
            const off = addAppMessageListener((msg) => {
                if (msg?.type !== "SHARE_RESULT") return;
                if (msg?.payload?.platform && msg.payload.platform !== platform) return;

                off?.();
                setSharePending(false);

                const ok = msg?.payload?.success === true;
                if (!ok) {
                    alert("해당 앱이 존재하지 않습니다. 앱 설치 후 다시 시도해주세요.");
                    return;
                }

                navigate("/manual/marketing/final", {
                    state: {
                        image: imageData,
                        selections: {
                            title: initTitle,
                            age: core_f + "0",
                            channel: initChannel,
                            style: initStyle,
                        },
                        instaText: instaText || "",
                        storeBusinessNumber,
                        type: "manual",
                        time: fullDate,
                    },
                });
            });

            // 응답 타임아웃 정리
            setTimeout(() => {
                off?.();
                setSharePending(false);
            }, 150000);
        } catch (error) {
            console.error("백엔드 요청 실패:", error);
            alert("저장 오류");
        } finally {
            setIsLoading(false);
        }
    };


    // 초기값과 현재 selections 비교
    const hasChanged =
        selections.title !== initTitle ||
        selections.channel !== initChannel

    useStrictBackBlock(true);

    return (
        <div className="p-4 bg-white text-black min-h-screen">
            {/* <div className="flex justify-between items-center">
                <button onClick={returnHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                <span className="w-6" />
            </div> */}
            <HeaderIconL className="-ml-4 -mt-4"
                title="생성 완료"
                icon={home}
                onIconClick={returnHome}
            />

            <div className="flex flex-col gap-[8px]">
                <h2 className="text-t2 text-text-default">완성되었습니다✨</h2>
                <p className="text-b2 text-text-subtler">원하는 이미지 1개를 포스팅해보세요</p>
            </div>

            {/* <div className="flex item-center text-l font-bold pt-3">
                홍보 컨텐츠 생성 설정
                <div className="text-xs font-nomal text-gray-500 px-2 relative top-[5px]">
                    항목을 눌러 생성하실 수 있습니다.
                </div>
            </div> */}

            <div className="mt-[24px] w-full bg-surface-light-subtle p-[12px] pl-[16px] rounded-[16px]">
                <div className="text-t4 text-text-subtle">옵션 설정</div>
                <SelectOptionButton selectedTags={selectedTags} onEdit={handleEdit} />
            </div>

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
                        recommended={aiChannel}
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
                        recommended={aiTitle}
                        onSelect={(value, text) => {
                            setSelectedTitle(value);
                            setSelections(prev => ({ ...prev, title: value }));
                            setAdTextMap(prev => ({ ...prev, [String(value)]: (text ?? "").slice(0, 100) }));
                            closeSheet();
                        }}
                        onClose={closeSheet}
                        detail_category_name={detail_category_name}
                        store_name={store_name}
                        road_name={road_name}
                        main={main}
                        temp={temp}
                        // adText={adText}
                        adText={currentAdText}
                        // setAdText={setAdText}
                        setAdText={setCurrentAdText}
                        setAdTextTheme={setAdTextTheme}
                    />
                )}
                {activeOption === "age" && (
                    <AgeOptionSheet
                        selected={selectedAge}
                        recommended={aiAge}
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
                        recommended={aiStyle}
                        storeBusinessNumber={storeBusinessNumber}
                        onSelect={(value) => {
                            setSelectedStyle(value);
                            setSelections(prev => ({ ...prev, style: value }));

                        }}
                        onImageClick={(img) => {
                            setRePrompt(img)
                            closeSheet(); // ✅ 여기서만 닫힘
                        }}
                    />
                )}
            </BottomSheet>

            <AdsSwiper
                imageTemplateList={[imageSrc]}
                content={copyright.replace(/["']/g, "").trim()}
                title={initTitle}
                useOption={initChannel}
                checkImages={checkImages}
                handleImageClick={handleImageClick}
                storeName={store_name}
                roadName={road_name}
                weather={main}
                tag={menu}
                weekday={weekday}
                checkedBox={checkedBox}
            />

            {instaText && (
                <InstaTextArea
                    value={instaText}
                    onChange={handleTextChange}
                />
            )}

            {/* <div className="flex pt-1">
                <label className="flex items-center px-1">
                    <input
                        type="checkbox"
                        checked={checkedBox}
                        onChange={(e) => setCheckedBox(e.target.checked)}
                    />
                    <p className="px-1">민생 회복 소비 쿠폰</p>
                </label>
            </div> */}

            <SplitRowHalf
                leftText="다시 생성하기"
                rightText="포스팅하기"                
                leftLeftIcon={retry}
                onLeft={reGenerate}
                onRight={onUpload}
                leftType="border"
                rightType={onUpload ? "fill" : "gray"}
            />            

            {/* <div className="flex gap-2 w-full pt-4">
                <button
                    onClick={reGenerate}
                    className="flex items-center justify-center gap-2 border-2 border-[#7864F9] rounded-xl text-[#7864F9] text-base h-12 w-full"
                >
                    <span>다시 생성하기</span>
                    <img src={RetryColor} className="w-5 h-5" alt="재생성 아이콘" />
                </button>
                <button
                    onClick={onUpload}
                    disabled={isLoading || hasChanged || sharePending}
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
            </div> */}
        </div>
    );
};

export default ManualMarketingAIResult;