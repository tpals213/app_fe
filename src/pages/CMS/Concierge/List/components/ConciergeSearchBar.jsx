// src/pages/Admin/ConciergeSearchBar.jsx
import React, { useState, useCallback, useRef } from "react";
import PeriodPicker, { toKstIsoRange } from "../../../CommonComponents/PeriodPicker";
import { Calendar } from "lucide-react";

const STATUS_OPTIONS = [
    { value: "", label: "전체" },
    { value: "PENDING", label: "대기" },
    { value: "APPROVED", label: "승인" },
    { value: "REJECTED", label: "반려" },
];

const ConciergeSearchBar = ({ onSearch }) => {
    const [searchField, setSearchField] = useState("name"); // name | store_name
    const [keyword, setKeyword] = useState("");
    const [status, setStatus] = useState("");

    const [showApplyPicker, setShowApplyPicker] = useState(false);
    const [applyMode, setApplyMode] = useState("single"); // "single" | "range"
    const [applySingle, setApplySingle] = useState(null);
    const [applyRange, setApplyRange] = useState({ from: null, to: null });


    // 🔹 DB 업로드 모달
    const [showDbUpload, setShowDbUpload] = useState(false);
    const [dragOver, setDragOver] = useState(false);          // 🔹 드래그 상태
    const fileInputRef = useRef(null);

    // 신청일 범위를 KST ISO로 변환해서 가져오기
    const getCurrentApplyParams = useCallback(() => {
        if (applyMode === "single" && applySingle) {
            return toKstIsoRange(applySingle, applySingle);
        }
        if (applyMode === "range" && applyRange.from) {
            return toKstIsoRange(applyRange.from, applyRange.to || applyRange.from);
        }
        return {};
    }, [applyMode, applySingle, applyRange]);

    const fmtDate = (d) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
            d.getDate()
        ).padStart(2, "0")}`;

    const handleSearchClick = () => {
        const cur = getCurrentApplyParams();
        onSearch?.({
            search_field: searchField,
            keyword: keyword || undefined,
            status: status || undefined,
            apply_start: cur.join_start || undefined,
            apply_end: cur.join_end || undefined,
        });
    };

    const handleResetClick = () => {
        setSearchField("name");
        setKeyword("");
        setStatus("");
        setApplyMode("range");
        setApplySingle(null);
        setApplyRange({ from: null, to: null });
        // 🔹 리스트는 유지하고, 입력값만 초기화
    };

    const openNewUrl = () => {
  const url = window.location.href; // 현재 페이지 주소
  window.open(url, "_blank", "noopener,noreferrer");
};



    // 파일 첨부
    const handleFileSelect = (file) => {
        if (!file) return;

        // TODO: 여기서 실제 업로드/파싱 로직 연결
        // 예: onUploadExcel(file) 또는 axios 업로드
        console.log("선택된 파일:", file);

        // 업로드 후 모달 닫기 (원하면 주석)
        // setShowDbUpload(false);
    };

    const handleFileInputChange = (e) => {
        const file = e.target.files?.[0];
        handleFileSelect(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);

        const file = e.dataTransfer.files?.[0];
        handleFileSelect(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);
    };



    return (
        <section className="px-4 py-4 w-full overflow-visible border-b border-neutral-200">
            <h2 className="text-lg font-semibold mb-3">컨시어지 신청 검색</h2>

            <div className="rounded-lg bg-white px-3 py-2">
                {/* 1줄: 검색필드 + 검색어 */}
                <div className="grid grid-cols-1 md:grid-cols-[160px_minmax(0,1fr)] gap-3 mb-3 items-end">
                    <div className="flex flex-col gap-1">
                        <label className="text-sm text-neutral-500">검색 항목</label>
                        <select
                            value={searchField}
                            onChange={(e) => setSearchField(e.target.value)}
                            className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
                        >
                            <option value="name">이름</option>
                            <option value="store_name">매장명</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1 w-56">
                        <label className="text-sm text-neutral-500">검색어</label>
                        <input
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            type="text"
                            placeholder={
                                searchField === "name"
                                    ? "이름 입력 (예: 홍길동)"
                                    : "매장명 입력 (예: 홍길동분식)"
                            }
                            className="h-9 rounded-md border border-neutral-300 bg-white px-3 text-sm"
                        />
                    </div>
                </div>

                {/* 2줄: 상태 / 신청일(기간) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2 w-56">
                    <div className="flex flex-col gap-1">
                        <label className="text-sm text-neutral-500">상태</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                        >
                            {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2 relative">
                        <label className="text-sm text-neutral-500">신청일</label>
                        <button
                            type="button"
                            onClick={() => setShowApplyPicker(true)}
                            className="h-9 w-[230px] inline-flex items-center justify-between gap-2
                  rounded-md border border-neutral-300 bg-white px-2 text-sm whitespace-nowrap"
                        >
                            <span className="truncate">
                                {(() => {
                                    const cur = getCurrentApplyParams();
                                    if (cur.join_start && cur.join_end) {
                                        const s = new Date(cur.join_start);
                                        const e = new Date(cur.join_end);
                                        return `${fmtDate(s)} ~ ${fmtDate(e)}`;
                                    }
                                    return "-";
                                })()}
                            </span>
                            <Calendar />
                        </button>

                        {/* 달력: 열렸을 때만 렌더 */}
                        {showApplyPicker && (
                            <>
                                <div
                                    className="fixed inset-0 bg-black/30 z-[40]"
                                    onClick={() => setShowApplyPicker(false)}
                                />
                                <div className="absolute z-[50] mt-2 rounded-lg border bg-white shadow-lg p-3">
                                    <div className="flex items-center gap-2 mb-2">
                                        <select
                                            value={applyMode}
                                            onChange={(e) => setApplyMode(e.target.value)}
                                            className="h-8 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                                        >
                                            <option value="single">하루</option>
                                            <option value="range">기간</option>
                                        </select>
                                    </div>

                                    <PeriodPicker
                                        mode={applyMode}
                                        value={applyMode === "single" ? applySingle : applyRange}
                                        onChange={(val) => {
                                            if (applyMode === "single") {
                                                setApplySingle(val || null);
                                            } else {
                                                const next = val ?? { from: null, to: null };
                                                setApplyRange(next);
                                            }
                                        }}
                                        onConfirm={() => setShowApplyPicker(false)}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* 버튼 영역 */}
                <div className="flex items-center justify-between py-2">
                    {/* 왼쪽 비워두기 (필요하면 다른 버튼 나중에 추가 가능) */}
                    <button
                        type="button"
                        onClick={openNewUrl}   // 🔹 모달 열기
                        className="h-9 px-6 rounded-md border border-neutral-300 bg-neutral-200 text-neutral-700 hover:bg-neutral-300 text-sm"
                    >
                        새창 열기
                    </button>

                    {/* 가운데: 초기화 + 검색 */}
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={handleResetClick}
                            className="h-9 px-6 rounded-md border border-neutral-300 text-white bg-neutral-500 hover:bg-neutral-400"
                        >
                            초기화
                        </button>
                        <button
                            type="button"
                            onClick={handleSearchClick}
                            className="h-9 px-9 rounded-md text-white shadow-sm bg-[#7864F9] hover:bg-violet-600"
                        >
                            검색
                        </button>
                    </div>

                    {/* 오른쪽: DB 등록 버튼 */}
                    <button
                        type="button"
                        onClick={() => setShowDbUpload(true)}   // 🔹 모달 열기
                        className="h-9 px-6 rounded-md border border-neutral-300 bg-neutral-200 text-neutral-700 hover:bg-neutral-300 text-sm"
                    >
                        DB 등록
                    </button>
                </div>
                {showDbUpload && (
                    <>
                        {/* dimmed */}
                        <div
                            className="fixed inset-0 z-[60] bg-black/40"
                            onClick={() => setShowDbUpload(false)}
                        />

                        {/* modal */}
                        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
                            <div className="w-full max-w-md rounded-2xl bg-white shadow-xl p-5">
                                <h3 className="text-base font-semibold mb-1">
                                    엑셀 파일로 매장 정보 등록
                                </h3>
                                <p className="text-xs text-neutral-500 mb-4">
                                    *.xlsx, *.xls, *.csv 파일을 업로드해 컨시어지 DB에 대량 등록할 수 있습니다.
                                </p>
                                <p className="text-xs text-neutral-500 mb-4">
                                    *.xlsx, *.xls, *.csv 파일을 업로드해 컨시어지 DB에 대량 등록할 수 있습니다.
                                </p>

                                {/* 드래그 앤 드롭 영역 */}
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center cursor-pointer transition
                                    ${dragOver
                                            ? "border-violet-500 bg-violet-50"
                                            : "border-neutral-300 bg-neutral-50"
                                        }`}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="text-sm font-medium mb-1">
                                        파일을 이곳에 드래그하거나 클릭하여 선택하세요
                                    </div>
                                    <div className="text-xs text-neutral-500">
                                        지원 형식: .xlsx, .xls, .csv
                                    </div>
                                </div>

                                {/* 숨겨진 파일 input */}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    className="hidden"
                                    onChange={handleFileInputChange}
                                />

                                {/* 버튼 영역 */}
                                <div className="mt-4 flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowDbUpload(false)}
                                        className="h-8 px-3 rounded-md border border-neutral-300 text-xs text-neutral-700 bg-white hover:bg-neutral-100"
                                    >
                                        취소
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="h-8 px-4 rounded-md text-xs text-white bg-[#7864F9] hover:bg-violet-600"
                                    >
                                        파일 선택
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}

            </div>
        </section>
    );
};

export default ConciergeSearchBar;
