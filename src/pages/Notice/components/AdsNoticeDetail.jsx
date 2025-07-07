import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

const AdsNoticeDetail = () => {
    const location = useLocation();
    const { notice, storeBusinessNumber } = location.state || {};
    const navigate = useNavigate();

    if (!notice) {
        return <div>공지사항을 찾을 수 없습니다.</div>;
    }
    console.log(storeBusinessNumber)
    // 🔄 뒤로 가기 → /ads/temp2/{storeBusinessNumber}
    const handleBack = () => {
        navigate(`/ads/temp2/${storeBusinessNumber}`);
    };

    // 📄 목록 → /ads/notice
    const handleBackToList = () => {
        navigate('/ads/notice');
    };

    return (
        <div className="p-6">
            {/* 뒤로 가기 아이콘 버튼 */}
            <button
                onClick={handleBack}
                className="flex items-center text-gray-600 hover:text-black mb-4"
            >
                <FiArrowLeft className="mr-2 text-xl" />
                <span>이전으로</span>
            </button>

            <h2 className="text-2xl font-bold pb-4">{notice.notice_title}</h2>
            <p className="text-gray-600 pb-4">{notice.notice_content}</p>
            <p className="text-gray-400 text-sm pb-8">{notice.created_at}</p>

            {/* 목록으로 돌아가기 */}
            <div>
                <button
                    onClick={handleBackToList}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                    목록
                </button>
            </div>
        </div>
    );
};

export default AdsNoticeDetail;
