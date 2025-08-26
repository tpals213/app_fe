import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";

const API = process.env.REACT_APP_FASTAPI_ADS_URL; // 예: http://localhost:8000

const CmsNotice = ({ initialNotice, onSave, onDelete, maxContentLen = 500 }) => {
	// === 날짜 표시 ===
	const createdAt = useMemo(() => {
		const dt = initialNotice?.createdAt ? new Date(initialNotice.createdAt) : new Date();
		const pad = (n) => String(n).padStart(2, "0");
		return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(
			dt.getHours()
		)}:${pad(dt.getMinutes())}`;
	}, [initialNotice?.createdAt]);

	// === 상태 ===
	const STORAGE_KEY = "notice.common.titles";
	const [commonTitles, setCommonTitles] = useState(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) return JSON.parse(raw);
		} catch (_) {}
		return ["서비스 점검 안내", "업데이트 안내", "이벤트 공지"];
	});

	const [selectedCommon, setSelectedCommon] = useState("");
	const [title, setTitle] = useState(initialNotice?.title || "");
    const titleInputRef = useRef(null);
	const [content, setContent] = useState(initialNotice?.content || "");
	const [imageFile, setImageFile] = useState(null);
	const [imageUrl, setImageUrl] = useState(initialNotice?.imageUrl || null);

	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState("");

    const [items, setItems] = useState([]);
    const [isListLoading, setIsListLoading] = useState(false);
    const [noticeId, setNoticeId] = useState(initialNotice?.id ?? null);
    const isEditing = noticeId != null;

    const resetForm = () => {
        setNoticeId(null);
        setTitle("");
        setContent("");
        setSelectedCommon("");
        setImageFile(null);
        setImageUrl(null);
    };

	// === 파일 업로드 ===
	const fileInputRef = useRef(null);
	const handlePickFile = () => fileInputRef.current?.click();

	const onFileChange = (e) => {
		const f = e.target.files?.[0];
		if (!f) return;
		const okTypes = ["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"];
		if (!okTypes.includes(f.type) && !(f.type || "").startsWith("image/")) {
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

	// === 제목 프리셋 ===
	const handleAddCommon = () => {
		const t = (title ?? "").trim();
		if (!t) return;
		if (commonTitles.includes(t)) return;
		setCommonTitles((prev) => [t, ...prev].slice(0, 20));
		setSelectedCommon(t);
	};

	const applyCommonTitle = (val) => {
		setSelectedCommon(val);
        if (val === "") return;                // placeholder
        if (val === "__custom__") {            // 직접 입력 모드
            setTitle("");
            requestAnimationFrame(() => titleInputRef.current?.focus());
            return;
        }
		setTitle(val);
	};

	// === 검증 (모든 계산을 trim 기준 + 숫자 캐스팅으로 통일) ===
	const MAX = Number.isFinite(Number(maxContentLen)) ? Number(maxContentLen) : 500;
	const titleTrim = (title ?? "").trim();
	const contentTrim = (content ?? "").trim();
	const contentLeft = MAX - contentTrim.length;

	const isValid = !!titleTrim && !!contentTrim && contentTrim.length <= MAX;

    // 목록 불러오기
    const fetchList = async () => {
        try {
            setIsListLoading(true);
            const { data } = await axios.get(`${API}/cms/notice`);
            setItems(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setIsListLoading(false);
        }
    };

    const loadToForm = (n) => {
        setNoticeId(n.id);
        setTitle(n.title || "");
        setContent(n.content || "");
        setSelectedCommon("");
        setImageFile(null);
        setImageUrl(`${API}/cms/notice/${n.id}/image?ts=${Date.now()}`);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // 첫 렌더 시 목록 조회
    useEffect(() => {
        fetchList();
    }, []);

	// === 기본 API 핸들러 (상위에서 안 넘겨주면 사용) ===
	const defaultSave = async ({ id, title, content, imageFile }) => {
		const form = new FormData();
		form.append("title", title);
		form.append("content", content);
		if (imageFile) form.append("file", imageFile);

		if (id) {
			const { data } = await axios.put(`${API}/cms/notice/${id}`, form);
            return data;
		} else {
			const { data } = await axios.post(`${API}/cms/notice`, form);
            return data;
		}
	};

	const defaultDelete = async (id) => {
		await axios.delete(`${API}/cms/notice/${id}`);
	};

	// === 액션 ===
	const handleSave = async () => {
		if (!isValid || isSaving) return;
		try {
			setIsSaving(true);
			setError("");

            const wasEditing = isEditing;

			const payload = {
				id: noticeId,
				title: titleTrim,
				content: contentTrim,
				imageFile,
				imageUrl,
			};

			const saved = onSave ? await onSave(payload) : await defaultSave(payload);
            if (!wasEditing && saved?.id) setNoticeId(saved.id); // 신규 생성 시 id 확보

            await fetchList();

            if (wasEditing) {
                alert("수정이 완료되었습니다");
                resetForm();                // 수정 완료 후 폼 초기화 및 편집모드 해제
            } else {
                alert("저장되었습니다");
                resetForm();                // 등록 후도 초기화가 필요하면 유지
            }
		} catch (e) {
			setError(e?.response?.data?.detail || e?.message || "저장 중 오류가 발생했습니다.");
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async () => {
		const id = noticeId;
		if (!id) return; // 신규 항목은 삭제 대상 없음
		if (!window.confirm("정말 삭제하시겠어요?")) return;

		try {
			if (onDelete) {
				await onDelete(id);
			} else {
				await defaultDelete(id);
			}
			alert("삭제 완료");
             setNoticeId(null)
            await fetchList();
		} catch (e) {
			setError(e?.response?.data?.detail || e?.message || "삭제 중 오류가 발생했습니다.");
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
						<TopHeader activeKey="notice" />

						<main className="mx-auto max-w-5xl p-6">
							<h1 className="text-xl font-semibold mb-4">공지사항 작성
                                 {isEditing && (
                                    <span className="ml-2 align-middle text-xs px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                                        수정 중
                                    </span>
                                )}
                            </h1>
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
                                        <option value="" disabled>선택하세요</option>
                                        <option value="__custom__">직접 입력</option> 
										{commonTitles.map((t) => (
											<option key={t} value={t}>{t}</option>
										))}
									</select>
									<span className="text-gray-400">or</span>
									<input
                                        ref={titleInputRef} 
										value={title}
										onChange={(e) => setTitle(e.target.value)}
                                        placeholder={selectedCommon === "__custom__" 
                                            ? "제목을 직접 입력하세요 (최대 50글자)" 
                                            : "제목을 선택하세요 (또는 직접 입력 모드 선택)"}
										maxLength={50}
										className="flex-1 rounded-xl border px-3 py-2 text-sm"
									/>
									<button
										type="button"
										onClick={handleAddCommon}
										className="shrink-0 rounded-xl bg-indigo-600 text-white text-sm px-3 py-2 hover:bg-indigo-700"
									>
										공지사항 제목 추가+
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
									maxLength={MAX}
								/>
								<div className={`mt-1 text-right text-xs ${contentLeft < 0 ? "text-red-500" : "text-gray-500"}`}>
									{Math.max(0, contentLeft)} / {MAX}
								</div>
							</div>

							{error && (
								<div className="mt-2 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
									{error}
								</div>
							)}

							{/* 버튼 */}
							<div className="mt-6 flex justify-end gap-2">
								{(onDelete || noticeId) && (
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
									{isSaving ? "저장 중..." : isEditing ? "수정 완료" : "저장"}
								</button>
							</div>
                            {/* 목록 */}
                            <section className="mt-10">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-lg font-semibold">공지 목록</h2>
                                    <button
                                        type="button"
                                        onClick={fetchList}
                                        className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                                    >
                                        새로고침
                                    </button>
                                </div>

                                {isListLoading ? (
                                    <div className="text-sm text-gray-500">불러오는 중…</div>
                                ) : items.length === 0 ? (
                                    <div className="text-sm text-gray-500">등록된 공지가 없습니다.</div>
                                ) : (
                                     <ul className="divide-y rounded-xl border">
                                        {items.map((n) => (
                                            <li
                                                key={n.id} 
                                                onClick={() => loadToForm(n)}
                                                className={`p-3 flex items-center justify-between cursor-pointer hover:bg-gray-50 ${noticeId === n.id ? "bg-indigo-50" : ""}`}
                                            >
                                                {/* 제목 + 날짜 */}
                                                <div className="min-w-0">
                                                    <div className="font-medium truncate">{n.title}</div>
                                                    <div className="text-xs text-gray-500">
                                                        등록: {n.created_at}
                                                        {n.updated_at && n.updated_at !== n.created_at && (
                                                            <> / 수정: {n.updated_at}</>
                                                        )}
                                                    </div>
                                                </div>
                                                {/* 수정, 삭제 버튼 */}
                                                <div className="shrink-0 flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); loadToForm(n); }}
                                                        className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                                                    >
                                                        수정
                                                    </button>

                                                    {/* 삭제 버튼 */}
                                                    <button
                                                        type="button"
                                                        onClick={async () => {
                                                            if (!window.confirm("정말 삭제하시겠어요?")) return;
                                                            try {
                                                                await (onDelete ? onDelete(n.id) : defaultDelete(n.id));
                                                                await fetchList(); // 목록 갱신
                                                            } catch (e) {
                                                                setError(e?.response?.data?.detail || e?.message || "삭제 중 오류가 발생했습니다.");
                                                            }
                                                        }}
                                                        className="shrink-0 ml-4 rounded-lg border px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                                                    >
                                                        삭제
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
						</main>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CmsNotice;
