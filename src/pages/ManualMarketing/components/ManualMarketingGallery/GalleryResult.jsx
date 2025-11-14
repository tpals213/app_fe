import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../../Ads/components/detailComponents/AdsSwiper";
import RetryColor from "../../../../assets/image/main/retry_color.png";
import { toCanvas } from "html-to-image";
import { X } from "lucide-react";
import CameraRegenBottomSheet from "../ManualMarketingCamera/components/CameraRegenBottomSheet";
import couponImg from "../../../../assets/image/icon/coupon.png";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";
import axios from "axios";
import useStrictBackBlock from "../../../../bridges/useStrictBackBlock";
import { useRecordsStore } from "../../../../stores/useReordsStore";

const channelMap = {
    "1": "카카오톡",
    "2": "인스타 스토리",
    "3": "인스타그램",
    "4": "블로그",
    "5": "문자메시지",
    "6": "네이버밴드",
    "7": "X(트위터)",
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
    "10": "필터"
};

const ageMap = {
    "1": "10대",
    "2": "20대",
    "3": "30대",
    "4": "40대",
    "5": "50대",
    "6": "60대 이상",
};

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
    const location = useLocation();
    const { state, data, origin, userCopy = "" } = location.state;
    const storeBusinessNumber = data.store_business_number;
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [checkedBox] = useState(false);

    // 글로벌 기록 스토어 저장용
    const addRecord = useRecordsStore((s) => s.addRecord);


    const channelToIdMap = {
        카카오톡: 1,
        "인스타 스토리": 2,
        인스타그램: 3,
        "인스타 게시물": 3,
        블로그: 4,
        네이버밴드 : 6,
        "X(트위터)": 7
    };

    const titleToIdMap = {
        매장홍보: 1,
        상품소개: 2,
        이벤트: 3,
    };
    // 초기 값
    let {
        origin_image,
        title,
        channel,
        copyright,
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

    const [customTextByTitle, setCustomTextByTitle] = useState({
        "매장홍보": "",
        "상품소개": "",
        "이벤트": "",
    });

    // 첫 진입 시, 현재 결과의 주제(title)에 사용자 입력 시드(있을 때만)
    useEffect(() => {
        const seed = String(userCopy || "").trim();
        if (seed) {
            setCustomTextByTitle(prev => ({ ...prev, [title]: seed }));
        }
    }, [title, userCopy]);

    const originImage = origin;
    // 매칭된 숫자 값 추출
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

    const [sharePending, setSharePending] = useState(false);

    useEffect(() => {
        const off = addAppMessageListener((msg) => {
            if (!msg || typeof msg !== "object") return;
            const { type, payload = {} } = msg;
            if (type === "SHARE_RESULT") {
                setSharePending(false);
                // if (payload.success) {
                //     console.log(`ok platform=${payload.platform} post=${payload.post_id || "-"}`);
                // } else {
                //     alert(`공유 실패: ${payload.error_code || ""} ${payload.message || ""}`);
                // }
            }
        });
        return off;
    }, []);

    const [instaText, setInstaText] = useState(insta_copyright || "");

    const handleTextChange = (e) => {
        setInstaText(e.target.value);
    };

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

    // 생성된 이미지 처리
    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스
    // const [uploadImages, setUploadImages] = useState([]); // 선택된 이미지들

    // 바텀 시트 설정
    const [open, setOpen] = useState(false);
    const [regenChannel, setRegenChannel] = useState(channel);
    const aiChannel = channelMap[localStorage.getItem("aiChannel") || "1"];
    const [regenTitle, setRegenTitle] = useState(title);
    const aiTitle = titleMap[localStorage.getItem("aiTitle") || "1"];
    const [regenAge, setRegenAge] = useState(core_f);
    const aiAge = ageMap[localStorage.getItem("aiAge") || "3"];
    const [regenStyle, setRegenStyle] = useState(style);
    const aiStyle = styleMap[localStorage.getItem("aiStyle") || "1"];
    const [bgPrompt, setBgPrompt] = useState(prompt);
    const [filter, setFilter] = useState(filter_idx);

    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        setCheckImages([index]);
    };

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    };

    const onUpload = async () => {
        setIsLoading(true);

        let useOptionPath = "";
        let titlePath = "";
        const normalizedTitle = String(title);
        const normalizedUseOption = String(channel);

        if (["1", "매장홍보", "2", "상품소개"].includes(normalizedTitle)) {
            titlePath = "intro";
        } else if (["3", "이벤트"].includes(normalizedTitle)) {
            titlePath = "event";
        }

        if (["1", "인스타스토리", "스토리", "인스타 스토리", "카카오톡", "2"].includes(normalizedUseOption)) {
            useOptionPath = "4to7";
        } else if (["3", "인스타그램", "인스타", "피드", "블로그", "4", "5", "네이버밴드", "X(트위터)"].includes(normalizedUseOption)) {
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

                // 쿠폰 아이콘 (onSave와 동일 좌표)
                if (checkedBox) {
                    await loadReadyImage(couponImg); // 로드 보장
                    couponEl = document.createElement("img");
                    couponEl.src = couponImg;
                    couponEl.alt = "쿠폰";
                    couponEl.className = "w-16 h-16 object-contain";
                    couponEl.style.position = "absolute";
                    couponEl.style.bottom = "28px";
                    couponEl.style.right = "20px";
                    couponEl.style.zIndex = "99";
                    if (getComputedStyle(templateElement).position === "static") {
                        templateElement.style.position = "relative";
                    }
                    templateElement.appendChild(couponEl);
                    await nextFrame();
                }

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

                        const ok = msg?.payload?.success === true;
                        if (!ok) {
                            alert("해당 앱이 존재하지 않습니다. 앱 설치 후 다시 시도해주세요.");
                            return;
                        }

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



    // 초기값과 현재 selections 비교
    const hasChanged =
        regenTitle !== title ||
        regenChannel !== channel


    useStrictBackBlock(true);

    return (
        <div className="p-4 bg-white text-black min-h-screen">
            <div className="flex justify-between items-center pb-4">
                <button onClick={returnHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
            </div>
            <div>
                <p className="text-xl">
                    홍보이미지가 완성됐어요!
                </p>
                <p className="text-2xl font-extrabold">원하시는 이미지1개를 선택해주세요.</p>
            </div>
            <div className="pl-2 pt-1 text-gray-500 text-xs">
                <p>· 업로드 채널 : {channel}</p>
                <p>
                    · 홍보내용 : {title}, {core_f}고객
                </p>
                <p>· 이미지가 마음에 안드시면 ‘다시 생성하기'로 재생성해주세요. 경우에 따라서 안어울리는 이미지가 생성될 수 있습니다. </p>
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
                checkedBox={checkedBox}
            />
            {instaText && (
                <div>
                    <textarea
                        className="w-full pt-4 p-2 border border-gray-300 rounded-md resize-none"
                        rows={10}
                        value={instaText}
                        onChange={handleTextChange}
                    // placeholder="인스타그램 문구를 입력하세요"
                    />
                </div>
            )}

            {/* <div className="flex pt-4">
                <label className="flex items-center px-1">
                    <input
                        type="checkbox"
                        checked={checkedBox}
                        onChange={(e) => setCheckedBox(e.target.checked)}
                    />
                    <p className="px-1">민생 회복 소비 쿠폰</p>
                </label>
            </div> */}

            <div className="w-full px-6 flex gap-4 pt-4">
                {/* 왼쪽 버튼 + 문구 영역 */}
                <div className="relative w-full pt-6 group">
                    {/* 안내 문구 (hover 시에만 노출) */}
                    <div className="absolute bottom-full left-1 bg-black text-white text-2xs px-3 py-2 rounded-lg z-10 w-48 text-left hidden group-hover:block">
                        “다시 생성하기”를 하실 경우 현재 생성된 이미지는
                        삭제되며 복구하실 수 없습니다. AI 이미지를 새롭게 생성할
                        경우 토큰이 차감될 수 있습니다.
                        {/* 아래 화살표 꼬리 */}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-black rotate-45" />
                    </div>

                    {/* 버튼 */}
                    <button
                        onClick={() => setOpen(true)}
                        className="bg-white text-[#7864F9] border border-[#7864F9] rounded-xl py-3 whitespace-nowrap w-full flex justify-center items-center"
                    >
                        <span className="text-base">다시 생성하기</span>
                        <img src={RetryColor} className="pl-2" alt="재생성" />
                    </button>
                    <CameraRegenBottomSheet
                        open={open}
                        onOpenChange={setOpen}
                        regenChannel={regenChannel}
                        setRegenChannel={setRegenChannel}
                        aiChannel={aiChannel}
                        regenTitle={regenTitle}
                        setRegenTitle={setRegenTitle}
                        aiTitle={aiTitle}
                        regenAge={regenAge}
                        setRegenAge={setRegenAge}
                        aiAge={aiAge}
                        regenStyle={regenStyle}
                        setRegenStyle={setRegenStyle}
                        aiStyle={aiStyle}
                        originImage={originImage}
                        data={data}
                        hasChanged={hasChanged}
                        bgPrompt={bgPrompt}
                        setBgPrompt={setBgPrompt}
                        filter={filter}
                        setFilter={setFilter}
                        customTextByTitle={customTextByTitle}
                        setCustomTextByTitle={setCustomTextByTitle}
                    />
                </div>

                {/* 오른쪽 버튼 */}
                <div className="w-full pt-6">
                    <button
                        // className="bg-[#7864F9] rounded-xl w-full py-3 whitespace-nowrap text-white flex justify-center items-center h-12"
                        className={`flex-grow py-3 rounded-xl text-base flex justify-center items-center h-12 w-full ${isLoading || hasChanged
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-[#7864F9] text-white"
                            }`}
                        onClick={onUpload}
                        disabled={isLoading || hasChanged || sharePending}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <span className="text-base">채널 업로드</span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ManualMarketingCameraResult;
