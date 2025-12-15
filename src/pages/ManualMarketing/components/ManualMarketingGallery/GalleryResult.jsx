import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../../Ads/components/detailComponents/AdsSwiper";
import { toCanvas } from "html-to-image";
// import couponImg from "../../../../assets/image/icon/coupon.png";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";
import axios from "axios";
import useStrictBackBlock from "../../../../bridges/useStrictBackBlock";
import { useRecordsStore } from "../../../../stores/useReordsStore";
import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import close from "../../../../assets/icons/System/close.svg"
import { Chip } from "../../../../assets/components/Chip";
import SelectOptionButton from "../../../AutoMarketing/components/detailComponents/SelectOptionButton"
import InstaTextArea from "../../../AutoMarketing/components/detailComponents/InstaTextArea";
import { useFixedLayout } from "../../../../hooks/useFixedLayout"
import { useToastOffset } from "../../../../hooks/useToastOffset"
import TokenPopup from "../../../Ads/components/detailComponents/TokenPopup";
import Popup from "../../../../assets/components/PopupGroup";
import { TwinColumn } from "../../../../assets/components/ButtonGroup";
import checkOn from "../../../../assets/icons/Select/check_checked.svg";
import checkOff from "../../../../assets/icons/Select/check_unchecked.svg";
import { SplitRowHalf } from "../../../../assets/components/ButtonGroup";
import retry from "../../../../assets/icons/System/repeat_primary.svg";
// import useAuth from "../../../../hooks/Regist/useAuth";
// import AuthDebugPanelInline from "../../../AdsLogin/components/detailComponents/AuthDebugPanelInline";


const platformFromChannel = (ch) => {
    switch ((ch || "").trim()) {
        case "인스타그램": return "INSTAGRAM";
        case "인스타 게시물": return "INSTAGRAM";
        case "인스타 스토리": return "INSTAGRAM_STORIES";
        case "카카오톡": return "KAKAO";
        case "네이버밴드": return "BAND"
        case "X(트위터)": return "TWITTER";
        default: return "SYSTEM"; // OS 공유 시트 등 폴백
    }
};

