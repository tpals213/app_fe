import React, { useEffect, useMemo, useRef, useState } from "react";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";

const API = process.env.REACT_APP_FASTAPI_ADS_URL; // 예: http://localhost:8000

const CmsNotice = ({ initialNotice, onSave, onDelete, maxContentLen = 500 }) => {
	const createdAt = useMemo(() => {
		const dt = initialNotice?.createdAt ? new Date(initialNotice.createdAt) : new Date();
		const pad = (n) => String(n).padStart(2, "0");
		return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
	}, [initialNotice?.createdAt]);

	const STORAGE_KEY = "notice.common.titles";
	const [commonTitles, setCommonTitles] = useState(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) return JSON.parse(raw);
		} catch (_) {}
		return ["자주 사용하는 질문", "서비스 점검 안내", "업데이트 안내", "이벤트 공지"];
	});

	const [selectedCommon, setSelectedCommon] = useState(commonTitles[0] || "");
	const [title, setTitle] = useState(initialNotice?.title || "");
	const [content, setContent] = useState(initialNotice?.content || "");
	const [imageFile, setImageFile] = useState(null);
	const [imageUrl, setImageUrl] = useState(initialNotice?.imageUrl || null);

	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState("");

	const fileInputRef = useRef(null);
	const handlePickFile = () => fileInputRef.current?.click();
	const onFileChange = (e) => {
		const f = e.target.files?.[0];
		if (!f) return;
		const okTypes = ["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"];
		if (!okTypes.includes(f.type)) {
			setError("PNG, JPG, JPEG, WEBP, HEIC만 업로드 가능합니다.");
			e.target.value = "";
			return;
		}
		if (f.size > 5 * 1024 * 1024) {
			setError("이미지 용량은 5MB 이하로 업로드해주세요.");
			e.target.value = "";
			return;
		}
		setError("");
		setImageFile(f);
		setImageUrl(URL.createObjectURL(f));
	};

	const handleDrop = (e) => {
		e.preventDefault();
		const f = e.dataTransfer.files?.[0];
		if (!f) return;
		const proxy = { target: { files: [f], value: "" } };
		onFileChange(proxy);
	};

	const handleAddCommon = () => {
		const t = title.trim();
		if (!t) return;
		if (commonTitles.includes(t)) return;
		setCommonTitles((prev) => [t, ...prev].slice(0, 20));
		setSelectedCommon(t);
	};

	const applyCommonTitle = (val) => {
		setSelectedCommon(val);
		if (!title.trim()) setTitle(val);
	};

	const contentLeft = maxContentLen - content.length;
	const isValid = title.trim().length > 0 && content.trim().length > 0 && content.length <= maxContentLen;

	const handleSave = async () => {
		if (!isValid || isSaving) return;
		try {
			setIsSaving(true);
			setError("");
			await onSave?.({
				id: initialNotice?.id,
				title: title.trim(),
				content: content.trim(),
				imageFile,
				imageUrl,
			});
		} catch (e) {
			setError(e?.message || "저장 중 오류가 발생했습니다.");
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async () => {
		if (!onDelete) return;
		const ok = window.confirm("정말 삭제하시겠어요?");
		if (!ok) return;
		try {
			await onDelete(initialNotice?.id);
		} catch (e) {
			setError(e?.message || "삭제 중 오류가 발생했습니다.");
		}
	};

	return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
                <div className="flex">
                    {/* Left Nav */}
                    <LeftNav activeKey="notice" />

                    {/* Right content */}
                    <div className="flex-1 min-w-0">
                        {/* Top header */}
                        <TopHeader activeKey="links" />


                        <main className="mx-auto max-w-5xl p-6">
                            <h1 className="text-xl font-semibold mb-4">공지사항 작성</h1>
                            <div className="mb-4 text-sm text-gray-500">
                                입력일/버전 <span className="ml-2 text-gray-700">{createdAt}</span>
                            </div>

                            {/* 이미지 등록 */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-2">이미지 등록</label>
                                <div
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleDrop}
                                    className="flex items-center justify-center border-2 border-dashed rounded-2xl h-40 bg-gray-50 hover:bg-gray-100 transition cursor-pointer"
                                    onClick={handlePickFile}
                                >
                                    {imageUrl ? (
                                        <img src={imageUrl} alt="미리보기" className="h-full object-contain p-2" />
                                    ) : (
                                        <div className="text-center">
                                            <div className="text-gray-400 mb-1">클릭하여 이미지를 등록해주세요.</div>
                                            <div className="text-xs text-gray-400">(png, jpg, jpeg, webp 등 가능)</div>
                                        </div>
                                    )}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
                                        className="hidden"
                                        onChange={onFileChange}
                                    />
                                </div>
                            </div>

                            {/* 제목 */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-2">제목</label>
                                <div className="flex gap-3 items-center">
                                    <select
                                        value={selectedCommon}
                                        onChange={(e) => applyCommonTitle(e.target.value)}
                                        className="w-56 rounded-xl border px-3 py-2 text-sm"
                                    >
                                        {commonTitles.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="text-gray-400">or</span>
                                    <input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="제목을 신규로 등록합니다.(최대 50글자)"
                                        maxLength={50}
                                        className="flex-1 rounded-xl border px-3 py-2 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddCommon}
                                        className="shrink-0 rounded-xl bg-indigo-600 text-white text-sm px-3 py-2 hover:bg-indigo-700"
                                    >
                                        자주 사용하는 질문 추가+
                                    </button>
                                </div>
                            </div>

                            {/* 내용 */}
                            <div className="mb-2">
                                <label className="block text-sm font-medium mb-2">내용</label>
                                <textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="내용을 입력해주세요.(최대 500글자)"
                                    rows={10}
                                    className="w-full rounded-xl border px-3 py-2 text-sm resize-y"
                                    maxLength={maxContentLen + 1}
                                />
                                <div className={`mt-1 text-right text-xs ${contentLeft < 0 ? "text-red-500" : "text-gray-500"}`}>
                                    {Math.max(0, contentLeft)} / {maxContentLen}
                                </div>
                            </div>

                            {error && (
                                <div className="mt-2 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
                                    {error}
                                </div>
                            )}

                            {/* 버튼 */}
                            <div className="mt-6 flex justify-end gap-2">
                                {onDelete && (
                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        className="rounded-xl border px-4 py-2 text-sm hover:bg-gray-50"
                                    >
                                        삭제
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={!isValid || isSaving}
                                    onClick={handleSave}
                                    className={`rounded-xl px-4 py-2 text-sm text-white ${
                                        isValid ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-300 cursor-not-allowed"
                                    }`}
                                >
                                    {isSaving ? "저장 중..." : "저장"}
                                </button>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </div>
	);
};

export default CmsNotice;
