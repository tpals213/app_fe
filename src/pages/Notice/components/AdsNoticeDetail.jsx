import React, { useEffect, useRef } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
// import { FiArrowLeft } from 'react-icons/fi';
//  import { X } from "lucide-react";
import left from "../../../assets/icons/Arrow/left.svg"
import { HeaderIconL } from '../../../assets/components/HeaderGroup';
import { useFixedLayout } from '../../../hooks/useFixedLayout';


const toKST = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;

  const KST_OFFSET = 9 * 60 * 60 * 1000; // 9시간(ms)
  return new Date(d.getTime() + KST_OFFSET);
};

const formatRelativeTime = (dateStr) => {
  const d = toKST(dateStr);       // UTC + 9시간
  if (!d) return "";

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();

  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  // 1분 미만
  if (diffMs < MINUTE) return "지금";

  // 1 ~ 59분
  if (diffMs < HOUR) {
    const mins = Math.floor(diffMs / MINUTE) || 1;
    return `${mins}분 전`;
  }

  // 1 ~ 23시간
  if (diffMs < 24 * HOUR) {
    const hours = Math.floor(diffMs / HOUR);
    return `${hours}시간 전`;
  }

  // 1 ~ 30일
  if (diffMs < 31 * DAY) {
    const days = Math.floor(diffMs / DAY);
    return `${days}일 전`;
  }

  // 30일 초과 → YYYY.MM.DD
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
};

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
    const { notice, storeBusinessNumber, fromTab, source = "notice" } = location.state || {};
    const navigate = useNavigate();

    const resolvedFromTab = fromTab
    const { headerRef, headerSpace } = useFixedLayout();

    // 개발모드 StrictMode 중복 실행 방지 (1회 가드)
    const sentRef = useRef(false);

    useEffect(() => {
        if (sentRef.current) return;                 // 이미 보냈으면 중단
        if (!notice?.notice_no) return;              // 공지번호 없으면 중단

        sentRef.current = true;                      // 이후 중복 방지
        axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/view/${notice.notice_no}`)
            .catch(() => { });                        // 실패 무시(UX 영향 없음)
    }, [notice?.notice_no]);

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
        const listPath = source === "alarm" ? "/ads/alarm" : "/ads/notice";
        navigate(listPath, {
            state: { storeBusinessNumber, fromTab: resolvedFromTab },
        });
        // navigate("/ads/notice", { state: { storeBusinessNumber, fromTab: resolvedFromTab } });
    };

    const filePath = notice.notice_file
        ? `${process.env.REACT_APP_FASTAPI_ADS_URL}${notice.notice_file}`
        : "";

    return (
        <div className="px-[16px]">
            {/* 뒤로 가기 아이콘 버튼 */}
            {/* <button
                onClick={handleBack}
                className="flex items-center text-gray-600 hover:text-black mb-4"
            ><X className="w-6 h-6 text-gray-600" /> */}
            {/* <span className='pl-4'>홈으로</span> */}
            {/* </button> */}
            <div className="flex items-center gap-2">
                {/* <FiArrowLeft
                    onClick={handleBackToList}
                    className="flex-none shrink-0 text-[24px] leading-none"
                /> */}
                <div
                    ref={headerRef}
                    className="fixed top-0 left-0 right-0 z-10"
                >
                    <HeaderIconL className=""
                        title="알림"
                        icon={left}
                        onIconClick={handleBackToList}
                    />
                </div>
            </div>

            <h2 className="mt-[24px] flex-1 text-t3 text-text-default break-keep leading-snug line-clamp-2" style={{ paddingTop: headerSpace }}>
                {notice.notice_title}
            </h2>

            <p className="text-b2 text-text-subtler pt-[8px] pb-[16px]">{formatRelativeTime(notice.created_at)}</p>

            <hr />
            {/* 첨부 이미지 (있을 때만) */}
            {filePath && (
                <div className="pt-[24px]">
                    <img
                        src={filePath}
                        alt="공지 첨부 이미지"
                        className="w-[240px] h-[240px]"
                    />
                </div>
            )}
            <p className="text-b2 text-text-subtle pt-[24px] whitespace-pre-line gap-[24px]">{notice.notice_content}</p>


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
