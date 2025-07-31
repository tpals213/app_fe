import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Main from "../../../assets/main/main.png"
import "swiper/css";
import "swiper/css/pagination"; // pagination 스타일 추가
import "./../../../styles/swiper.css";
import "./../../../styles/drag.css";
import "../../../styles/templateFont.css"
import AdsHeader from '../../../assets/components/AdsHeader';
// import InstaIcon from "../../../assets/sns/insta.png";
// import Arrow from "../../../assets/main/arrow_icon.png";
import AdsScrollMenu from './detailComponents/AdsScrollMenu';
import mainAppData from "../../../stores/mainAppData"
import imageList from '../../../stores/imageList';
import { format } from 'date-fns';
import { useLocation } from "react-router-dom";
import Insta from "../../../assets/main/insta.png"
import Blog from "../../../assets/main/blog.png"
import Band from "../../../assets/main/band.png"
import BottomSheet from '../../../pages/AutoMarketing/components/detailComponents/BottomSheet/BottomSheet';
import AdsMainBottomSheet from './BottomSheet/AdsMainBottomSheet';
import { FiChevronRight } from "react-icons/fi";
import AdsMenuBar from "./detailComponents/AdsMenuBar"

const AdsMain = ({ isOpen }) => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [isMenuOpen, setIsMenuOpen] = useState(false); // 사진 선택 메뉴 열기
    const [tokenAll, setTokenAll] = useState(0);
    const [tokenValid, setTokenValid] = useState(null);
    const location = useLocation();
    const { storeBusinessNumber } = location.state || {};
    const [instaInfo, setInstaInfo] = useState(null);
    const [showPop, setShowPop] = useState(false);
    const [showSheet, setShowSheet] = useState(false);
    const [todayTip, setTodayTip] = useState("")

    // 아무곳 클릭해도 메뉴 닫기
    const closeMenu = () => {
        if (isMenuOpen) {
            setIsMenuOpen(false);
        }
    }

    const resetModalState = () => {
        setLoading(false)
        setError(null);
        setIsMenuOpen(false);
    };

    // const imei = (
    //     (Number(instaInfo?.posts || 0) * 0.3 +
    //         Number(instaInfo?.followers || 0) * 0.6 +
    //         Number(instaInfo?.following || 0) * 0.1
    //     ) / 100
    // ).toFixed(2);

    // const items = [
    //     { label: "게시물 수", value: instaInfo?.posts || "0" },
    //     { label: "팔로워", value: instaInfo?.followers || "0" },
    //     { label: "팔로우", value: instaInfo?.following || "0" },
    //     { label: "I-MEI", value: imei },
    // ];


    useEffect(() => {
        if (isOpen) {
            resetModalState();
        }
    }, [isOpen]);

    const { getAppData, setAppData, appDataMap } = mainAppData();
    const { setImageList } = imageList();

    const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
    const appData = appDataMap[storeBusinessNumber]?.[today]; // ✅ zustand에서 직접 접근

    useEffect(() => {
        const fetchInitialData = async () => {
            const cached = getAppData(storeBusinessNumber, today);
            if (cached) return;

            try {
                setLoading(true);

                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/select/init/info`,
                    null,
                    { params: { store_business_number: storeBusinessNumber } }
                );
                const { all_image_list, ...appDataOnly } = response.data;
                setInstaInfo(response.data.insta_info); // 인스타 정보 저장

                // ✅ appData 저장 (init_data + image_list)
                setAppData(storeBusinessNumber, today, appDataOnly);

                // ✅ all_image_list는 zustand 별도 저장소로
                setImageList(storeBusinessNumber, all_image_list);
                setTodayTip(response.data.today_tip)
                const ageDigit = response.data.ai_age[0];  // 첫 글자만: "4"
                const aiReco = response.data.ai_data
                localStorage.setItem("aiAge", ageDigit);
                localStorage.setItem("aiStyle", aiReco[0])
                localStorage.setItem("aiCopy", aiReco[1])
                localStorage.setItem("aiChannel", aiReco[2])
                localStorage.setItem("aiTitle", aiReco[3])
                localStorage.setItem("aiDay", aiReco[4])
                localStorage.setItem("aiTime", aiReco[5])


            } catch (err) {
                console.error("초기 데이터 로드 중 오류 발생:", err);
            } finally {
                setLoading(false);
            }
        };

        if (isOpen && storeBusinessNumber) {
            fetchInitialData();
        }
    }, [isOpen, storeBusinessNumber, getAppData, setAppData, setImageList, today]);

    // 토큰 정보
    useEffect(() => {
        const user_id = localStorage.getItem("user_id");

        const fetchToken = async () => {
            try {
                const tokenResponse = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/token`,
                    {
                        params: { user_id }
                    }
                );
                // console.log(tokenResponse.data);

                const { onetime, subscription, valid_until } = tokenResponse.data;
                setTokenAll(onetime + subscription);
                setTokenValid(valid_until);
            } catch (err) {
                console.error("토큰 정보 조회 실패", err);
            }
        };

        fetchToken(); // ✅ 여기서 호출해줘야 실행됨
    }, []);

    if (!isOpen) return null;
    if (loading) {
        return (
            <div className="inset-0 flex flex-col items-center justify-center h-screen bg-white z-50">
                <img className='w-full h-full' src={Main} alt="" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="inset-0 flex items-center justify-center h-screen bg-white z-50">
                <p className="text-red-500 text-lg font-semibold">{error}</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-100 flex  h-full ">
            {appData && (
                <div className="bg-white shadow-lg w-full overflow-auto" onClick={closeMenu}>
                    <div className='min-h-[90vh]'>
                        {/* 헤더 영역 */}
                        <div className="flex justify-between items-center">
                            <AdsHeader 
                                imageList={appData.image_list} 
                                data={appData} 
                                showPop={showPop} 
                                etShowPop={setShowPop} 
                                token={tokenAll} 
                                tokenValid={tokenValid} 
                                todayTip = {todayTip}
                            />
                        </div>

                        <div className='pt-8 px-4'>
                            <div className="flex justify-between items-center">
                                <p className="font-bold text-xl">마케팅 리포트</p>
                                <div className="flex items-center text-sm text-gray-600 cursor-pointer" onClick={() => setShowSheet(true)}>
                                    <span>상세보기</span>
                                    <FiChevronRight className="w-6 h-6" />
                                </div>
                            </div>
                            <div className='flex flex-row gap-x-4 pt-4 justify-center items-center'>
                                <img src={Insta} alt='인스타'/>
                                <img src={Blog} alt="블로그"/>
                                <img src={Band} alt='밴드'/>
                            </div>
                        </div>





                        {/* {instaInfo && (
                    <div className="flex flex-row items-center py-4 justify-center w-full">
                        <img src={InstaIcon} alt="인스타그램 아이콘" className="pr-2" />

                        {items.map((item, index) => {
                            const isIMEI = item.label === "I-MEI";
                            const imeiValue = parseFloat(item.value);
                            const valueClass = isIMEI
                                ? imeiValue >= 50
                                    ? "text-red-500"
                                    : "text-blue-500"
                                : "text-black";

                            return (
                                <div
                                    key={index}
                                    className={`w-20 flex flex-col items-center ${index !== 0 ? "border-l border-gray-200" : ""
                                        }`}
                                >
                                    <p className="text-gray-500 text-sm">{item.label}</p>
                                    <div
                                        className={`font-extrabold text-xl flex items-center justify-center ${valueClass}`}
                                    >
                                        {item.value}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    )} */}

                        <div className='p-4 pt-16'>
                            <AdsScrollMenu data={appData} />
                        </div>
                    </div>
                    <div className='p-4'>
                        <AdsMenuBar fixedKey  = "home" data={appData}/>
                    </div>
                    <div>
                        <AdsMainBottomSheet isOpen={showSheet} onClose={() => setShowSheet(false)} instaInfo = {instaInfo}>

                        </AdsMainBottomSheet>
                    </div>
                    <BottomSheet isOpen={showPop} onClose={() => setShowPop(false)} height="h-[45vh]">
                        <h2 className="text-lg font-bold pb-4">AI가 제시하는 오늘의 마케팅 추천</h2>
                        <p className="text-base text-gray-700 pb-4">
                            홍보 채널로는 '네이버 밴드'를 추천드립니다.
                            주 고객층인 60대 이상 남녀에게는 기존 소셜미디어보다 '네이버 밴드'와 같은 단체 커뮤니케이션 도구가 더 익숙할 가능성이 높습니다.
                            디자인 스타일은 '실사 사진'을 선택하는 것이 좋습니다.
                            실사 사진은 제품과 매장의 신뢰성을 높이고, 고객들이 매장 방문 전 실제 모습을 확인할 수 있도록 해줍니다.
                            홍보 전략으로는 매장의 건강하고 자연친화적인 콘셉트를 강조하고, 사진과 함께 녹즙의 효능 및 매장 위치와 연락처를 명확히 기재하여 방문을 유도합니다.
                            특별 프로모션 정보나 시음을 제공하여 방문의 동기를 부여하는 것도 효과적입니다..
                        </p>

                    </BottomSheet>

                </div>
            )}
        </div>
    );
};

export default AdsMain;
