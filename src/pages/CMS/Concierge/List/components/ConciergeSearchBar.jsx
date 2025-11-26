// src/pages/Admin/ConciergeSearchBar.jsx
import React, { useState, useCallback, useRef } from "react";
import PeriodPicker, { toKstIsoRange } from "../../../CommonComponents/PeriodPicker";
import { Calendar } from "lucide-react";
import ConciergeExcelUploadModal from "./ConciergeExcelUploadModal";
import axios from "axios";

const STATUS_OPTIONS = [
    { value: "", label: "전체" },
    { value: "PENDING", label: "대기" },
    { value: "APPROVED", label: "승인" },
    { value: "REJECTED", label: "반려" },
];

const ConciergeSearchBar = ({ title, onSearch, fetchList }) => {
    const [searchField, setSearchField] = useState("all");
    const [keyword, setKeyword] = useState("");
    const [status, setStatus] = useState("");

    const [showApplyPicker, setShowApplyPicker] = useState(false);
    const [applyMode, setApplyMode] = useState("single"); // "single" | "range"
    const [applySingle, setApplySingle] = useState(null);
    const [applyRange, setApplyRange] = useState({ from: null, to: null });


    // 🔹 DB 업로드 모달
    const items = useState([]);
    const [showDbUpload, setShowDbUpload] = useState(false);


    const handleFilesSelected = (files) => {
        // TODO: 업로드 로직
        console.log("선택된 파일들:", files);
    };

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
        setSearchField("all");
        setKeyword("");
        setStatus("");
        setApplyMode("range");
        setApplySingle(null);
        setApplyRange({ from: null, to: null });
        // 🔹 리스트는 유지하고, 입력값만 초기화
    };

    const handleSubmitConcierge = async (rows) => {
        // rows: [{ mapped: {...}}, ...]

        const payload = { rows }; // 🔹 그대로 감싸서 보내기

        console.log("payload", payload);

        const { data } = await axios.post(
            `${process.env.REACT_APP_FASTAPI_ADS_URL}/concierge/submit/excel`,
            payload
        );
        fetchList();  // 제출 후 목록 리로드

        // TODO: 성공 후 토스트 / 목록 리로드 등
    };


    return (
        <section className="px-4 py-4 w-full overflow-visible border-b border-neutral-200">
            <h2 className="text-lg font-semibold mb-3">{title}</h2>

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
                            <option value="all">전체</option>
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
                                    : searchField === "store_name"
                                    ? "매장명 입력 (예: 홍길동분식)"
                                    : "이름 또는 매장명 입력"
                                    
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
                    <div />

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
                <ConciergeExcelUploadModal
                    open={showDbUpload}
                    onClose={() => setShowDbUpload(false)}
                    itemsCount={items.length}
                    onFilesSelected={handleFilesSelected}
                    onSubmit={handleSubmitConcierge}
                />
            </div>
        </section>
    );
};

export default ConciergeSearchBar;
