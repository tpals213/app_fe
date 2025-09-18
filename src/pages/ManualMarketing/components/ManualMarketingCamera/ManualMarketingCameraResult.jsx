import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../../Ads/components/detailComponents/AdsSwiper";
import RetryColor from "../../../../assets/image/main/retry_color.png";
import { toCanvas } from "html-to-image";
import { X } from "lucide-react";
import CameraRegenBottomSheet from "./components/CameraRegenBottomSheet";
import couponImg from "../../../../assets/image/icon/coupon.png";
import { addAppMessageListener, postToApp } from "../../../../bridges/appBridge";
import axios from "axios";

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
        case "인스타 스토리": return "INSTAGRAM_STORIES";
        case "카카오톡": return "KAKAO";
        default: return "system"; // OS 공유 시트 등 폴백
    }
};

const ManualMarketingCameraResult = () => {
    const location = useLocation();
    const { state, data, origin } = location.state;
    const storeBusinessNumber = data.store_business_number;
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [checkedBox, setCheckedBox] = useState(false);
    const channelToIdMap = {
        카카오톡: 1,
        "인스타 스토리": 2,
        인스타그램: 3,
        블로그: 4,
    };

    const titleToIdMap = {
        매장홍보: 1,
        상품소개: 2,
        이벤트: 3,
    };
    // 초기 값
    const {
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
    } = state || {};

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
                if (payload.success) {
                    console.log(`ok platform=${payload.platform} post=${payload.post_id || "-"}`);
                } else {
                    alert(`공유 실패: ${payload.error_code || ""} ${payload.message || ""}`);
                }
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
        // if (defaultChannel === 2) {
        //     // 다수 선택 가능
        //     if (checkImages.includes(index)) {
        //         // 이미 선택된 이미지를 다시 클릭 → 선택 해제
        //         const updatedCheckImages = checkImages.filter(
        //             (i) => i !== index
        //         );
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
    };

    const onUpload = async () => {
        setIsLoading(true);
        // const index = checkImages[0];

        let useOptionPath = "";
        let titlePath = "";
        const normalizedTitle = String(title);
        const normalizedUseOption = String(channel);

        if (
            ["1", "매장홍보", "2", "상품소개"].includes(
                normalizedTitle
            )
        ) {
            titlePath = "intro";
        } else if (["3", "이벤트"].includes(normalizedTitle)) {
            titlePath = "event";
        }

        if (
            [
                "1",
                "인스타스토리",
                "스토리",
                "인스타 스토리",
                "카카오톡",
                "2",
            ].includes(normalizedUseOption)
        ) {
            useOptionPath = "4to7";
        } else if (
            ["3", "인스타그램", "인스타", "피드", "블로그", "4"].includes(normalizedUseOption)
        ) {
            useOptionPath = "1to1";
        }

        // const templateElement = document.getElementById(
        //     `template_${titlePath}_${useOptionPath}_${index}`
        // );

        // if (!templateElement) {
        //     if (!index) alert("업로드할 템플릿을 선택해 주세요.");
        //     setIsLoading(false);
        //     return;
        // }

        try {
            const index = checkImages[0];

            const templateElement = document.getElementById(
                `template_${titlePath}_${useOptionPath}_${index}`
            );

            if (index == null) {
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

                            navigate("/manual/marketing/final", {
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
                                    type: "manual",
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
        regenTitle !== title ||
        regenChannel !== channel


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

            <div className="flex pt-4">
                <label className="flex items-center px-1">
                    <input
                        type="checkbox"
                        checked={checkedBox}
                        onChange={(e) => setCheckedBox(e.target.checked)}
                    />
                    <p className="px-1">민생 회복 소비 쿠폰</p>
                </label>
            </div>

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
