// src/pages/Admin/Concierge.jsx
import React, { useEffect, useState, useRef, useMemo } from "react";
import axios from "axios";

import SortableTable from "../../CommonComponents/SortableTable";
import ConciergeSearchBar from "./components/ConciergeSearchBar";
import { useNavigate } from "react-router-dom";   // 🔹 추가


const ConciergeList = () => {
    const [items, setItems] = useState([]);          // 리스트 데이터
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedIds, setSelectedIds] = useState([]); // 체크박스 선택용
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 20;

    const navigate = useNavigate();
    const lastFiltersRef = useRef({});

    // 공통 요청 함수
    const fetchList = async (override = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                ...lastFiltersRef.current, // 이전 검색 조건
                ...override,              // 새 검색 조건(있으면 덮어쓰기)
            };

            const { data } = await axios.get(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/select/concierge/list`,
                { params }
            );

            setItems(data.items || []);
            setCurrentPage(1);
        } catch (err) {
            console.error("[admin/concierge/list] error:", err);
            setError(
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "컨시어지 신청 리스트 조회 중 오류가 발생했습니다."
            );
        } finally {
            setLoading(false);
        }
    };

    // 처음 로딩 시 전체 리스트
    useEffect(() => {
        fetchList(); // 빈 필터로 호출
    }, []);

    // 검색바에서 넘어오는 필터 처리
    const handleSearchFilters = (filters) => {
        lastFiltersRef.current = filters || {};
        fetchList(filters);
    };

    const toggleSelect = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
        );
    };

    const formatDateTime = (iso) => {
        if (!iso) return "-";
        try {
            const d = new Date(iso); // UTC 기준으로 온다고 가정
            const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000); // 🔹 +9시간

            const yyyy = kst.getFullYear();
            const mm = String(kst.getMonth() + 1).padStart(2, "0");
            const dd = String(kst.getDate()).padStart(2, "0");
            const hh = String(kst.getHours()).padStart(2, "0");
            const mi = String(kst.getMinutes()).padStart(2, "0");
            const ss = String(kst.getSeconds()).padStart(2, "0");

            return `${yyyy}.${mm}.${dd} ${hh}:${mi}:${ss}`;
        } catch (e) {
            return iso;
        }
    };


    // 삭제
    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) {
            alert("삭제할 신청을 선택해 주세요.");
            return;
        }

        if (!window.confirm(`선택한 ${selectedIds.length}건을 삭제하시겠습니까?`)) {
            return;
        }

        try {
            setLoading(true);

            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/concierge/delete`, // ← 실제 API에 맞게 수정
                { ids: selectedIds }
            );

            // 삭제 후 선택 초기화 + 리스트 다시 조회
            setSelectedIds([]);
            await fetchList();
        } catch (err) {
            console.error("[admin/concierge/delete] error:", err);
            setError(
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "컨시어지 신청 삭제 중 오류가 발생했습니다."
            );
        } finally {
            setLoading(false);
        }
    };


    // 페이징 처리

    const renderStatusBadge = (v) => {
        const base = "inline-flex items-center px-2 py-1 rounded-full text-xs";
        if (v === "APPROVED")
            return <span className={`${base} bg-emerald-50 text-emerald-700`}>승인</span>;
        if (v === "REJECTED")
            return <span className={`${base} bg-red-50 text-red-700`}>반려</span>;
        return <span className={`${base} bg-amber-50 text-amber-700`}>대기</span>;
    };

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil((items?.length || 0) / PAGE_SIZE)),
        [items, PAGE_SIZE]
    );

    const pagedItems = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return items.slice(start, start + PAGE_SIZE);
    }, [items, currentPage, PAGE_SIZE]);

    const PAGE_BLOCK = 10; // 1~10, 11~20 이런 단위

    const blockStart = useMemo(
        () => Math.floor((currentPage - 1) / PAGE_BLOCK) * PAGE_BLOCK + 1,
        [currentPage]
    );

    const blockEnd = useMemo(
        () => Math.min(blockStart + PAGE_BLOCK - 1, totalPages),
        [blockStart, totalPages]
    );



    const columns = useMemo(
        () => [
            // 0. 체크박스(전체 선택 포함)
            {
                key: "_select",
                headerRender: () => (
                    <input
                        type="checkbox"
                        onClick={(e) => e.stopPropagation()}  // 🔹 행 클릭 막기
                        onChange={(e) => {
                            if (e.target.checked) {
                                setSelectedIds(items.map((item) => item.id));
                            } else {
                                setSelectedIds([]);
                            }
                        }}
                        checked={items.length > 0 && selectedIds.length === items.length}
                    />
                ),
                sortable: false,
                cellClassName: "w-10 align-top",
                render: (value, row) => (
                    <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onClick={(e) => e.stopPropagation()}  // 🔹 행 클릭 막기
                        onChange={() => toggleSelect(row.id)}
                    />
                ),
            },

            // 1. 신청일
            {
                key: "created_at",
                header: "신청일",
                type: "date",
                cellClassName: "text-xs text-neutral-500 align-top",
                render: (v) => formatDateTime(v),
            },

            // 2. 이름
            {
                key: "user_name",
                header: "이름",
                cellClassName: "align-top",
                render: (v) => (
                    <div className="text-sm text-neutral-900">{v}</div>
                ),
            },

            // 3. 전화
            {
                key: "phone",
                header: "전화",
                cellClassName: "text-sm text-neutral-700 align-top",
            },

            // 4. 매장명
            {
                key: "store_name",
                header: "매장명",
                cellClassName: "text-sm text-neutral-900 align-top",
            },

            // 5. 도로명 주소
            {
                key: "road_name",
                header: "도로명 주소",
                sortable: false,
                cellClassName: "text-sm text-neutral-700 align-top",
            },

            // 6. 메뉴
            {
                key: "menus",
                header: "메뉴",
                cellClassName: "text-sm text-neutral-700 align-top",
                sortable: false,
                render: (_v, row) =>
                    [row.menu_1, row.menu_2, row.menu_3].filter(Boolean).join(" / ") || "-",
            },

            // 7. 상태
            {
                key: "status",
                header: "상태",
                sortable: false,
                cellClassName: "align-top",
                render: (v) => renderStatusBadge(v),
            },

            // ❌ 👉 _actions 컬럼 전체 삭제
        ],
        [items, selectedIds, toggleSelect]
    );



    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow  mt-6">
                <div className="flex">
                    <div className="flex-1 min-w-0 bg-neutral-50/70">
                        <main className="pt-6 flex flex-col p-4  w-full">
                            {/* 검색 폼 영역 */}
                            <ConciergeSearchBar title="컨시어지 목록" onSearch={handleSearchFilters} fetchList={fetchList} />


                            <section className="px-4 py-3 w-full overflow-x-hidden flex justify-between items-center">
                                <div className="text-xs text-neutral-500">
                                    총 <span className="font-semibold">{items.length}</span>건
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={handleDeleteSelected}
                                        className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                                    >
                                        선택 삭제
                                    </button>
                                </div>
                            </section>


                            {/* 리스트 영역 */}
                            <section className="px-4 pb-4 w-full overflow-x-auto bg-white">
                                {error && (
                                    <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                                        {error}
                                    </div>
                                )}

                                {loading ? (
                                    <div className="py-10 text-center text-sm text-neutral-500">
                                        로딩 중입니다...
                                    </div>
                                ) : items.length === 0 ? (
                                    <div className="py-10 text-center text-sm text-neutral-500">
                                        조회된 컨시어지 신청이 없습니다.
                                    </div>
                                ) : (
                                    <>
                                        <SortableTable
                                            data={pagedItems}
                                            columns={columns}
                                            rowKey="id"
                                            tableClassName="min-w-full text-sm border-t border-neutral-200"
                                            headClassName="bg-neutral-50"
                                            bodyClassName="divide-y divide-neutral-100"
                                            bodyCellClassName="whitespace-nowrap"
                                            onRowClick={(row) => navigate(`/concierge/${row.id}`)}
                                        />
                                        {/* 페이징 영역 */}
                                        {totalPages > 1 && (
                                            <div className="mt-4 flex justify-center items-center gap-2 text-xs text-neutral-700">

                                                {/* 🔹 블록 단위 이전: 1, 11, 21 ... 로 점프 */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setCurrentPage((prev) =>
                                                            Math.max(1, blockStart - PAGE_BLOCK) // 예: 11블록 → 1페이지, 21블록 → 11페이지
                                                        )
                                                    }
                                                    disabled={blockStart === 1}
                                                    className="px-2 py-1 border rounded disabled:opacity-40"
                                                >
                                                    이전
                                                </button>

                                                {/* 🔹 현재 블록의 페이지 번호들 (1 2 3 ... 10 / 11 12 ... 20 이런 식) */}
                                                <div className="flex items-center gap-1">
                                                    {Array.from({ length: blockEnd - blockStart + 1 }).map((_, idx) => {
                                                        const page = blockStart + idx;
                                                        return (
                                                            <button
                                                                key={page}
                                                                type="button"
                                                                onClick={() => setCurrentPage(page)}
                                                                className={
                                                                    "min-w-[28px] px-2 py-1 border rounded text-xs " +
                                                                    (page === currentPage
                                                                        ? "bg-neutral-900 text-white"
                                                                        : "bg-white text-neutral-800 hover:bg-neutral-100")
                                                                }
                                                            >
                                                                {page}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {/* 🔹 블록 단위 다음: 11, 21, 31 ... 로 점프 */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setCurrentPage((prev) =>
                                                            Math.min(totalPages, blockStart + PAGE_BLOCK) // 예: 1블록 → 11페이지, 11블록 → 21페이지
                                                        )
                                                    }
                                                    disabled={blockEnd === totalPages}
                                                    className="px-2 py-1 border rounded disabled:opacity-40"
                                                >
                                                    다음
                                                </button>
                                            </div>
                                        )}

                                    </>
                                )}

                            </section>

                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConciergeList;
