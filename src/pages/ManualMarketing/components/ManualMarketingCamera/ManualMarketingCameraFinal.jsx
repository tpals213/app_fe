import React, {  } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Bar from "../../../../assets/image/auto/timelinebar.png";
import Kakao from "../../../../assets/image/sns/kakao.png";
import Feed from "../../../../assets/image/sns/feed.png";
import Story from "../../../../assets/image/sns/story.png";
import Band from "../../../../assets/image/sns/band.png";
import useStrictBackBlock from "../../../../bridges/useStrictBackBlock"


const ManualMarketingCameraFinal = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { 
        storeBusinessNumber,
        imageData,
        channel,
        // title,
        // age,
        // style,
        // data,
        instaText
    } = location.state || {};

    const channelMap = {
        "1": "카카오톡",
        "2": "인스타그램 스토리",
        "3": "인스타그램", 
        "6": "네이버 밴드",
    }

    const channelIconMap = {
        "1": Kakao,
        "2": Story,
        "3": Feed,
        "6": Band,
    };


    const channelIcon = channelIconMap[channel];
    const defaultChannel = channelMap[channel]
    const isInstagram = channel === "인스타그램";

    const getFormattedDate = () => {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const date = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${date} ${hours}:${minutes}`;
    };
    const redirectHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }

    useStrictBackBlock(true);

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold pb-10 pt-6">
                {defaultChannel}에  포스팅했습니다.
            </h1>

            <div className="flex flex-row items-start rounded-xl pb-6">
                <img src={Bar} alt="Bar" className="pr-4" />
                <div className="flex-1 bg-gray-100 rounded-xl pb-4">
                    <div className="flex  items-center ">
                        {channelIcon && <img src={channelIcon} alt="채널 아이콘" />}
                        <p className="text-xl font-bold">{getFormattedDate()}</p>
                    </div>

                    {isInstagram && instaText && (
                        <div className="p-4">
                            <p className="text-base text-gray-600 whitespace-pre-line">
                                {instaText}
                            </p>
                        </div>
                    )}

                    <div className="px-8 py-2 pb-5">
                        {imageData && (
                            <img
                                src={imageData}
                                alt="AI 생성 이미지"
                                className="rounded-2xl object-cover"
                            />
                        )}
                    </div>
                    <div className="px-4">
                        <div className="items-center justify-center flex border border-[#7864F9] rounded-lg text-lg py-3 text-[#7864F9]">
                            <button className="">{defaultChannel} 확인하기</button>
                        </div>
                    </div>
                </div>
            </div>

            <button className="w-full bg-[#7864F9] text-white py-4 rounded-xl text-sm font-semibold" onClick={redirectHome}>
                홈으로 돌아가기
            </button>
        </div>
    );
};

export default ManualMarketingCameraFinal;
