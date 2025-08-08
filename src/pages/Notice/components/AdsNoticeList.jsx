import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const formatDate = (dateString) => {
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
    )}-${String(date.getDate()).padStart(2, "0")} ${String(
        date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

const AdsNoticeList = ({ notices, storeBusinessNumber, onDeleteComplete }) => {
    const navigate = useNavigate();

    // 제목 클릭 시 상세페이지로 이동
    const handleNoticeClick = (notice) => {
        navigate(`/ads/notice/${notice.notice_no}`, {
            state: { notice, storeBusinessNumber }, // 공지사항 정보를 state로 전달
        });
    };

    // 수정 클릭 시
    const handleEditClick = (notice) => {
        navigate(`/ads/notice/edit/${notice.notice_no}`, {
            state: { notice, storeBusinessNumber },
        });
    };

    // 삭제 처리
    const handleDeleteClick = async (notice_no) => {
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
        <div className="border rounded-lg overflow-hidden">
            {notices.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                    공지사항이 없습니다.
                </div>
            ) : (
                <table className="w-full table-auto text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-left">번호</th>
                            <th className="px-4 py-3 text-left">제목</th>
                            <th className="px-4 py-3 text-left">작성일</th>
                            <th className="px-4 py-3 text-left">비고</th>
                        </tr>
                    </thead>
                    <tbody>
                        {notices.map((notice, index) => (
                            <tr key={notice.notice_no} className="border-t">
                                <td className="px-4 py-2">
                                    {/* {notice.notice_no} */}
                                    {index + 1}
                                </td>
                                <td
                                    onClick={() => handleNoticeClick(notice)} // 공지사항 전체 객체 전달
                                    className="px-4 py-2 font-medium text-blue-600 cursor-pointer hover:underline"
                                >
                                    {notice.notice_title}
                                </td>
                                <td className="px-4 py-2 text-gray-500">
                                    {formatDate(notice.created_at)}
                                </td>
                                <td className="px-4 py-2">
                                    <div className="flex gap-2">
                                        <button
                                            // onClick={() => handleEditClick(notice)}
                                            onClick={(e) => {
                                                e.stopPropagation(); // ✅ td 클릭 막기
                                                handleEditClick(notice);
                                            }}
                                            className="text-blue-500 hover:underline"
                                        >
                                            수정
                                        </button>
                                        <button
                                            // onClick={() => handleDeleteClick(notice.notice_no)}
                                            onClick={(e) => {
                                                e.stopPropagation(); // ✅ td 클릭 막기
                                                handleDeleteClick(
                                                    notice.notice_no
                                                );
                                            }}
                                            className="text-red-500 hover:underline"
                                        >
                                            삭제
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdsNoticeList;
