import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// import Bar from "../../../assets/image/auto/timelinebar.png";
// import Kakao from "../../../assets/image/sns/kakao.png";
// import Feed from "../../../assets/image/sns/feed.png";
// import blog from "../../../assets/image/sns/blog.png";
// import Story from "../../../assets/image/sns/story.png";
// import Band from "../../../assets/image/sns/band.png";
// import Save from "../../../assets/image/auto/save.png";
import BottomSheet from "./detailComponents/BottomSheet/BottomSheet";
import ReserveOptionSheet from "./detailComponents/BottomSheet/ReserveOptionSheet";
import useStrictBackBlock from "../../../bridges/useStrictBackBlock"
import axios from "axios";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import home from "../../../assets/icons/System/close.svg";
import { FillButton } from "../../../assets/components/ButtonGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { useToastOffset } from "../../../hooks/useToastOffset";

const AutoMarketingFinal = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { image, selections, instaText, storeBusinessNumber } = location.state || {};

    const channelNameMap = {
        "1": "카카오톡",
        "2": "인스타그램 스토리",
        "3": "인스타그램",
        "4": "네이버 블로그",
        "6": "네이버 밴드"
    };

    // const channelIconMap = {
    //     "1": Kakao,
    //     "2": Story,
    //     "3": Feed,
    //     "4": blog,
    //     "6": Band
    // };

    const titleNameMap = {
        "1": "매장 홍보",
        "2": "상품 소개",
        "3": "이벤트",
    };

    const ageMap = {
        "10": "10대",
        "20": "20대",
        "30": "30대",
        "40": "40대",
        "50": "50대",
        "60": "60대",
    };

    const channelName = channelNameMap[selections?.channel] || "채널";
    const titleName = titleNameMap[selections?.title] || "주제";
    // const channelIcon = channelIconMap[selections?.channel];
    // const isInstagram = selections?.channel === "3";
    const ageName = ageMap[selections?.age] || "20대"

    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const [repeat, setRepeat] = useState("");
    const [dateRange, setDateRange] = useState([null, null]);
    const [uploadTime, setUploadTime] = useState(null);
    const [alertCheck, setAlertCheck] = useState(true);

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

    const formatDate = (date) => {
        if (!date) return "";
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, "0");
        const dd = String(date.getDate()).padStart(2, "0");
        return `${yyyy}.${mm}.${dd}`;
    };

    const formatTime = (time) => {
        if (!time) return "";
        if (typeof time === "string") return time; // input type="time" 일 경우
        return time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    // 날짜, 시간 표시
    const formatDateTime = (date) => {
        if (!date) return "";
        // return `${formatDate(date)} ${formatTime(date)}`;
        return `${formatDate(date)}`;
    };
    const now = new Date();


    // 저장 처리
    // const StrDate = (date) => date?.toISOString().split("T")[0];
    // function StrDate(date) {
    //     return date.toLocaleDateString('sv-SE');
    // }
    // const formattedDateRange = dateRange
    //     .filter(Boolean)        // null 값 제거
    //     .map(StrDate);

    //메뉴얼용
    const getFormattedDate = () => {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const date = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        return {
            // fullDate: `${year}-${month}-${date} ${hours}:${minutes}`, // 전체 문자열
            onlyDate: `${year}-${month}-${date}`, // 날짜만
            onlyTime: `${hours}:${minutes}`      // 시간만
        };
    };

    const { onlyDate, onlyTime: ManualTime } = getFormattedDate();
    const manualDateRange = [onlyDate, onlyDate]

    const onSave = async () => {
        const userId = localStorage.getItem("user_id")

        const data = {
            title: selections.title,
            age: selections.age,
            style: selections.style + "",
            channel: selections.channel,
            repeat: "없음",
            date_range: manualDateRange,
            upload_time: ManualTime,
            alert_check: alertCheck,
            user_id: userId,
            image: image,
            type: "auto",
        }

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
            if (response.data.success) {
                navigate(`/ads/main`, { state: { storeBusinessNumber } });
            }
        } catch (error) {
            console.error("요청 실패:", error);
            alert("저장 오류")
        }
    }

    const returnHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }

    useStrictBackBlock(true);


    return (
        <div className="">
            {/* <div className="flex justify-between items-center">
                <button onClick={returnHome}>✕</button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 업로드</h2>
                <span className="w-6" />
            </div> */}
            <div
                ref={headerRef}
                className="fixed top-0 left-0 right-0 z-10"
            >
                <HeaderIconL className=""
                    title=""
                    icon={home}
                    onIconClick={returnHome}
                />
            </div>
            {/* <h1 className="text-3xl font-bold pb-8 pt-4">
                {channelName}에 {titleName}를 포스팅했습니다.
            </h1> */}

            <div
                className="px-[16px]"
                style={{ paddingTop: headerSpace, paddingBottom: bottomSpace }}
            >
                <div className="flex flex-col pt-[16px] gap-[8px]">
                    <h2 className="text-t2 text-text-default">포스팅을 완료했어요✨</h2>
                    <p className="text-b2 text-text-subtler">다른 스타일의 이미지도 생성해보세요.</p>
                </div>

                <div className="flex flex-row items-start rounded-xl">
                    {/* <img src={Bar} alt="Bar" className="pr-4" /> */}
                    <div className="flex-1 rounded-xl">
                        {/* <div className="flex items-center  pt-4">
                        {channelIcon && <img src={channelIcon} alt="채널 아이콘" />}
                        <p className="text-xl font-bold text-left">{formatDateTime(now)}</p>
                        <button className="pr-4">
                            <img src={Save} alt="저장" className="w-6 h-8" />
                        </button>
                    </div> */}

                        <div className="pt-[24px] pb-[16px]">
                            {image && (
                                <img
                                    src={image}
                                    alt="AI 생성 이미지"
                                    className="rounded-xl object-cover w-[80%] mx-auto"
                                />
                            )}
                        </div>

                        {instaText && (
                            <div className="gap-[8px]">
                                <h2 className="text-t4 text-center">포스팅한 게시글</h2>
                                <p className="text-c2 text-text-subtler whitespace-pre-line">
                                    {instaText}
                                </p>
                            </div>
                        )}

                    </div>
                </div>

                <div className="mt-[24px] inline-grid w-full grid-cols-2 rounded-[12px] bg-surface-light-subtle text-[11px] text-text-subtle overflow-hidden border border-border-subtle">
                    <div className="flex flex-col items-center justify-center py-[12px] border-b border-r border-border-subtle">
                        <span className="pb-[4px] text-c3 text-text-subtler">포스팅 날짜</span>
                        <span className="text-c1 text-text-subtle">{formatDateTime(now)}</span>
                    </div>
                    <div className="flex flex-col items-center justify-center py-[12px] border-b border-border-subtle">
                        <span className="pb-[4px] text-c3 text-text-subtler">홍보 채널</span>
                        <span className="text-c1 text-text-subtle">{channelName}</span>
                    </div>

                    {/* 2행 */}
                    <div className="flex flex-col items-center justify-center py-[12px] border-r border-border-subtle">
                        <span className="pb-[4px] text-c3 text-text-subtler">홍보 고객</span>
                        <span className="text-c1 text-text-subtle">{ageName}</span>
                    </div>
                    <div className="flex flex-col items-center justify-center py-[12px]">
                        <span className="pb-[4px] text-c3 text-text-subtler">맞춤 주제</span>
                        <span className="text-c1 text-text-subtle">{titleName}</span>
                    </div>
                </div>
            </div>
            {/* <button className="pb-2 w-full" onClick={() => setIsSheetOpen(true)}>
                <div className="bg-[#55555580] py-4 px-4 rounded-xl flex items-center">
                    <p className="text-white text-sm font-medium text-left">
                        {repeat === "없음" ? (
                            dateRange[0] ? formatDate(dateRange[0]) : "날짜 미설정"
                        ) : (
                            dateRange[0] && dateRange[1]
                                ? `${formatDate(dateRange[0])} ~ ${formatDate(dateRange[1])}`
                                : "날짜 미설정"
                        )}
                        &nbsp;
                        {repeat === "없음" ? (
                            uploadTime && ` / ${formatTime(uploadTime)} 업로드`
                        ) : (
                            repeat !== "없음" && (
                                <>
                                    / {repeat} 업로드
                                    {uploadTime && ` (${formatTime(uploadTime)})`}
                                </>
                            )
                        )}
                    </p>
                </div>
            </button> */}

            {/* <p className="text-sm text-gray-600 pb-6">
                이벤트 기간을 설정하시면 이벤트 기간 내에 최대 효과를 낼 수 있도록
                포스팅 빈도수를 조절하여 자동으로 홍보합니다.
            </p> */}

            {/* <div className="pb-4 text-sm">
                <p>매번 홍보콘텐츠를 제작하고 업로드하시는게 번거로우시다면 최적의 AI마케팅 자동화(<span className="font-bold">JIMA</span>)를 이용하여 자동으로 광고를 노출해보세요.</p>
            </div> */}

            {/* <button className="w-full bg-[#7864F9] text-white py-4 rounded-xl text-sm font-semibold" onClick={returnHome}>
                홈으로 돌아가기
            </button> */}
            <div ref={footerRef} className="fixed bottom-0 left-0 right-0 z-10">
                <FillButton onClick={returnHome}>홈화면으로</FillButton>
            </div>

            {/* ✅ BottomSheet 안에 콘텐츠만 렌더링 */}
            <BottomSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} height="h-[75%]">
                <ReserveOptionSheet
                    onClose={() => setIsSheetOpen(false)}
                    channel={channelName}
                    title={titleName}
                    age={ageName}
                    repeat={repeat}
                    setRepeat={setRepeat}
                    dateRange={dateRange}
                    setDateRange={setDateRange}
                    uploadTime={uploadTime}
                    setUploadTime={setUploadTime}
                    alertCheck={alertCheck}
                    setAlertCheck={setAlertCheck}
                />
            </BottomSheet>
        </div>
    );
};

export default AutoMarketingFinal;
