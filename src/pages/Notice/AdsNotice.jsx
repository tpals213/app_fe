import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";  // 페이지 이동을 위해 useNavigate 사용
import AdsNoticeList from "./components/AdsNoticeList";
import { FiArrowLeft } from 'react-icons/fi';


const AdsNotice = () => {
    const [notices, setNotices] = useState([]);
    const navigate = useNavigate(); // useNavigate 훅 사용

    const location = useLocation();
    const type = location.state?.type || {};  // 없을 수도 있으니 fallback 필요
    const storeBusinessNumber = location.state.storeBusinessNumber

    useEffect(() => {
        const fetchNotices = async () => {
            try {
                const response = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice`);
                setNotices(response.data);
            } catch (error) {
                console.error("공지사항 불러오기 실패:", error);
            }
        };

        fetchNotices();
    }, []);

    // 글쓰기 페이지로 이동
    const handleCreateNotice = () => {
        navigate('/ads/notice/create', { state: { storeBusinessNumber : storeBusinessNumber, type : type }}); // '/ads/notice/create' 경로로 이동
    };

    // 🔄 뒤로 가기(홈)
    const handleHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }

    const handleBack = () => {
        navigate("/ads/admin", { state: { type: type } });
    }

    return (
        <div className="mx-auto p-6">
            {/* 뒤로 가기 아이콘 버튼 */}
            {type === "admin" ? (
                <button
                    onClick={handleBack}
                    className="flex items-center text-gray-600 hover:text-black mb-4"
                >
                    <FiArrowLeft className="mr-2 text-xl" />
                    <span>뒤로 가기</span>
                </button>
            ) : (
                <button
                    onClick={handleHome}
                    className="flex items-center text-gray-600 hover:text-black mb-4"
                >
                    <FiArrowLeft className="mr-2 text-xl" />
                    <span>홈으로</span>
                </button>
            )}

            <h2 className="text-2xl font-bold pb-6">공지사항</h2>

            {/* 글쓰기 버튼 */}
            {type === "admin" && (
                <div className="pb-4">
                    <button
                        onClick={handleCreateNotice}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        글쓰기
                    </button>
                </div>
            )}

            {/* AdsNoticeList 컴포넌트 사용 */}
            <AdsNoticeList
                notices={notices}
                storeBusinessNumber={storeBusinessNumber}
            />
        </div>
    );
};

export default AdsNotice;