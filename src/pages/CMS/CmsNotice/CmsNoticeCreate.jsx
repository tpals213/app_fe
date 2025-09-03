// src/pages/CMS/CmsNoticeCreate.jsx
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";

const CmsNoticeCreate = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { notice_no: noticeId } = useParams();

    // 항상 관리자 가정
    const type = "admin";

    // state로 넘어온 공지(수정 모드 최적화)
    const stateNotice = location.state?.notice;

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEdit = !!noticeId;

    const fetchNotice = useCallback(async () => {
        if (!isEdit) return;

        // state에 notice가 있으면 네트워크 요청 없이 초기화
        if (stateNotice) {
            setTitle(stateNotice.notice_title || "");
            setContent(stateNotice.notice_content || "");
            return;
        }

        try {
            setLoading(true);
            setError("");
            const { data } = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice/${noticeId}`);
            if (!data || data.notice_no == null) {
                setError("공지사항을 찾을 수 없습니다.");
                return;
            }
            setTitle(data?.notice_title || "");
            setContent(data?.notice_content || "");
        } catch (e) {
            setError("공지사항을 불러오는 데 실패했습니다.");
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [isEdit, noticeId, stateNotice]);

    useEffect(() => {
        fetchNotice();
    }, [fetchNotice]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            setError("제목과 내용을 모두 입력해주세요.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            if (isEdit) {
                // 수정
                await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/edit/notice/${noticeId}`, {
                    notice_no: Number(noticeId),
                    notice_title: title.trim(),
                    notice_content: content.trim()
                });
            } else {
                // 등록
                await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/create/notice`, {
                    notice_title: title.trim(),
                    notice_content: content.trim()
                });
            }

            // 완료 후 CMS 목록으로
            navigate("/cms/notice", { state: { type }, replace: true });
        } catch (e) {
            console.error("공지 저장 실패:", e);
            setError(isEdit ? "공지사항 수정에 실패했습니다." : "공지사항 등록에 실패했습니다.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoToList = () => {
        navigate("/cms/notice", { state: { type }, replace: true });
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden">
                <div className="flex">
                    <LeftNav activeKey="notice" />
                    <div className="flex-1 min-w-0">
                        <TopHeader activeKey="links" />

                        <main className="flex flex-col p-4 overflow-x-hidden w-full">
                            <section className="p-4">
                                {/* 헤더 */}
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 className="text-xl font-semibold mb-4">
                                        {isEdit ? "공지사항 수정" : "공지사항 등록"}
                                    </h2>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={handleGoToList}
                                            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                                        >
                                            목록
                                        </button>
                                    </div>
                                </div>

                                {/* 에러 */}
                                {error && (
                                    <div className="mb-3 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
                                        {error}
                                    </div>
                                )}

                                {/* 폼 */}
                                <form onSubmit={handleSubmit} className="space-y-4 max-w-full">
                                    <div>
                                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                                            제목
                                        </label>
                                        <input
                                            id="title"
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="mt-1 block w-full rounded-lg border px-3 py-2"
                                            placeholder="공지사항 제목을 입력하세요"
                                            maxLength={100}
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="content" className="block text-sm font-medium text-gray-700">
                                            내용
                                        </label>
                                        <textarea
                                            id="content"
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            className="mt-1 block w-full rounded-lg border px-3 py-2"
                                            rows={10}
                                            placeholder="공지사항 내용을 입력하세요"
                                            maxLength={2000}
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {loading ? (isEdit ? "수정 중..." : "등록 중...") : (isEdit ? "수정 완료" : "등록 완료")}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleGoToList}
                                            className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                                        >
                                            취소
                                        </button>
                                    </div>
                                </form>
                            </section>
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CmsNoticeCreate;
