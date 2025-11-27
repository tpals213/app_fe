import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";  // 페이지 이동을 위해 useNavigate 사용
import AdsNoticeList from "./components/AdsNoticeList";
import { FiArrowLeft } from 'react-icons/fi';
import { X } from "lucide-react";


const AdsNotice = () => {
    const [notices, setNotices] = useState([]);
    const navigate = useNavigate(); // useNavigate 훅 사용

    const location = useLocation();
    const type = location.state?.type ?? "";
    const storeBusinessNumber = location.state.storeBusinessNumber ?? "";
    const fromTab = location.state?.fromTab;
    const noticeFilter = location.state?.noticeFilter;


    // useEffect(() => {
    const fetchNotices = useCallback(async () => {
        try {
            const response = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice`);
            
            const list = response.data || [];

            const filtered = list.filter((n) => {
                const rawType = (n.notice_type || "").toString().trim();
                const type = rawType === "이벤트" ? "이벤트" : "일반";

                if (noticeFilter === "event") {
                    return type === "이벤트";
                }
                if (noticeFilter === "normal") {
                    return type === "일반";
                }
                return true; // (필터 안 들어온 경우: 전체)
            });
            setNotices(filtered); // filtered 사용
            // setNotices(response.data || []);
        } catch (error) {
            console.error("공지사항 불러오기 실패:", error);
        }
    },[]);
        
    useEffect(() => {
        fetchNotices();
    }, [fetchNotices]);

    useEffect(() => {
        if (location.state?.noticeUpdated) {
            fetchNotices();  // ✅ 수정 시 재요청
        }
    }, [location.state?.noticeUpdated, fetchNotices]);



    // 🔄 뒤로 가기(홈)
    // const handleHome = () => {
    //     navigate("/ads/main", { state: { tab: "mypage" } });
    // }
    const handleClose = () => {
        if (fromTab === "mypage") {
            navigate("/ads/main", { state: { storeBusinessNumber : storeBusinessNumber, tab: "mypage" } });
        } else {
            navigate("/ads/main", { state: { storeBusinessNumber : storeBusinessNumber }}); // home에서 온 경우는 그냥 뒤로가기
        }
    };

    const handleBack = () => {
        navigate("/ads/admin", { state: { type: type } });
    }

    return (
        <div className="mx-auto px-5 py-6">
            <div className="flex items-center min-w-0 pb-4">
                {/* 뒤로 가기 아이콘 버튼 */}
                {type === "admin" ? (
                    <button
                        onClick={handleBack}
                        className="flex items-center text-gray-600 hover:text-black"
                    >
                        <FiArrowLeft className="mr-2 text-xl" />
                        {/* <span>뒤로 가기</span> */}
                    </button>
                ) : (
                    <button
                        onClick={handleClose}
                        className="flex items-center text-gray-600 hover:text-black"
                    >
                            <X className="w-6 h-6 text-gray-600" />
                            {/* <span className="pl-4">홈으로</span> */}
                    </button>
                )}


                <h2 className="text-xl pl-2 font-semibold">공지사항</h2>

            </div>

            {/* AdsNoticeList 컴포넌트 사용 */}
            <AdsNoticeList
                notices={notices}
                storeBusinessNumber={storeBusinessNumber}
                type={type}
                fromTab={fromTab}
            />
        </div>
    );
};

export default AdsNotice;