import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../Ads/components/detailComponents/AdsSwiper";
import SelectOptionButton from "../components/detailComponents/SelectOptionButton";
import InstaTextArea from "../components/detailComponents/InstaTextArea";
// import RetryColor from "../../../assets/image/main/retry_color.png"
import BottomSheet from "./detailComponents/BottomSheet/BottomSheet";
import AgeOptionSheet from "./detailComponents/BottomSheet/AgeOptinSheet";
import TitleOptionSheet from "./detailComponents/BottomSheet/TitleOptionSheet";
import ChannelOptionSheet from "./detailComponents/BottomSheet/ChannelOptionSheet";
import StyleOptionSheet from "./detailComponents/BottomSheet/StyleOptionSheet";
// import { X } from "lucide-react";
import couponImg from "../../../assets/image/icon/coupon.png";
import { addAppMessageListener, postToApp } from "../../../bridges/appBridge";
import useFormattedDateOnce from "../../../hooks/useFormattedDate";
import platformFromChannel from "../../../hooks/getPlatform";
import useTemplateCapture from "../../../hooks/useTemplateCapture";
import useStrictBackBlock from "../../../bridges/useStrictBackBlock";
import { useRecordsStore } from "../../../stores/useReordsStore";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import home from "../../../assets/icons/System/close.svg";
import { SplitRowHalf } from "../../../assets/components/ButtonGroup";
import retry from "../../../assets/icons/System/repeat_primary.svg";
import { Chip } from "../../../assets/components/Chip";
import { TwinColumn } from "../../../assets/components/ButtonGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { useToastOffset } from "../../../hooks/useToastOffset";
import checkOn from "../../../assets/icons/Select/check_checked.svg"
import checkOff from "../../../assets/icons/Select/check_unchecked.svg"

const styleOptions = {
    1: "3D 감성",
    2: "포토실사",
    3: "캐릭터/만화",
    4: "레트로",
    5: "AI모델",
    6: "예술",
};

const titleOptions = {
    1: "매장홍보",
    2: "상품소개",
    3: "이벤트",
    4: "감사 인사",
};

const channelOptions = {
    1: "카카오톡",
    2: "인스타스토리",
    3: "인스타그램",
    6: "네이버밴드",
};

const ageOptions = {
    1: "10대",
    2: "20대",
    3: "30대",
    4: "40대",
    5: "50대",
    6: "60대 이상",
};

