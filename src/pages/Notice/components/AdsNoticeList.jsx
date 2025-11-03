import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import axios from "axios";

const formatDate = (dateString) => {
    const d = new Date(dateString);
    if (isNaN(d)) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
};


const AdsNoticeList = ({ notices, storeBusinessNumber, type, fromTab: propFromTab, userId }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const resolvedFromTab = location.state?.fromTab ?? propFromTab ?? "home";

    const [readSet, setReadSet] = useState(new Set());     // 방금 읽은 항목들
    const [unreadSet, setUnreadSet] = useState(new Set()); // 서버 기준 "미읽음" notice_no 집합

    // 최초 미읽음 정보 로드
    useEffect(() => {
        (async () => {
            try {
                const uid = userId || localStorage.getItem("user_id");
                if (!uid) return;
                const res = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice/check/read`,
                    { params: { user_id: uid } }
                );
                const ids = (res.data?.unread_notices ?? res.data ?? [])
                    .map((n) => Number(n.notice_no ?? n));
                setUnreadSet(new Set(ids));
            } catch (e) {
                console.error("미읽음 조회 실패:", e);
            }
        })();
    }, [userId]);

    // 제목 클릭 → 즉시 읽음 표시 + 서버 기록 + 상세 이동
    const handleNoticeClick = (notice) => {
        const id = Number(notice.notice_no);

        // 1) UI 즉시 반영
        setReadSet((prev) => new Set(prev).add(id));
        setUnreadSet((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        });

        // 2) 서버에 읽음 기록
        const uid = userId || localStorage.getItem("user_id");
        if (uid) {
            axios
                .post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/read`, {
                    user_id: uid,
                    notice_no: id
                })
                .catch((e) => {
                    console.error("읽음 처리 실패:", e);
                });
        }
        // 3) 상세 페이지로 이동
        navigate(`/ads/notice/${notice.notice_no}`, {
            state: { notice, storeBusinessNumber, type, fromTab: resolvedFromTab  }, // 공지사항 정보를 state로 전달
        });
    };



    return (
        <div className="overflow-hidden">
            {notices.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                    공지사항이 없습니다.
                </div>
            ) : (
                <ul className="">
                    {notices.map((notice, index) => {
                        const id = Number(notice.notice_no);
                        const isRead = readSet.has(id) || !unreadSet.has(id); // 서버 기준 + 로컬 클릭 반영
                        const isUnread = !isRead;
                        // const isUnread = unreadNoticeNos.includes(notice.notice_no);

                        return (
                            <li
                                key={notice.notice_no}
                                onClick={() => handleNoticeClick(notice)}
                                className="group flex items-start justify-between py-4 cursor-pointer hover:bg-gray-50"
                            >
                                <div className="flex items-start gap-3">
                                    <div>
                                        <p
                                            className={`relative text-sm font-semibold min-w-0 ${isUnread ? "text-gray-900 pl-3" : "text-gray-500"
                                                }`}
                                        >
                                            {isUnread && (
                                                <span
                                                    className="pointer-events-none absolute left-0 w-2 h-2 bg-red-500 rounded-full"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {/* 핵심: 줄바꿈 허용 + 2줄까지만 보이고 … */}
                                            <span className="block whitespace-normal break-keep line-clamp-2 leading-snug">
                                                {notice.notice_title}
                                            </span>
                                        </p>

                                        <p className="text-xs text-gray-500 mt-1">
                                            {formatDate(notice.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default AdsNoticeList;
