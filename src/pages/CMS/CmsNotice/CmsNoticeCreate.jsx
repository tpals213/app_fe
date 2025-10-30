import React, { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { FiX } from "react-icons/fi";
import ConfirmModal from "../CommonComponents/ConfirmModal";

const CmsNoticeCreate = () => {
    const navigate = useNavigate();
    const location = useLocation();
    // const { notice_no: noticeId } = useParams();
    const { notice_no } = useParams();
    const noticeId = notice_no ?? location.state?.notice?.notice_no ?? null;
    // 항상 관리자 가정
    const type = "admin";

    // state로 넘어온 공지(수정 모드 최적화)
    const stateNotice = location.state?.notice;

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isDisplay, setIsDisplay] = useState(true); // 노출 여부. UI 없으면 기본 true로 유지
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [existingFile, setExistingFile] = useState("");
    const [removed, setRemoved] = useState(false);     // 삭제 여부
    const MAX_SIZE_MB = 10;
    const fileInputRef = useRef(null);

    const isEdit = !!noticeId;

    const [openAlert, setOpenAlert] = useState(false);
    const [alertMsg] = useState("");
    const [openLeave, setOpenLeave] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);

    const fetchNotice = useCallback(async () => {
        if (!isEdit) return;

        // state에 notice가 있으면 네트워크 요청 없이 초기화
        if (stateNotice) {
            setTitle(stateNotice.notice_title || "");
            setContent(stateNotice.notice_content || "");
            setIsDisplay((stateNotice?.notice_post ?? "Y") === "Y");
            setExistingFile(stateNotice.notice_file || "");
            // setCacheKey(stateNotice?.updated_at || Date.now().toString());
            return;
        }

        try {
            setLoading(true);
            setError("");
            const { data } = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice/${noticeId}`, { params: { admin: true } });
            if (!data || data.notice_no == null) {
                setError("공지사항을 찾을 수 없습니다.");
                return;
            }
            setTitle(data?.notice_title || "");
            setContent(data?.notice_content || "");
            setIsDisplay((data?.notice_post ?? "Y") === "Y");
            setExistingFile(data?.notice_file || "");
            // setCacheKey(data.updated_at || Date.now().toString());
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


    const handleFileChange = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (!f.type.startsWith("image/")) {
            alert("이미지 파일만 등록 가능합니다.");
            return;
        }
        if (f.size > MAX_SIZE_MB * 1024 * 1024) {
            alert(`최대 ${MAX_SIZE_MB}MB까지 업로드 가능합니다.`);
            e.target.value = "";
            return;
        }
        setFile(f);
        setRemoved(false);
        setExistingFile("");
    };

    useEffect(() => {
        if (!file) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url); // 메모리 누수 방지
    }, [file]);

    const handleFileClear = () => {
        setFile(null);
        setPreviewUrl("");
        setRemoved(true);
        setExistingFile("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            setError("제목과 내용을 모두 입력해주세요.");
            return;
        }
        setLoading(true);
        setError("");

        try {
            const form = new FormData();
            // if (isEdit) form.append("notice_no", Number(noticeId));
            form.append("notice_title", title.trim());
            form.append("notice_content", content.trim());
            form.append("notice_post", isDisplay ? "Y" : "N");       // "Y"/"N"
            if (file) {
                form.append("notice_file", file) // 파일 교체
            } else if (isEdit && removed) {
                form.append("remove_file", "true"); // 파일 삭제 의도만 전달 (유지/삭제 구분)
            };

            const url = isEdit
                ? `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/edit/notice/${noticeId}`
                : `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/create/notice`;

            console.log('POST CT =', axios.defaults.headers?.post?.['Content-Type']);
            console.log('COMMON CT =', axios.defaults.headers?.common?.['Content-Type']);
            await axios.post(url, form, {
                headers: { 'Content-Type': undefined },
                transformRequest: [(data) => data],
                timeout: 15000,
            });

            // if (isEdit) {
            // 수정
            // await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/edit/notice/${noticeId}`, {
            //     notice_no: Number(noticeId),
            //     notice_title: title.trim(),
            //     notice_content: content.trim()
            // });
            //     await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/edit/notice/${noticeId}`, form);
            // } else {
            // 등록
            // await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/create/notice`, {
            //     notice_title: title.trim(),
            //     notice_content: content.trim()
            // });
            //     await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/create/notice`, form);
            // }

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
                    <div className="flex-1 min-w-0 p-4 bg-neutral-50/70">

                        <main className="pt-12 flex flex-col p-4 overflow-x-hidden w-full">
                            <section className="p-4">
                                {/* 헤더 */}
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 className="text-xl font-semibold mb-4">
                                        {isEdit ? "공지사항 > 상세(수정)" : "공지사항 > 등록"}
                                    </h2>
                                </div>

                                {/* 에러 */}
                                {error && (
                                    <div className="mb-3 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
                                        {error}
                                    </div>
                                )}

                                {/* 폼 */}
                                <form onSubmit={handleSubmit} className="space-y-4 max-w-full">
                                    {/* 노출 여부 */}
                                    <div>
                                        <span className="block text-sm font-medium text-gray-700 mb-2">노출</span>
                                        <div className="flex items-center gap-6">
                                            <label className="inline-flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="display"
                                                    checked={isDisplay === true}
                                                    onChange={() => setIsDisplay(true)}
                                                />
                                                <span>Yes</span>
                                            </label>
                                            <label className="inline-flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="display"
                                                    checked={isDisplay === false}
                                                    onChange={() => setIsDisplay(false)}
                                                />
                                                <span>No</span>
                                            </label>
                                        </div>
                                    </div>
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

                                    {/* 첨부파일 */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">첨부파일</label>
                                        <div className="mt-1 flex items-center gap-2">
                                            {/* <input type="file" accept="file.name" onChange={handleFileChange} /> */}
                                            <input
                                                type="text"
                                                readOnly
                                                value={file ? file.name : removed ? "선택된 파일 없음" : (existingFile ? existingFile.split("/").pop() : "선택된 파일 없음")}
                                                className="flex-1 rounded-lg border px-3 py-2 text-sm text-neutral-700"
                                            />
                                            {/* X 버튼 노출: 기존 파일도 있을 땐 보여주기 */}
                                            {(file || (existingFile && !removed)) && (
                                                <button
                                                    type="button"
                                                    onClick={handleFileClear}
                                                    className="inline-flex items-center justify-center rounded-lg border px-2 py-2 text-sm hover:bg-neutral-50"
                                                    aria-label="첨부파일 제거"
                                                >
                                                    <FiX className="w-4 h-4" />
                                                </button>
                                            )}
                                            <label className="relative inline-flex items-center justify-center rounded-lg bg-neutral-200 px-3 py-2 text-sm cursor-pointer hover:bg-neutral-300">
                                                찾아보기
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    // accept=".pdf,.hwp,.hwpx,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,image/*"
                                                    onChange={handleFileChange}
                                                    ref={fileInputRef}
                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                />
                                            </label>
                                        </div>
                                        <p className="mt-1 text-xs text-neutral-500">
                                            *사진(이미지)만 등록 가능합니다. (최대 {MAX_SIZE_MB}MB 등록 가능)
                                        </p>
                                        {(previewUrl || (existingFile && !file && !removed)) && (
                                            <div className="pt-2">
                                                <img src={previewUrl || `${process.env.REACT_APP_FASTAPI_ADS_URL}${existingFile}`} alt="첨부 미리보기"
                                                    className="max-h-40 rounded border" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="rounded-lg bg-violet-300 text-violet-900 px-4 py-2 text-sm hover:bg-violet-500 disabled:opacity-50"
                                        >
                                            {loading ? (isEdit ? "수정 중..." : "등록 중...") : (isEdit ? "저장" : "등록")}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleGoToList}
                                            className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                                        >
                                            이전
                                        </button>
                                    </div>
                                </form>

                                {/* 알림 */}
                                <ConfirmModal
                                    open={openAlert}
                                    title=""
                                    message={alertMsg || "처리가 완료되었습니다."}
                                    onClose={() => {
                                        setOpenAlert(false);
                                        if (alertMsg && (alertMsg.includes("등록") || alertMsg.includes("수정") || alertMsg.includes("삭제"))) {
                                            handleGoToList();
                                        }
                                    }}
                                    buttons={[
                                        {
                                            label: "확인", intent: "primary", autoFocus: true, onClick: () => {
                                                setOpenAlert(false);
                                                if (alertMsg && (alertMsg.includes("등록") || alertMsg.includes("수정") || alertMsg.includes("삭제"))) {
                                                    handleGoToList();
                                                }
                                            }
                                        }
                                    ]}
                                />

                                {/* 이탈 확인 */}
                                <ConfirmModal
                                    open={openLeave}
                                    title="이전"
                                    message="변경사항을 저장하지 않고 이전페이지로 이동하시겠습니까?"
                                    onClose={() => setOpenLeave(false)}
                                    buttons={[
                                        { label: "저장하지 않고 이동", onClick: () => { setOpenLeave(false); handleGoToList(); } },
                                        { label: "현 페이지에 머무르기", intent: "primary", autoFocus: true, onClick: () => setOpenLeave(false) },
                                    ]}
                                />
                                <ConfirmModal
                                    open={openDelete}
                                    title="삭제"
                                    message="해당 게시물을 삭제하시겠습니까?"
                                    onClose={() => setOpenDelete(false)}
                                    buttons={[
                                        // { label: "삭제", intent: "primary", onClick: confirmDelete },
                                        { label: "취소", onClick: () => setOpenDelete(false) },
                                    ]}
                                />
                            </section>
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CmsNoticeCreate;
