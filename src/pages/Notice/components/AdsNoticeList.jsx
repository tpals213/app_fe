import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const formatDate = (dateString) => {
  const d = new Date(dateString);
  if (isNaN(d)) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
};


const AdsNoticeList = ({ notices, storeBusinessNumber, onDeleteComplete, type, userId }) => {
    const navigate = useNavigate();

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
            state: { notice, storeBusinessNumber ,type }, // 공지사항 정보를 state로 전달
        });
    };

    // 수정 클릭 시
    const handleEditClick = (notice) => {
        if (type !== "admin") return;
        navigate(`/ads/notice/edit/${notice.notice_no}`, {
            state: { notice, storeBusinessNumber, type: "admin" },
        });
    };

    // 삭제 처리
    const handleDeleteClick = async (notice_no) => {
        if (type !== "admin") return;

        const confirmed = window.confirm(
            "정말 이 공지사항을 삭제하시겠습니까?"
        );
        if (!confirmed) return;

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/delete/notice/${notice_no}`
            );

            if (response.data.success) {
                alert("삭제되었습니다.");
                onDeleteComplete?.(); // 외부에서 전달된 콜백으로 목록 갱신
            } else {
                alert("삭제에 실패했습니다.");
            }
        } catch (error) {
            console.error("삭제 오류:", error);
            alert("서버 오류로 삭제에 실패했습니다.");
        }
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
                                {/* <div className="w-8 h-8 flex items-center justify-center text-sm text-gray-500 bg-gray-100 rounded">
                                    {notices.length - index}
                                </div> */}
                                <div>
                                    <p className={`relative text-sm font-semibold min-w-0 ${isUnread ? "text-gray-900 pl-3" : "text-gray-500"}`}>
                                        {isUnread && (
                                            <span
                                                className="pointer-events-none absolute left-0 w-2 h-2 bg-red-500 rounded-full"
                                                aria-hidden="true"
                                            />
                                        )}
                                        <span className="block truncate">{notice.notice_title}</span>
                                    </p>
                                    {/* <p className="text-sm font-medium group-hover:underline line-clamp-1">
                                        {notice.notice_title}
                                    </p> */}
                                    <p className="text-xs text-gray-500 mt-1">
                                        {formatDate(notice.created_at)}
                                    </p>
                                </div>
                            </div>

                            {type === "admin" && (
                                <div className="shrink-0 flex gap-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditClick(notice);
                                        }}
                                        className="px-2 py-1 text-xs text-blue-600 hover:underline"
                                    >
                                        수정
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteClick(notice.notice_no);
                                        }}
                                        className="px-2 py-1 text-xs text-red-600 hover:underline"
                                    >
                                        삭제
                                    </button>
                                </div>
                            )}
                        </li>
                        );
                    })}
                </ul>
                // <table className="w-full table-auto text-sm">
                //     <thead className="bg-gray-100">
                //         <tr>
                //             <th className="px-3 py-3 text-left">No</th>
                //             <th className="px-4 py-3 text-left">제목</th>
                //             <th className="px-4 py-3 text-left">작성일</th>
                //             {type === "admin" && (<th className="px-4 py-3 text-left">비고</th>)}
                //         </tr>
                //     </thead>
                //     <tbody>
                //         {notices.map((notice, index) => (
                //             <tr key={notice.notice_no} className="border-t">
                //                 <td className="px-4 py-2">
                //                     {/* {notice.notice_no} */}
                //                     {index + 1}
                //                 </td>
                //                 <td
                //                     onClick={() => handleNoticeClick(notice)} // 공지사항 전체 객체 전달
                //                     className="px-4 py-2 font-medium text-blue-600 cursor-pointer hover:underline"
                //                 >
                //                     {notice.notice_title}
                //                 </td>
                //                 <td className="px-4 py-2 text-gray-500">
                //                     {formatDate(notice.created_at)}
                //                 </td>
                //                 {type === "admin" && ( // ✅ admin일 때만 보이게
                //                     <td className="px-4 py-2">                                    
                //                         <div className="flex gap-2">
                //                             <button
                //                                 onClick={(e) => {
                //                                     e.stopPropagation();
                //                                     handleEditClick(notice);
                //                                 }}
                //                                 className="text-blue-500 hover:underline"
                //                             >
                //                                 수정
                //                             </button>
                //                             <button
                //                                 onClick={(e) => {
                //                                     e.stopPropagation();
                //                                     handleDeleteClick(notice.notice_no);
                //                                 }}
                //                                 className="text-red-500 hover:underline"
                //                             >
                //                                 삭제
                //                             </button>
                //                         </div>
                //                     </td>
                //                 )}

                //             </tr>
                //         ))}
                //     </tbody>
                // </table>
            )}
        </div>
    );
};

export default AdsNoticeList;
