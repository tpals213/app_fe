import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Bar from "../../assets/image/auto/timelinebar.png";
import Kakao from "../../assets/image/sns/kakao.png";
import Feed from "../../assets/image/sns/feed.png";
import Story from "../../assets/image/sns/story.png";
import blog from "../../assets/image/sns/blog.png";
import band from "../../assets/image/sns/band.png";
import axios from "axios";
import useStrictBackBlock from "../../bridges/useStrictBackBlock";

const ManualMarketingFinal = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { image, selections, instaText, storeBusinessNumber, type } = location.state || {};

    const channelNameMap = {
        "1": "카카오톡",
        "2": "인스타그램 스토리",
        "3": "인스타그램 피드",
        "4": "네이버 블로그",
        "6": "네이버 밴드"
    };

    const channelIconMap = {
        "1": Kakao,
        "2": Story,
        "3": Feed,
        "4": blog,
        "6": band,
    };

    const titleNameMap = {
        "1": "매장 홍보",
        "2": "상품 소개",
        "3": "이벤트",
    };

    const channelName = channelNameMap[selections?.channel] || "채널";
    const titleName = titleNameMap[selections?.title] || "주제";
    const channelIcon = channelIconMap[selections?.channel];
    // const isInstagram = selections?.channel === "3";

    //메뉴얼용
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

    const onSave = async () => {
        const userId = localStorage.getItem("user_id")
        const data = {
                title: selections.title,
                age: selections.age,
                style: selections.style+"",
                channel: selections.channel,
                repeat: "없음",
                date_range: manualDateRange,
                upload_time: ManualTime,
                alert_check: false,
                user_id: userId,
                image: image,
                type: type,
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
                    <div className="flex  items-center pt-3">
                        {channelIcon && <img src={channelIcon} alt="채널 아이콘" />}
                        <p className="text-xl font-bold">{ManualDateTime}</p>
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

            {/* <div className="pb-4">
                <div className="items-center justify-center flex border border-[#7864F9] rounded-lg text-m py-3 text-[#7864F9]">
                    <button className="">{channelName} 확인하기</button>
                </div>
            </div> */}

            <button className="w-full bg-[#7864F9] text-white py-4 rounded-xl text-sm font-semibold" onClick={returnHome}>
                홈으로 돌아가기
            </button>
        </div>
    );
};

export default ManualMarketingFinal;
