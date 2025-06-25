import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../../Ads/components/detailComponents/AdsSwiper"
import RetryColor from "../../../../assets/main/retry_color.png"

import { toCanvas } from "html-to-image";



const ManualMarketingCameraResult = () => {
    const { state } = useLocation();
    const navigate = useNavigate();

    const channelToIdMap = {
        "카카오톡": 1,
        "인스타 스토리": 2,
        "인스타그램": 3,
    };

    const titleToIdMap = {
        "매장소개": 1,
        "상품홍보": 2,
        "이벤트": 3,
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
        detail_category_name
    } = state || {};

    // 매칭된 숫자 값 추출
    const defaultChannel = channelToIdMap[channel] || "";
    const defaultTitle = titleToIdMap[title] || "";

    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;

    const [weekday, setWeekday] = useState('');

    useEffect(() => {
        const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);


    // 생성된 이미지 처리
    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스
    const [uploadImages, setUploadImages] = useState([]); // 선택된 이미지들


    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        if (defaultChannel === 3) {
            // 다수 선택 가능
            if (checkImages.includes(index)) {
                // 이미 선택된 이미지를 다시 클릭 → 선택 해제
                const updatedCheckImages = checkImages.filter((i) => i !== index);
                const updatedUploadImages = uploadImages.filter(
                    (_, i) => checkImages[i] !== index
                );
                setCheckImages(updatedCheckImages);
                setUploadImages(updatedUploadImages);
            } else {
                // 새로운 이미지를 추가로 선택
                setCheckImages([...checkImages, index]);
                setUploadImages([...uploadImages, [imageSrc][index]]);
            }
        } else {
            // 단일 선택만 가능
            if (checkImages.includes(index)) {
                // 이미 선택된 이미지를 클릭하면 선택 해제
                setCheckImages([]);
                setUploadImages([]);
            } else {
                // 새로운 이미지를 선택
                setCheckImages([index]);
                setUploadImages([[imageSrc][index]]);
            }
        }
    };

    const returnHome = () => {
        // navigate(`/ads/temp2/${storeBusinessNumber}`);
    }

    return (
        <div className="p-4 bg-white text-black min-h-screen">
            <div className="flex justify-between items-center pb-4">
                <button onClick={returnHome}>✕</button>
            </div>
            <div>
                <p className="text-2xl font-extrabold">홍보이미지가 완성됐어요!</p>
                <p>원하시는 이미지1개를 선택해주세요.</p>

            </div>
            <div className="pl-2 pt-4 text-gray-500">
                <p>· 업로드 채널 : {channel}</p>
                <p>· 홍보내용 : {title}, {core_f}고객</p>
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
            />
            <div className="w-full px-6 flex gap-4 pt-24">
                {/* 왼쪽 버튼 + 문구 영역 */}
                <div className="relative w-full pt-6"> {/* 문구 높이만큼 패딩 */}
                    {/* 안내 문구 */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-2 rounded-md z-10 w-60  text-left">
                        “다시 생성하기”를 하실 경우 현재 생성된 이미지는
                        삭제되며 복구하실 수 없습니다. 
                        AI 이미지를 새롭게 생성할 경우 토큰이 차감될 수 있습니다.
                        {/* 아래 화살표 꼬리 */}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-black rotate-45" />
                    </div>

                    {/* 버튼 */}
                    <button
                        className="bg-white text-[#7864F9] border border-[#7864F9] rounded-xl py-3 whitespace-nowrap w-full flex justify-center items-center"
                    >
                        <span className="text-base">다시 생성하기</span>
                        <img src={RetryColor} className="pl-2" />
                    </button>
                </div>

                {/* 오른쪽 버튼도 동일하게 위에 패딩 줘서 높이 맞춤 */}
                <div className="w-full pt-6">
                    <button
                        className="bg-[#7864F9] rounded-xl w-full py-3 whitespace-nowrap text-white"
                    >
                        <span className="text-base">다음</span>
                    </button>
                </div>
            </div>


        </div>
    );
};

export default ManualMarketingCameraResult;