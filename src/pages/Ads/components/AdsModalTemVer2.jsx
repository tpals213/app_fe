import React, { useState, useEffect } from 'react';
import axios from 'axios';

import "swiper/css";
import "swiper/css/pagination"; // pagination 스타일 추가
import "./../../../styles/swiper.css";
import "./../../../styles/drag.css";
import "../../../styles/templateFont.css"
import AdsHeader from '../../../assets/components/AdsHeader';
import UpArrow from "../../../assets/main/up_arrow_icon.png";
import Arrow from "../../../assets/main/arrow_icon.png";
import AdsScrollMenu from './detailComponents/AdsScrollMenu';

const AdsModalTemVer2 = ({ isOpen, storeBusinessNumber }) => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [data, setData] = useState(null); // 모달창 열릴 때 가져오는 기본 정보
    const [appData, setAppData] = useState(null)

    const [isMenuOpen, setIsMenuOpen] = useState(false); // 사진 선택 메뉴 열기


    // 아무곳 클릭해도 메뉴 닫기
    const closeMenu = () => {
        if (isMenuOpen) {
            setIsMenuOpen(false);
        }
    }

    const resetModalState = () => {
        setLoading(false)
        setError(null);

        setData(null);
        setIsMenuOpen(false);
    };


    useEffect(() => {
        if (isOpen) {
            resetModalState();
        }
    }, [isOpen]);


    useEffect(() => {
        const fetchInitialData = async () => {
            if (isOpen) {
                try {
                    setLoading(true);
                    const response = await axios.post(
                        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/select/init/info`,
                        null,
                        { params: { store_business_number: storeBusinessNumber } }
                    );
                    setAppData(response.data)
                    const {
                        commercial_district_max_sales_day,
                        commercial_district_max_sales_time,
                        commercial_district_max_sales_m_age,
                        commercial_district_max_sales_f_age,
                    } = response.data;

                    const [maxSalesDay, maxSalesDayValue] = Array.isArray(commercial_district_max_sales_day)
                        ? commercial_district_max_sales_day
                        : [null, null];

                    const [maxSalesTime, maxSalesTimeValue] = Array.isArray(commercial_district_max_sales_time)
                        ? commercial_district_max_sales_time
                        : [null, null];

                    const [maxSalesMale, maxSalesMaleValue] = Array.isArray(commercial_district_max_sales_m_age)
                        ? commercial_district_max_sales_m_age
                        : [null, null];

                    const [maxSalesFemale, maxSalesFemaleValue] = Array.isArray(commercial_district_max_sales_f_age)
                        ? commercial_district_max_sales_f_age
                        : [null, null];

                    const updatedData = {
                        ...response.data,
                        maxSalesDay,
                        maxSalesDayValue,
                        maxSalesTime,
                        maxSalesTimeValue,
                        maxSalesMale,
                        maxSalesMaleValue,
                        maxSalesFemale,
                        maxSalesFemaleValue,
                    };
                    setData(updatedData);

                } catch (err) {
                    console.error("초기 데이터 로드 중 오류 발생:", err);
                    setError("초기 데이터 로드 중 오류가 발생했습니다.");
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchInitialData();
    }, [isOpen, storeBusinessNumber]);

    if (!isOpen) return null;
    if (loading) {
        return (
            <div className="inset-0 flex flex-col items-center justify-center h-screen bg-white z-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-500 mb-6"></div>
                <p className="text-xl font-bold text-gray-700 animate-pulse">
                    로딩 중입니다<span className="loading-dots"></span>
                </p>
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
        <div className="inset-0 flex z-50 bg-opacity-50 h-full">
            {data && (
                <div className="bg-white rounded-lg shadow-lg w-full overflow-auto" onClick={closeMenu}>
                    {/* 헤더 영역 */}
                    <div className="flex justify-between items-center">
                        <AdsHeader imageList={data.image_list} data={appData} />
                    </div>

                    <div className='px-8 py-2'>
                        <div>
                            <p className='font-extrabold text-xl'>{data.store_name} 점주님 반갑습니다!</p>
                        </div>
                        <div className='flex flex-row items-center pt-2'>
                            <img src={Arrow} alt='화살표' className='pr-2' />
                            <p className=''>
                                이용권 잔여일&nbsp;
                                <span className="text-[#634EE8]">-3일 | ~ 2025.05.31일 까지</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-center w-full max-w-screen-sm overflow-x-hidden">
                        <div className="flex flex-row items-center py-4 justify-center gap-0 border-b border-gray-200 w-full">
                            {[
                                { label: "좋아요", value: "2.3K" },
                                { label: "포스팅 수", value: "246" },
                                { label: "팔로잉", value: "736" },
                                { label: "조회수", value: "12" },
                                {
                                    label: "참여율",
                                    value: (
                                        <div className="flex items-center justify-center">
                                            <span className="pr-1">14%</span>
                                            <img src={UpArrow} alt="화살표" className="w-4 h-4" />
                                        </div>
                                    ),
                                },
                            ].map((item, index) => (
                                <div
                                    key={index}
                                    className={`w-20 flex flex-col items-center ${index !== 0 ? "border-l border-gray-200" : ""}`}
                                >
                                    <p className="text-gray-500 text-sm">{item.label}</p>
                                    <div className="font-extrabold text-xl flex items-center justify-center">
                                        {item.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className='p-4'>
                        <AdsScrollMenu data={appData} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdsModalTemVer2;