const AutoMarketingResult = () => {
    const { state } = useLocation();
    const navigate = useNavigate();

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
        detail_category_name,
        register_tag,
        custom_menu,
        prompt,
        ad_text,
        event_title,
        route,
    } = state || {};

    if (initTitle === "3" && event_title?.trim() && !route) {
        copyright = `제목 : ${event_title} 내용 : ${copyright ?? ""}`;
    }

    const effectiveTag =
        register_tag ??
        localStorage.getItem("registerTag") ??
        detail_category_name;

    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;
    const [weekday, setWeekday] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [checkedBox] = useState(false);
    const [sharePending, setSharePending] = useState(false);
    const { fullDate, onlyDate, onlyTime } = useFormattedDateOnce();
    const captureImageFromTemplate = useTemplateCapture({
        checked: checkedBox,
        couponImg,
    });

    // 1) 상하단 고정 훅
    const {
        headerRef,
        footerRef,
        headerSpace,
        bottomSpace,
    } = useFixedLayout();

    // 2) 토스트 위치 훅 (footer 기준 + 키보드 대응)
    const toastOffset = useToastOffset({
        footerRef,
        bottomSpace,
        gap: 8,
    });


    useEffect(() => {
        const handleMessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === "SHARE_INSTAGRAM") {
                    const url = data.payload.url;
                    window.Android?.shareInstagram(url); // ✅ 안드로이드 native 함수 호출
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
        const daysOfWeek = [
            "일요일",
            "월요일",
            "화요일",
            "수요일",
            "목요일",
            "금요일",
            "토요일",
        ];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);

    // 바텀 시트 설정 값
    // const [activeOption, setActiveOption] = useState(null);

    // const openOption = (key) => {
    //     setActiveOption(key);
    // };

    // const closeSheet = () => {
    //     setActiveOption(null);
    // };

    const sheetHeights = {
        channel: "h-[50%]",
        title: "h-[75%]",
        style: "h-[75%]",
        age: "h-[45%]",
    };

    // 바텀 시트 초기 값 설정
    // 나이
    const recommendedAge = localStorage.getItem("aiAge") || "3";
    const [selectedAge, setSelectedAge] = useState(core_f || "3");

    // 주제
    const recommendedTitle = localStorage.getItem("aiTitle") || "1";
    const [selectedTitle, setSelectedTitle] = useState(initTitle || "1");

    const [adText, setAdText] = useState(ad_text || "");

    // 채널
    const recommendedChannel = localStorage.getItem("aiChannel") || "1";
    const [selectedChannel, setSelectedChannel] = useState(initChannel || "1");

    // 스타일
    const recommendedStyle = localStorage.getItem("aiStyle") || "1";
    const [selectedStyle, setSelectedStyle] = useState(initStyle || "1");

    const [selections, setSelections] = useState({
        style: initStyle || "1",
        title: initTitle || "1",
        channel: initChannel || "1",
        age: core_f || "3",
    });

    // 팝업창
    const [showRegenPopup, setShowRegenPopup] = useState(false);

    // 체크박스
    const [regenWithSameOption, setRegenWithSameOption] = useState(true);    

    const [editingKey, setEditingKey] = useState(null);

    // 시트 열기
    // const handleEdit = (key) => {
    //     setEditingKey(editingKey === key ? null : key);
    //     openOption(key); // ✅ 바텀시트 열기
    // };
    const handleEdit = () => {
        navigate("/auto/marketing/regen", {
            state: {
                data: {
                    store_business_number: storeBusinessNumber,
                    style: String(selectedStyle),
                    title: String(selectedTitle),
                    channel: String(selectedChannel),
                    age: String(selectedAge),
                    prompt: initPrompt || "기본 프롬프트",
                    main,
                    temp,
                    store_name,
                    detail_category_name,
                    custom_menu,
                    road_name,
                    district_name,
                    register_tag: localStorage.getItem("registerTag"),
                    ad_text: adText,
                },
            },
        });
    };

    const selectedTags = [
        { key: "age", prefix: "고객", label: ageOptions[selections.age] },
        {
            key: "channel",
            prefix: "채널",
            label: channelOptions[selections.channel],
        },
        {
            key: "title",
            prefix: "맞춤주제",
            label: titleOptions[selections.title],
        },
        // { key: "style", prefix: "스타일", label: styleOptions[selections.style] },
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
        // // 단일 선택만 가능
        // if (checkImages.includes(index)) {
        //     // 이미 선택된 이미지를 클릭하면 선택 해제
        //     setCheckImages([]);
        //     // setUploadImages([]);
        // } else {
        // 새로운 이미지를 선택
        setCheckImages([index]);
        // setUploadImages([[imageSrc][index]]);
        // }
        // }
    };

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    };

    // 인스타 텍스트 처리
    const [instaText, setInstaText] = useState(insta_copyright || "");

    const handleTextChange = (e) => {
        setInstaText(e.target.value);
    };

    // 재생성하기
    const [initPrompt, setInitPrompt] = useState(prompt);

    const reGenerate = () => {
        setShowRegenPopup(false);

        navigate(`/auto/marketing/regen/loading`, {
            state: {
                style: String(selectedStyle),
                title: String(selectedTitle),
                channel: String(selectedChannel),
                age: String(selectedAge),
                prompt: initPrompt || "기본 프롬프트",
                main: main,
                temp: temp,
                store_name: store_name,
                detail_category_name: detail_category_name,
                custom_menu: localStorage.getItem("customMenu"),
                register_tag: localStorage.getItem("registerTag"),
                road_name: road_name,
                district_name: district_name,
                store_business_number: storeBusinessNumber,
                ad_text: adText,
            },
        });
    };

    // 🔹 “다시 생성하기” 버튼 클릭 시 → 팝업만 열기
    const handleRegenClick = () => {
        // setShowRegenPopup(true);
        if (regenWithSameOption) {
            reGenerate();
        } else {
            handleEdit();
        }
    };

    // 🔹 팝업 > 옵션 변경하기
    // const handleRegenChangeOption = () => {
    //     setShowRegenPopup(false);
    //     handleEdit();
    // };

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
        } else if (
            selections.channel === "3" ||
            selections.channel === "4" ||
            selections.channel === "6"
        ) {
            useOptionPath = "1to1";
        }

        const index = checkImages?.[0];
        const key = `template_${titlePath}_${useOptionPath}_${index}`;
        const templateElement = document.getElementById(key);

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
                imageData = await captureImageFromTemplate(
                    index,
                    titlePath,
                    useOptionPath
                );
            }
        } catch (e) {
            console.error("exporter/capture 실패:", e);
            // 최종 폴백 한 번 더 시도
            imageData = await captureImageFromTemplate(
                index,
                titlePath,
                useOptionPath
            );
        }

        if (index === 0) {
            imageData = imageSrc; // 이미 data:image/png;base64, ... 형식
        }

        // const fd = new FormData();
        // fd.append("image", imageData);
        // fd.append("title", String(initTitle));
        // fd.append("age", String(core_f) + "0");
        // fd.append("style", String(initStyle));
        // fd.append("channel", String(initChannel));
        // fd.append("repeat", "없음");
        // fd.append("date_range", JSON.stringify([onlyDate, onlyDate]));
        // fd.append("upload_time", onlyTime);
        // fd.append("alert_check", "false");
        // fd.append("user_id", localStorage.getItem("user_id"));
        // fd.append("type", "auto");

        const data = {
            title: initTitle + "",
            age: core_f + "0",
            style: initStyle + "",
            channel: initChannel + "",
            repeat: "없음",
            date_range: [onlyDate, onlyDate],
            upload_time: onlyTime,
            alert_check: false,
            user_id: localStorage.getItem("user_id"),
            image: imageData,
            type: "auto",
            insta_copyright: instaText || "",
            copyright: copyright,
        };

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/app/save`,
                data,
                { headers: { "Content-Type": "application/json" } }
            );
            const { success, imageUrl } = response.data || {};

            if (success && imageUrl) {
                // console.log("저장된 경로:", imageUrl);
                // 기록 저장
                const newRecord = {
                    image_path: imageUrl, // 썸네일/원본 URL
                    title: String(initTitle), // "1" | "2" | "3"
                    age: typeof core_f === "string" ? Number(core_f) : core_f,
                    style: initStyle, // 숫자 or 문자열: Records에서 쓰는 타입에 맞추기
                    channel: Number(initChannel),
                    repeat_time: "없음",
                    start_date: onlyDate,
                    end_date: onlyDate,
                    insta_copyright: instaText,
                    copyright: copyright,
                };

                // ✅ 전역 즉시 반영 (네트워크 재조회 없이 홈/Records가 바로 갱신됨)
                addRecord(newRecord);

                // 앱에 넘기기
                // Web → App 표준 브릿지: START_SHARE 전송
                const requestId = Math.random().toString(36).slice(2);

                // const makeNaverSearchUrl = (name, region) =>
                //     `https://map.naver.com/p/search/${encodeURIComponent(`${region} ${name}`)}`;
                const platform = platformFromChannel(initChannel);
                let link = "";
                // if (platform === 'KAKAO') {
                //     link = makeNaverSearchUrl((localStorage.getItem("storeName")), (localStorage.getItem("roadName")));
                // }
                if (platform === "KAKAO") {
                    const name = (
                        localStorage.getItem("storeName") || ""
                    ).trim();
                    const region = (
                        localStorage.getItem("roadName") || ""
                    ).trim();
                    if (name && region) {
                        const label = `${region} ${name}`.trim();
                        const long = `https://map.naver.com/p/search/${encodeURIComponent(
                            label
                        )}`;
                        // 👇 성공시에만 link 세팅, 실패하면 빈 문자열 유지
                        link = await axios
                            .post(
                                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/g`,
                                { url: long }
                            )
                            .then((r) => r.data?.short || "")
                            .catch(() => "");
                    }
                }

                setSharePending(true);
                postToApp({
                    type: "share.toChannel",
                    requestId,
                    social: platform,
                    data: {
                        imageUrl: imageUrl,
                        caption: instaText || "",
                        // hashtags: "#wizmarket",
                        couponEnabled: false,
                        // link: link
                        ...(platform === "KAKAO" && link && { link }),
                    },
                });
                // DEV 환경(브라우저) 폴백
                if (!window.ReactNativeWebView) {
                    // console.log("[DEV] START_SHARE", { platform, caption: instaText, imageUrl: imageUrl.slice(0, 64) + "..." });

                    navigate("/auto/marketing/final", {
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

                // 앱의 SHARE_RESULT를 기다렸다가 이동
                const off = addAppMessageListener((msg) => {
                    if (msg?.type !== "SHARE_RESULT") return;
                    // (선택) 플랫폼 매칭: 동시에 여러 공유가 있을 때 안전
                    if (
                        msg?.payload?.platform &&
                        msg.payload.platform !== platform
                    )
                        return;

                    off?.();
                    setSharePending(false);

                    const ok = msg?.payload?.success === true;
                    if (!ok) {
                        // 실패/취소면 이동하지 않음 (필요 시 안내만)
                        alert(
                            "해당 앱이 존재하지 않습니다. 앱 설치 후 다시 시도해주세요."
                        );
                        return;
                    }

                    navigate("/auto/marketing/final", {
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
                            type: "auto",
                            time: fullDate,
                        },
                    });
                });

                // 응답 없으면 아무것도 하지 않기 — 타임아웃 콜백만 정리
                setTimeout(() => {
                    off?.();
                    setSharePending(false);
                }, 150000);
            } else {
                alert("저장 실패");
            }
        } catch (error) {
            console.error("백엔드 요청 실패:", error);
            alert("저장 오류");
        } finally {
            setIsLoading(false);
        }
    };

    // 초기값과 현재 selections 비교
    const hasChanged =
        selections.title !== initTitle || selections.channel !== initChannel;

    useStrictBackBlock(true);

    return (
        <div className="h-dvh flex flex-col">
            {/* <div className="flex justify-between items-center">
                <button onClick={returnHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                <span className="w-6" />
            </div> */}
            <div
                ref={headerRef}
                className="fixed top-0 left-0 right-0 z-10"
            >
                <HeaderIconL
                    className=""
                    title="생성 완료"
                    icon={home}
                    onIconClick={returnHome}
                />
            </div>

            <div
                className="flex-1 px-[16px] overflow-y-auto"
                style={{ paddingTop: headerSpace, paddingBottom: bottomSpace }}
            >
                <div className="flex flex-col pt-[16px] gap-[8px]">
                    <h2 className="text-t2 text-text-default">완성되었습니다✨</h2>
                    <p className="text-b2 text-text-subtler">
                        원하는 이미지 1개를 포스팅해보세요
                    </p>
                </div>

                {/* <div className="flex item-center text-l font-bold pt-3">
                홍보 컨텐츠 생성 설정
                <div className="text-xs font-nomal text-gray-500 px-2 relative top-[5px]">
                    항목을 눌러 생성하실 수 있습니다.
                </div>
            </div> */}

                <div className="mt-[24px] w-full bg-surface-light-subtle p-[12px] pl-[16px] rounded-[16px]">
                    <div className="flex items-center justify-between gap-[8px]">
                        <div className="text-t4 text-text-subtle">옵션 설정</div>
                        <Chip
                            chip="d"
                            status="selected"
                            label="변경하기"
                            onClick={handleEdit}
                        />
                    </div>
                    <SelectOptionButton
                        selectedTags={selectedTags}
                    // onEdit={handleEdit}
                    />
                </div>

                {hasChanged && (
                    <p className="pt-2 text-sm text-red-500">
                        채널과 주제를 변경 시 이미지 재생성을 먼저 해주세요.
                    </p>
                )}

                <AdsSwiper
                    imageTemplateList={[imageSrc]}
                    content={copyright.replace(/["']/g, "").trim()}
                    title={initTitle || "1"}
                    useOption={initChannel || "1"}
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
                        channel={channelOptions[selections.channel]}
                        value={instaText}
                        onChange={handleTextChange}
                        toastBottomOffset={toastOffset}
                    />
                )}
            </div>
            {/* <BottomSheet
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
            </BottomSheet> */}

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
            <div ref={footerRef} className="fixed bottom-0 left-0 right-0 z-10">                                
                <div className="px-[16px] pt-[12px] bg-surface-light-white">
                    <label className="inline-flex items-center">
                        <input
                            type="checkbox"
                            checked={regenWithSameOption}
                            onChange={(e) => setRegenWithSameOption(e.target.checked)}
                            className="sr-only"
                        />
                        <img
                            src={regenWithSameOption ? checkOn : checkOff}
                            alt={regenWithSameOption ? "옵션 그대로 다시 생성: 켜짐" : "옵션 그대로 다시 생성: 꺼짐"}
                        />
                        <span className="pl-[4px] text-b1 text-text-subtle">
                            옵션 그대로 다시 생성
                        </span>
                    </label>
                </div>
                <SplitRowHalf
                    leftText="다시 생성하기"
                    rightText="포스팅하기"
                    leftLeftIcon={retry}
                    onLeft={handleRegenClick}
                    onRight={onUpload}
                    leftType="border"
                    rightType={onUpload ? "fill" : "gray"}
                    disabled={isLoading || hasChanged || sharePending}
                />
            </div>

            {/* <div className="flex gap-2 w-full pt-4">
                {/* 왼쪽 버튼 통일 *
                <button
                    onClick={reGenerate}
                    className="flex items-center justify-center gap-2 border-2 border-[#7864F9] rounded-xl text-[#7864F9] text-base h-12 w-full"
                >
                    <span>다시 생성하기</span>
                    <img src={RetryColor} className="w-5 h-5" alt="재생성 아이콘" />
                </button>

                {/* 오른쪽 업로드 버튼 *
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
{/* 
            {
                showRegenPopup && (
                    <div
                        className="fixed inset-0 z-10 flex items-center justify-center bg-surface-dark-absolute-dimmed_60"
                        onClick={() => setShowRegenPopup(false)}
                    >
                        <div
                            className="w-[312px] px-[24px] pt-[24px] rounded-[24px] bg-surface-light-white-layered"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className="text-t3 text-text-default pb-[8px]">
                                다시 생성하기
                            </h2>
                            <p className="text-b2 text-text-subtler">
                                AI가 추천한 옵션 그대로 생성하시겠어요? 옵션
                                설정으로 변경할 수 있어요.
                            </p>
                            <p className="text-b2 text-text-danger">
                                * AI 이미지를 새롭게 생성할 경우 토큰이 차감될 수
                                있습니다.
                            </p>

                            <div className="pt-[24px] flex flex-col gap-[8px] -mx-[12px] pb-[16px]">
                                <TwinColumn
                                    topType="fill"
                                    topText="옵션 변경하기"
                                    onTop={handleRegenChangeOption}
                                    bottomType="border"
                                    bottomText="옵션 그대로 생성하기"
                                    onBottom={reGenerate}
                                />
                            </div>
                        </div>
                    </div>
                )
            } */}
        </div >
    );
};

export default AutoMarketingResult;
