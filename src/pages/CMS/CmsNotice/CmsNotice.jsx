// src/pages/CMS/CmsNotice/CmsNotice.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";

const formatDate = (dateString) => {
    const d = new Date(dateString);
    if (isNaN(d)) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
};

const CmsNotice = () => {
    const navigate = useNavigate();

    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    const fetchNotices = useCallback(async () => {
        setLoading(true);
        setErr("");
        try {
            const { data } = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice`);
            setNotices(Array.isArray(data) ? data : []);
        } catch (e) {
            setErr("목록을 불러오지 못했습니다.");
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotices();
    }, [fetchNotices]);

    const handleNoticeClick = (notice) => {
        navigate(`/cms/notice/${notice.notice_no}`, {
            state: { notice, type: "admin" }
        });
    };

    const handleEditClick = (notice) => {
        navigate(`/cms/notice/edit/${notice.notice_no}`, {
            state: { notice, type: "admin" }
        });
    };

    const handleDeleteClick = async (notice_no) => {
        if (!window.confirm("정말 이 공지사항을 삭제하시겠습니까?")) return;
        try {
            const res = await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/delete/notice/${notice_no}`);
            if (res.data?.success) {
                alert("삭제되었습니다.");
                fetchNotices();
            } else {
                alert("삭제에 실패했습니다.");
            }
        } catch (e) {
            console.error(e);
            alert("서버 오류로 삭제에 실패했습니다.");
        }
    };

    const handleCreateClick = () => {
        navigate("/cms/notice/create", { state: { type: "admin" } });
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden">
                <div className="flex">
                    <LeftNav activeKey="notice" />
                    <div className="flex-1 min-w-0">
                        <TopHeader activeKey="links" />
                        <main className="flex flex-col p-4 overflow-x-hidden w-full">
                            <section className="p-4 w-full overflow-x-hidden">
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 className="text-xl font-semibold mb-4">공지사항 목록</h2>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={fetchNotices}
                                            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                                        >
                                            새로고침
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleCreateClick}
                                            className="rounded-lg bg-indigo-600 text-white px-3 py-1.5 text-sm hover:bg-indigo-700"
                                        >
                                            등록
                                        </button>
                                    </div>
                                </div>

                                {err && (
                                    <div className="mb-3 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
                                        {err}
                                    </div>
                                )}

                                <div className="rounded-xl border bg-white overflow-hidden">
                                    {loading ? (
                                        <div className="p-10 text-center text-gray-500">불러오는 중…</div>
                                    ) : notices.length === 0 ? (
                                        <div className="p-10 text-center text-gray-500">공지사항이 없습니다.</div>
                                    ) : (
                                        <ul className="divide-y">
                                            {notices.map((n, idx) => (
                                                <li
                                                    key={n.notice_no}
                                                    className="group p-3 sm:p-4 hover:bg-gray-50 cursor-pointer"
                                                    onClick={() => handleNoticeClick(n)}
                                                >
                                                    <div className="flex items-start gap-3 sm:gap-4">
                                                        <div className="shrink-0 w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-sm text-gray-600">
                                                            {idx + 1}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                                                                <span className="underline-offset-2 group-hover:underline text-blue-600">
                                                                    {n.notice_title}
                                                                </span>
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-gray-500">
                                                                작성일: {formatDate(n.created_at)}
                                                            </p>
                                                        </div>
                                                        <div className="shrink-0 flex items-center gap-2">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEditClick(n);
                                                                }}
                                                                className="rounded-lg border px-3 py-1.5 text-xs sm:text-sm hover:bg-gray-50 text-blue-600"
                                                            >
                                                                수정
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteClick(n.notice_no);
                                                                }}
                                                                className="rounded-lg border px-3 py-1.5 text-xs sm:text-sm hover:bg-red-50 text-red-600"
                                                            >
                                                                삭제
                                                            </button>
                                                        </div>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </section>
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CmsNotice;
