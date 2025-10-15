import React, { useEffect, useRef } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
//  import { X } from "lucide-react";

const formatDate = (dateString) => {
    const d = new Date(dateString);
    if (isNaN(d)) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
};

const AdsNoticeDetail = () => {
    const location = useLocation();
    const { notice, storeBusinessNumber, type } = location.state || {};
    const navigate = useNavigate();

    // 개발모드 StrictMode 중복 실행 방지 (1회 가드)
    const sentRef = useRef(false);

    useEffect(() => {
        if (sentRef.current) return;                 // 이미 보냈으면 중단
        if (!notice?.notice_no) return;              // 공지번호 없으면 중단
        if (type === "admin") return;                // CMS에서 열면 증가 금지

        sentRef.current = true;                      // 이후 중복 방지
        axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/view/${notice.notice_no}`)
            .catch(() => { });                        // 실패 무시(UX 영향 없음)
    }, [notice?.notice_no, type]);

    if (!notice) {
        return <div>공지사항을 찾을 수 없습니다.</div>;
    }
    // 🔄 뒤로 가기(홈)
    // const handleBack = () => {
    //     if (type === "admin") {
    //         navigate("/ads/main", { state: { storeBusinessNumber, type: "admin" } });
    //     } else {
    //         navigate("/ads/main", { state: { storeBusinessNumber } });
    //     }
    // }

    // 📄 목록 → /ads/notice
    const handleBackToList = () => {
        if (type === "admin") {
            navigate("/ads/notice", { state: { storeBusinessNumber, type: "admin" } });
        } else {
            navigate("/ads/notice", { state: { storeBusinessNumber } });
        }
    };

    const filePath = notice.notice_file
        ? `${process.env.REACT_APP_FASTAPI_ADS_URL}${notice.notice_file}`
        : "";

    return (
        <div className="py-6 px-5">
            {/* 뒤로 가기 아이콘 버튼 */}
            {/* <button
                onClick={handleBack}
                className="flex items-center text-gray-600 hover:text-black mb-4"
            ><X className="w-6 h-6 text-gray-600" /> */}
            {/* <span className='pl-4'>홈으로</span> */}
            {/* </button> */}
            <div className="flex items-center gap-2">
                <FiArrowLeft
                    onClick={handleBackToList}
                    className="flex-none shrink-0 text-[24px] leading-none"
                />
                <h2 className="flex-1 text-xl font-bold break-keep leading-snug line-clamp-2">
                    {notice.notice_title}
                </h2>
            </div>

            <p className="text-gray-400 text-sm pb-8">{formatDate(notice.created_at)}</p>
            {/* 첨부 이미지 (있을 때만) */}
            {filePath && (
                <div className="pb-6">
                    <img
                        src={filePath}
                        alt="공지 첨부 이미지"
                        className="max-h-80 rounded border"
                    />
                </div>
            )}
            <p className="text-black pb-4 whitespace-pre-line">{notice.notice_content}</p>


            {/* 목록으로 돌아가기 */}
            {/* <div>
                <button
                    onClick={handleBackToList}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                    목록
                </button>
            </div> */}
        </div>
    );
};

export default AdsNoticeDetail;
