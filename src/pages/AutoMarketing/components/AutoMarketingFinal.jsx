import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Bar from "../../../assets/image/auto/timelinebar.png";
import Kakao from "../../../assets/image/sns/kakao.png";
import Feed from "../../../assets/image/sns/feed.png";
import blog from "../../../assets/image/sns/blog.png";
import Story from "../../../assets/image/sns/story.png";
import Band from "../../../assets/image/sns/band.png";
// import Save from "../../../assets/image/auto/save.png";
import BottomSheet from "./detailComponents/BottomSheet/BottomSheet";
import ReserveOptionSheet from "./detailComponents/BottomSheet/ReserveOptionSheet";
import useStrictBackBlock from "../../../bridges/useStrictBackBlock"
import axios from "axios";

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

    const channelIconMap = {
        "1": Kakao,
        "2": Story,
        "3": Feed,
        "4": blog,
        "6": Band
    };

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
    const channelIcon = channelIconMap[selections?.channel];
    // const isInstagram = selections?.channel === "3";
    const ageName = ageMap[selections?.age] || "20대"

    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const [repeat, setRepeat] = useState("");
    const [dateRange, setDateRange] = useState([null, null]);
    const [uploadTime, setUploadTime] = useState(null);
    const [alertCheck, setAlertCheck] = useState(true);

    const formatDate = (date) => {
        if (!date) return "";
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, "0");
        const dd = String(date.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    };

    const formatTime = (time) => {
        if (!time) return "";
        if (typeof time === "string") return time; // input type="time" 일 경우
        return time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    // 날짜, 시간 표시
    const formatDateTime = (date) => {
        if (!date) return "";
        return `${formatDate(date)} ${formatTime(date)}`;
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
        <div className="p-6 pt-4">
            <div className="flex justify-between items-center">
                <button onClick={returnHome}>✕</button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 업로드</h2>
                <span className="w-6" />
            </div>
            <h1 className="text-3xl font-bold pb-8 pt-4">
                {channelName}에 {titleName}를 포스팅했습니다.
            </h1>

            <div className="flex flex-row items-start rounded-xl pb-6">
                <img src={Bar} alt="Bar" className="pr-4" />
                <div className="flex-1 bg-gray-100 rounded-xl">
                    <div className="flex items-center  pt-4">
                        {channelIcon && <img src={channelIcon} alt="채널 아이콘" />}
                        <p className="text-xl font-bold text-left">{formatDateTime(now)}</p>
                        {/* <button className="pr-4">
                            <img src={Save} alt="저장" className="w-6 h-8" />
                        </button> */}
                    </div>

                    {instaText && (
                        <div className="p-4">
                            <p className="text-base text-gray-600 whitespace-pre-line">
                                {instaText}
                            </p>
                        </div>
                    )}

                    <div className="px-2 py-4">
                        {image && (
                            <img
                                src={image}
                                alt="AI 생성 이미지"
                                className="rounded-xl object-cover"
                            />
                        )}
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
            
            <div className="pb-4 text-sm">
                <p>매번 홍보콘텐츠를 제작하고 업로드하시는게 번거로우시다면 최적의 AI마케팅 자동화(<span className="font-bold">JIMA</span>)를 이용하여 자동으로 광고를 노출해보세요.</p>
            </div>

            <button className="w-full bg-[#7864F9] text-white py-4 rounded-xl text-sm font-semibold" onClick={returnHome}>
                홈으로 돌아가기
            </button>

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
