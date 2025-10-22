import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";  // useNavigate 훅 추가
import { PiBell } from "react-icons/pi";

const AdsAlarm = ({data, currentTab}) => {
    const [open, setOpen] = useState(false);
    const [notices, setNotices] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [unreadNoticeNos, setUnreadNoticeNos] = useState([]);
    const navigate = useNavigate();  // navigate 훅 사용
    const storeBusinessNumber = data.store_business_number;
    const fromTab = currentTab === "mypage" ? "mypage" : "home";

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userId = localStorage.getItem("user_id");
                const [noticeRes, readRes] = await Promise.all([
                    axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice`),
                    axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice/check/read`, {
                        params: { user_id: userId }
                    })
                ]);

                const list = noticeRes.data || [];
                setNotices(list);
                const visibleIds = new Set(
                    list.filter(n => n.notice_post === 'Y')
                        .map(n => Number(n.notice_no))
                );
                const unreadIds = (readRes.data?.unread_notices ?? [])
                    .map(n => Number(n.notice_no ?? n))
                    .filter(id => visibleIds.has(id)); // 교집합만
                setUnreadNoticeNos(unreadIds);
                setUnreadCount(unreadIds.length);
                // setNotices(noticeRes.data);
                // setUnreadCount(readRes.data.count);
                // setUnreadNoticeNos(readRes.data.unread_notices.map(n => n.notice_no));  // 여기가 핵심!
            } catch (error) {
                console.error("데이터 불러오기 실패:", error);
            }
        };

        fetchData();
    }, []);
    // 알림 제목 클릭 시 상세페이지로 이동, notice 데이터를 state로 전달
    const handleNoticeClick = async (notice) => {
        const userId = localStorage.getItem("user_id");

        // 숨김(N)이라면 배지/목록엔 영향 주지 않도록 즉시 무시
        if (notice.notice_post !== 'Y') {
            navigate(`/ads/notice/${notice.notice_no}`, {
                // state: { notice, storeBusinessNumber: data.data.store_business_number },
                state: {notice, storeBusinessNumber },
            });
            return;
        }
        // UI 즉시 반영(배지/리스트 동시 반영)
        setUnreadNoticeNos(prev => {
          const next = prev.filter(id => id !== Number(notice.notice_no));
          setUnreadCount(next.length);
          return next;
        });

        try {
            // 읽음 기록 저장 요청
            await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/read`, {
                user_id: userId,
                notice_no: notice.notice_no,
            });
        } catch (error) {
            console.error("읽음 처리 실패:", error);
        }
        // 공지 상세로 이동
        navigate(`/ads/notice/${notice.notice_no}`, {
            state: {
                notice: notice,
                // storeBusinessNumber: data.data.store_business_number,  // ✅ 추가로 전달할 데이터
                storeBusinessNumber: storeBusinessNumber,
            },
        });
    };


    return (
        <div className="relative pt-1">
            {/* 알람 버튼 */}
            {/* <button onClick={() => navigate("/ads/notice", { state: { storeBusinessNumber: data.data.store_business_number } })}> */}
            <button onClick={() => navigate("/ads/notice", { state: { storeBusinessNumber, fromTab } })}>
                <PiBell className="text-2xl" alt="알림 아이콘" />
                {/* <img
                    src={require("../image/icon/alarm.png")}
                    alt="알림 아이콘"
                /> */}
                {/* 🔴 빨간불 */}
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-0.5 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                )}
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-0.5 w-2 h-2 bg-red-500 rounded-full" />
                )}
            </button>

            {/* 드롭다운 알림창 */}
            {open && (
                <div
                    className="relative z-[1000]"
                    onClick={(e) => e.stopPropagation()}   // ← 내부 클릭은 닫기 방지
                >
                    <div className="absolute -right-2 top-3 w-64 max-h-40 bg-white border border-gray-200 rounded-md shadow-lg z-[50] overflow-y-auto">

                        {/* 공지사항 */}
                        {notices.length > 0 ? (
                            notices.map((notice, index) => {
                                const isUnread = unreadNoticeNos.includes(notice.notice_no);
                                return (
                                    <div
                                        key={notice.notice_no}
                                        className="p-4 border-b border-gray-100 cursor-pointer"
                                        onClick={() => handleNoticeClick(notice)}
                                    >
                                        {/* 제목 */}
                                        <p
                                            className={`pl-1 relative text-sm font-semibold min-w-0 ${isUnread ? "text-gray-900" : "text-gray-500"
                                                }`}
                                        >
                                            {isUnread && (
                                                <span
                                                    className="pointer-events-none absolute -left-1.5 w-2 h-2 bg-red-500 rounded-full"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span className="block truncate">{notice.notice_title}</span>
                                        </p>

                                        {/* 내용 */}
                                        <p className={`pl-1 text-sm line-clamp-1 ${isUnread ? "text-gray-600" : "text-gray-400"}`}>
                                            {notice.notice_content}
                                        </p>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="p-4 text-center text-gray-500">
                                공지사항이 없습니다.
                            </div>
                        )}
                    </div>

                    {/* 말풍선 꼬리표 */}
                    <div className="absolute top-1 right-1 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-200 z-[60] " />
                </div>
            )}

            {/* 알림창 열렸을 때 백드롭 렌더 : 클릭 인식용 */}
            {open && (
                <div
                    className="fixed inset-0 z-[999] bg-transparent"
                    onClick={() => setOpen(false)}
                />
            )}

        </div>
    );
};

export default AdsAlarm;