const ManualMarketingCameraResult = () => {
    // const { session, isAuthed, loading, error } = useAuth();
    const location = useLocation();
    const { state, data, origin, userCopy = "", tokenAll } = location.state;
    const storeBusinessNumber = data.store_business_number;
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    // const [checkedBox] = useState(false);
    const [showTokenModal, setShowTokenModal] = useState(false);
    const [skipRegenPopup, setSkipRegenPopup] = useState(() => {
        try {
            const v = localStorage.getItem("re_popup");
            return v === "true";
        } catch {
            return false;
        }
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

    // 글로벌 기록 스토어 저장용
    const addRecord = useRecordsStore((s) => s.addRecord);


    const channelToIdMap = {
        카카오톡: 1,
        "인스타 스토리": 2,
        인스타그램: 3,
        "인스타 게시물": 3,
        블로그: 4,
        네이버밴드: 6,
        "X(트위터)": 7
    };

    const titleToIdMap = {
        "매장 홍보": 1,
        "상품 소개": 2,
        이벤트: 3,
    };
    // 초기 값
    let {
        origin_image,
        title,
        channel,
        copyright,
        custom_menu,
        core_f,
        store_name,
        road_name,
        main,
        detail_category_name,
        insta_copyright,
        style,
        prompt,
        filter_idx,
        event_title
    } = state || {};


    if (title === "이벤트" && event_title !== "") {
        copyright = `제목 : ${event_title ?? ""} 내용 : ${copyright ?? ""}`;
    }

    const defaultChannel = channelToIdMap[channel] || "1";
    const defaultTitle = titleToIdMap[title] || "1";

    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;

    const [weekday, setWeekday] = useState("");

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

    const [, setSharePending] = useState(false);


    const [instaText, setInstaText] = useState(insta_copyright || "");

    const handleTextChange = (e) => {
        setInstaText(e.target.value);
    };


    // 생성된 이미지 처리
    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스

    // 바텀 시트 설정
    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        setCheckImages([index]);
    };

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    };

    // ✅ 키 (유저별로 분리 추천)
        const REGEN_SAME_OPTION_KEY = `regen_same_option:${localStorage.getItem("user_id") || "guest"}`;
    
        // ✅ 체크박스 state: localStorage 값으로 초기화
        const [regenWithSameOption, setRegenWithSameOption] = useState(() => {
            try {
                const v = localStorage.getItem(REGEN_SAME_OPTION_KEY);
                return v === null ? true : v === "true"; // 없으면 기본 true
            } catch {
                return true;
            }
        });
    
        // ✅ 값이 바뀔 때마다 저장
        useEffect(() => {
            try {
                localStorage.setItem(REGEN_SAME_OPTION_KEY, String(regenWithSameOption));
            } catch { }
        }, [regenWithSameOption, REGEN_SAME_OPTION_KEY]);

    const onUpload = async () => {
        setIsLoading(true);

        // const platform = platformFromChannel(channel);

        let useOptionPath = "";
        let titlePath = "";
        const normalizedTitle = String(title);
        const normalizedUseOption = String(channel);

        if (["1", "매장 홍보", "2", "상품 소개"].includes(normalizedTitle)) {
            titlePath = "intro";
        } else if (["3", "이벤트"].includes(normalizedTitle)) {
            titlePath = "event";
        }

        if (["1", "인스타스토리", "스토리", "인스타 스토리", "카카오톡", "2"].includes(normalizedUseOption)) {
            useOptionPath = "4to7";
        } else if (["3", "인스타그램", "인스타 게시물", "인스타", "피드", "블로그", "4", "5", "네이버밴드", "X(트위터)"].includes(normalizedUseOption)) {
            useOptionPath = "1to1";
        }

        // const index = checkImages[0];
        // const key = `template_${titlePath}_${useOptionPath}_${index}`; // 예: template_event_4to7_5
        // const templateElement = document.getElementById(key);
        const index = checkImages[0];

        if (index === undefined || index === null) {
            console.log({ index });
            alert("템플릿이 적용된 이미지를 선택해 주세요.");
            setIsLoading(false);
            return;
            // } else if (!templateElement) {
            //     console.log(key);
            //     alert("템플릿 요소를 찾을 수 없습니다.");
            //     setIsLoading(false);
            //     return;
        }

        let templateElement = null;
        let couponEl = null;
        let cursorElements = [];
        let editableElements = [];
        let imageData;

        try {
            if (index === 0) {
                // ✅ 원본: DOM 캡처 생략, AdsSwiper에 넣었던 원본 dataURL 그대로 사용
                imageData = imageSrc; // 예: data:image/png;base64,....
            } else {
                // ✅ 템플릿: 기존처럼 DOM 캡처
                const key = `template_${titlePath}_${useOptionPath}_${index}`;
                templateElement = document.getElementById(key);
                if (!templateElement) {
                    console.log(key);
                    alert("템플릿 요소를 찾을 수 없습니다.");
                    setIsLoading(false);
                    return;
                }
                // 표시용 클래스/보더 제거
                cursorElements = Array.from(templateElement.querySelectorAll(".blinking-cursor"));
                cursorElements.forEach((el) => {
                    el.classList.remove("blinking-cursor");
                    el.classList.add("no-blinking");
                });

                editableElements = Array.from(templateElement.querySelectorAll(".editable-text"));
                editableElements.forEach((el) => {
                    el.setAttribute("data-prev-border", el.style.border || "");
                    el.style.border = "none";
                });

                // ==== 핵심 변경: 특정 키에서만 캔버스 직접 합성 ====
                const exporter = window.__templateExports?.[key];
                // let imageData;

                // if ((key === "template_event_4to7_5" || key === "template_event_1to1_3") && typeof exporter === "function") {
                if (typeof exporter === "function") {
                    // ✅ 새 방식: 배경+그라데이션+텍스트를 캔버스에서 직접 합성 (JPEG/PNG는 exporter 내부 결정)
                    imageData = await exporter(); // dataURL 반환
                } else {
                    // ✅ 기존 방식 유지: html-to-image → toCanvas
                    //   해상도 향상: 내부 2배 렌더(원하면 배율 조절)
                    const w = templateElement.offsetWidth;
                    const h = templateElement.offsetHeight;
                    const canvas = await toCanvas(templateElement, {
                        width: w * 2,
                        height: h * 2,
                        style: { transform: "scale(2)", transformOrigin: "top left" },
                        cacheBust: true,
                    });
                    imageData = canvas.toDataURL("image/png", 1.0);
                }
            }
            // ===============================================

            // 이후 저장/공유 로직은 기존 그대로
            const ageStr = core_f.match(/\d+/)?.[0];
            const styleMap = { "원본 사용": 7, "배경만 제거": 8, "배경 AI변경": 9, "필터": 10 };

            const getFormattedDate = () => {
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const date = String(now.getDate()).padStart(2, '0');
                const hours = String(now.getHours()).padStart(2, '0');
                const minutes = String(now.getMinutes()).padStart(2, '0');
                return {
                    fullDate: `${year}-${month}-${date} ${hours}:${minutes}`,
                    onlyDate: `${year}-${month}-${date}`,
                    onlyTime: `${hours}:${minutes}`
                };
            };
            const { fullDate: ManualDateTime, onlyDate, onlyTime: ManualTime } = getFormattedDate();
            const manualDateRange = [onlyDate, onlyDate];

            const userId = localStorage.getItem("user_id");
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
                insta_copyright: instaText || "",
                copyright: copyright,
            };
            const requestId = Math.random().toString(36).slice(2);

            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/app/save`,
                    data,
                    { headers: { "Content-Type": "application/json" } }
                );
                const { success, imageUrl } = response.data || {};

                if (success && imageUrl) {

                    // 기록 저장
                    const newRecord = {
                        image_path: imageUrl,                         // 썸네일/원본 URL
                        title: String(defaultTitle),                  // "1" | "2" | "3"
                        age: typeof ageStr === "string" ? Number(ageStr) : ageStr,
                        style: styleMap[style],                       // 숫자 or 문자열: Records에서 쓰는 타입에 맞추기
                        channel: Number(defaultChannel),
                        repeat_time: "없음",
                        start_date: Array.isArray(manualDateRange) ? manualDateRange[0] : undefined,
                        end_date: Array.isArray(manualDateRange) ? manualDateRange[1] : undefined,
                        insta_copyright: instaText,
                        copyright: copyright,
                    };

                    // ✅ 전역 즉시 반영 (네트워크 재조회 없이 홈/Records가 바로 갱신됨)
                    addRecord(newRecord);

                    // const makeNaverSearchUrl = (name, region) =>
                    //     `https://map.naver.com/p/search/${encodeURIComponent(`${region} ${name}`)}`;

                    const platform = platformFromChannel(channel);
                    let link = ""
                    // if (platform === 'KAKAO') {
                    //     link = makeNaverSearchUrl((localStorage.getItem("storeName")), (localStorage.getItem("roadName")));
                    // }
                    if (platform === "KAKAO") {
                        const name = (localStorage.getItem("storeName") || "").trim();
                        const region = (localStorage.getItem("roadName") || "").trim();
                        if (name && region) {
                            const label = `${region} ${name}`.trim();
                            const long = `https://map.naver.com/p/search/${encodeURIComponent(label)}`;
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

                    if (!window.ReactNativeWebView) {
                        console.log("[DEV] START_SHARE", { platform, caption: instaText, imageUrl: imageUrl.slice(0, 64) + "..." });
                        navigate("/manual/marketing/final", {
                            state: {
                                image: imageData,
                                selections: {
                                    title: defaultTitle + "",
                                    age: ageStr,
                                    channel: defaultChannel + "",
                                    style: styleMap[style] + "",
                                },
                                instaText: instaText || "",
                                storeBusinessNumber,
                                type: "manual",
                                time: ManualDateTime,
                            },
                        });
                    }

                    const off = addAppMessageListener((msg) => {
                        if (msg?.type !== "SHARE_RESULT") return;
                        if (msg?.payload?.platform && msg.payload.platform !== platform) return;

                        off?.();
                        setSharePending(false);

                        const payload = msg.payload || {};
                        const ok = payload.success === true;
                        const errorCode = payload.error_code;
                        const cancelled = payload.cancelled;

                        if (ok) {
                            navigate("/manual/marketing/final", {
                                state: {
                                    image: imageData,
                                    selections: {
                                        title: defaultTitle + "",
                                        age: ageStr,
                                        channel: defaultChannel + "",
                                        style: styleMap[style] + "",
                                    },
                                    instaText: instaText || "",
                                    storeBusinessNumber,
                                    type: "manual",
                                    time: ManualDateTime,
                                },
                            });
                            return
                        }
                        // 2) 앱 미설치 + 스토어로 보낸 케이스 → 아무 알럿도 안 띄우고 조용히 종료
                        if (errorCode === "app_not_installed") {
                            // 필요하면 토스트 정도는 가능
                            // showToast("앱 설치 후 다시 시도해 주세요.");
                            return;
                        }

                        // 3) 사용자가 네이티브에서 취소한 경우 → 조용히 종료 (원하면 토스트)
                        if (cancelled) {
                            // showToast("공유가 취소되었어요.");
                            return;
                        }

                        // 4) 그 외 진짜 에러일 때만 알럿
                        alert("공유 중 오류가 발생했습니다. 다시 시도해 주세요.");

                    });

                    setTimeout(() => { off?.(); setSharePending(false); }, 150000);
                } else {
                    alert("저장 실패");
                }
            } catch (error) {
                console.error("요청 실패:", error);
                alert("저장 오류");
            }
        } catch (error) {
            console.error("Error capturing high-quality image:", error);
            alert("이미지 생성 중 오류가 발생했습니다.");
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

            setIsLoading(false);
        }
    };

    const onRegenStraight = () => {
        navigate("/manual/marketing/camera/loading", {
            state: {
                imageFile: origin,
                channel,
                title,
                age: core_f,
                style,
                bg_prompt: prompt,
                filter: filter_idx,
                custom_menu,
                category: data.detail_category_name || data.category,
                store_name: data.store_name,
                road_name: data.road_name,
                district_name: data.district_name,
                main: data.main,
                temp: data.temp,
                data,
                customText: userCopy,
            },
        });
    }

    const onRegenOption = () => {
        if (tokenAll <= 0) {
            setShowTokenModal(true);
            return;
        }

        const prev = {
            custom_menu,
            age: core_f,
            channel,
            theme: title,
            style,
            bg_prompt: prompt,
            filter: filter_idx,
        };


        navigate(`/manual/marketing/gallery/regen`, {
            state: {
                prev,
                data,
                state,
                origin,
                userCopy,
                isRegen: true,
            },
        });
    }

    // 팝업창
    const [popupOpen, setPopupOpen] = useState(false);
    const onOut = () => {
        setPopupOpen(false);
    }
    const [noPopup, setNoPopup] = useState(false); // 기본: 체크 ON
    const NoPopup = () => {
        setNoPopup((prev) => !prev);
    };

    const handleRegenClick = () => {
        if (tokenAll <= 0) {
            setShowTokenModal(true);
            return;
        }

        // 옵션 변경 모드면 바로 옵션 설정 화면으로 이동
        if (!regenWithSameOption) {
            onRegenOption();
            return;
        }

        // 옵션 그대로 재생성 + 토큰 차감 모드
        if (skipRegenPopup) {
            // 이미 re_popup == true → 팝업 없이 바로 재생성
            onRegenStraight();
            return;
        }

        setPopupOpen(true);
    };

    // 옵션 태그 표시용
    const selectedTags = [
        { key: "age", prefix: "고객", label: core_f },
        {
            key: "channel",
            prefix: "채널",
            label: channel,
        },
        {
            key: "title",
            prefix: "맞춤주제",
            label: title,
        },
        // { key: "style", prefix: "스타일", label: styleOptions[selections.style] },
    ];

    useStrictBackBlock(true);


    const popupSubtitle = (
        <div className="space-y-1 text-b2">
            <p>이전 옵션 그대로 생성하시겠습니까? 옵션을 변경할 수 있어요.</p>
            <p className="text-text-danger text-b2">
                * 이미지를 재생성할 경우 토큰이 차감됩니다.
            </p>
        </div>
    );

    // 팝업에서 "다시 생성하기" 버튼 눌렀을 때
    const handleRegenConfirm = async () => {
        // "다시 보지 않기" 체크 + 아직 re_popup 저장 안 됐을 때만 서버/로컬 반영
        if (noPopup && !skipRegenPopup) {
            const userId = localStorage.getItem("user_id");
            if (userId) {
                try {
                    await axios.post(
                        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/re_popup`,
                        {
                            user_id: userId,
                            re_popup: true,
                        }
                    );
                    localStorage.setItem("re_popup", "true");
                    setSkipRegenPopup(true);
                } catch (err) {
                    console.log("re_popup save error", err);
                }
            }
        }

        if (regenWithSameOption) {
            onRegenStraight();   // 옵션 그대로 다시 생성
        } else {
            onRegenOption();     // 옵션 변경 화면으로 이동
        }
        setPopupOpen(false);
    };


    return (
        <div className="h-dvh flex flex-col">
            {/* <div className="mt-6">
                <AuthDebugPanelInline
                    session={session}
                    isAuthed={isAuthed}
                    loading={loading}
                    error={error}
                />
            </div> */}
            <div
                ref={headerRef}
                className="fixed top-0 left-0 right-0 z-10"
            >
                <HeaderIconL
                    title="생성 완료"
                    icon={close}
                    onIconClick={returnHome}
                />
            </div>

            <div
                className="flex-1 px-[16px] overflow-y-auto"
                style={{ paddingTop: headerSpace, paddingBottom: bottomSpace }}
            >
                <div className="pt-[16px]">
                    <h2 className="text-t2 text-text-default">완성되었습니다✨</h2>
                    <p className="text-b2 text-text-subtler pt-[8px]">
                        원하는 이미지 1개를 포스팅해 보세요.
                    </p>
                </div>

                <div className="pt-[24px]">
                    <div className="w-full bg-surface-light-subtle p-[12px] pl-[16px] rounded-[16px]">
                        <div className="flex items-center justify-between gap-[8px]">
                            <div className="text-t4 text-text-subtle">옵션 설정</div>
                            <Chip
                                chip="d"
                                status="selected"
                                label="변경하기"
                                onClick={onRegenOption}
                            />
                        </div>
                        <SelectOptionButton
                            selectedTags={selectedTags}
                        // onEdit={handleEdit} // 칩 개별 클릭해도 같은 옵션 페이지로 이동
                        />
                    </div>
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
                    tag={detail_category_name}
                    weekday={weekday}
                    // checkedBox={checkedBox}
                    toastBottomOffset={toastOffset}
                />

                {instaText && (
                    <InstaTextArea
                        channel={channel}
                        value={instaText}
                        onChange={handleTextChange}
                        toastBottomOffset={toastOffset}
                    />
                )}

            </div>

            

            <TokenPopup
                isOpen={showTokenModal}
                onClose={() => setShowTokenModal(false)}
            />

            <div ref={footerRef} className="fixed bottom-0 left-0 right-0 z-10">
                <div className="px-[16px] pt-[12px] bg-surface-light-white">
                    <label className="inline-flex items-center">
                        <input
                            type="checkbox"
                            checked={regenWithSameOption}
                            onChange={(e) => {
                                setRegenWithSameOption(e.target.checked);
                            }}
                            className="sr-only"
                        />
                        <img
                            src={regenWithSameOption ? checkOn : checkOff}
                            alt={regenWithSameOption ? "옵션 그대로 다시 생성: 켜짐" : "옵션 그대로 다시 생성: 꺼짐"}
                        />
                        <span
                            className={`pl-[4px] text-b1 ${regenWithSameOption ? "text-text-subtle" : "text-text-disabled"
                                }`}
                        >
                            옵션 그대로 다시 생성
                        </span>
                    </label>
                </div>
                <SplitRowHalf
                    leftText="다시 생성하기"
                    rightText={isLoading ? "포스팅하기" : "포스팅하기"}
                    leftLeftIcon={retry}
                    onLeft={handleRegenClick}
                    onRight={isLoading ? undefined : onUpload}   // 업로드 중엔 클릭 막기
                    leftType="border"
                    rightType={isLoading ? "gray" : "fill"}      // 🔥 여기!
                    rightDisabled={isLoading}                   // 버튼 자체도 disabled
                />
            </div>
            <Popup
                isOpen={popupOpen}
                onClose={onOut}
                title={"다시 생성하기"}        // ✅ 동적 타이틀
                subtitle={popupSubtitle}  // ✅ 동적 서브텍스트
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
                            <span
                                data-nopopup={String(noPopup)}
                                className={`text-b1 ${noPopup ? "text-text-default" : "text-text-disabled"}`}
                            >
                                다시 보지 않기
                            </span>
                        </button>
                        <TwinColumn
                            topType={"fill"}
                            topText={"다시 생성하기"}   // ✅ 버튼 텍스트도 분기
                            onTop={handleRegenConfirm}   // ✅ 위에서 만든 함수 사용
                            bottomType={"empty"}
                            bottomText={"취소"}
                            onBottom={onOut}
                        />
                    </>
                }
            />
        </div >
    );
};

export default ManualMarketingCameraResult;