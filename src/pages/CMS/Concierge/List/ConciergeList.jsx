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

    const handleApproveSelected = async () => {
        if (selectedIds.length === 0) {
            alert("승인할 신청을 선택해 주세요.");
            return;
        }

        if (!window.confirm(`${selectedIds.length}건을 승인 처리하시겠습니까?`)) return;

        try {
            setLoading(true);
            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/admin/concierge/approve`,
                { ids: selectedIds }
            );
            alert("승인 처리가 완료되었습니다.");
            setSelectedIds([]);

            // ✅ 마지막 검색 조건 유지한 채로 재조회
            fetchList();
        } catch (err) {
            console.error("[admin/concierge/approve] error:", err);
            alert(
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "승인 처리 중 오류가 발생했습니다."
            );
        } finally {
            setLoading(false);
        }
    };

    const renderStatusBadge = (v) => {
        const base = "inline-flex items-center px-2 py-1 rounded-full text-xs";
        if (v === "APPROVED")
            return <span className={`${base} bg-emerald-50 text-emerald-700`}>승인</span>;
        if (v === "REJECTED")
            return <span className={`${base} bg-red-50 text-red-700`}>반려</span>;
        return <span className={`${base} bg-amber-50 text-amber-700`}>대기</span>;
    };


    const columns = useMemo(
        () => [
            // 0. 체크박스(전체 선택 포함)
            {
                key: "_select",
                headerRender: () => (
                    <input
                        type="checkbox"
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
                render: (v) => {
                    if (!v) return "-";

                    // 1) "YYYY-MM-DDTHH:mm:ss" / "YYYY-MM-DD HH:mm:ss" 형태를 직접 파싱 (UTC 기준)
                    let kstDate = null;

                    if (typeof v === "string") {
                        const m = v.match(
                            /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/
                        );
                        if (m) {
                            const [, year, month, day, hour, minute, second] = m;
                            // 여기서는 "DB 값이 UTC"라고 보고 UTC 기준 Date 생성
                            const utcMs = Date.UTC(
                                Number(year),
                                Number(month) - 1,
                                Number(day),
                                Number(hour),
                                Number(minute),
                                Number(second || 0)
                            );

                            // ✅ UTC + 9시간 → KST
                            kstDate = new Date(utcMs + 9 * 60 * 60 * 1000);
                        }
                    }

                    // 파싱 실패하면 마지막으로 fallback
                    if (!kstDate) {
                        const d = new Date(v);
                        if (Number.isNaN(d.getTime())) return v;
                        kstDate = new Date(d.getTime() + 9 * 60 * 60 * 1000);
                    }

                    const yyyy = kstDate.getUTCFullYear();
                    const mm = String(kstDate.getUTCMonth() + 1).padStart(2, "0");
                    const dd = String(kstDate.getUTCDate()).padStart(2, "0");
                    const hh = String(kstDate.getUTCHours()).padStart(2, "0");
                    const mi = String(kstDate.getUTCMinutes()).padStart(2, "0");

                    // 👉 "2025-11-18 09:05" 이런 형식
                    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
                },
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
                    [row.menu_1, row.menu_2, row.menu_3].filter(Boolean).join(" / ") ||
                    "-",
            },

            // 7. 이미지 수
            {
                key: "image_count",
                header: "이미지",
                type: "number",
                sortable: false,
                cellClassName: "text-sm text-neutral-700 align-top",
                render: (v) => v ?? "-",
            },

            // 8. 상태
            {
                key: "status",
                header: "상태",
                sortable: false,
                cellClassName: "align-top",
                render: (v) => renderStatusBadge(v),
            },

            // 9. 액션
            {
                key: "_actions",
                header: "액션",
                sortable: false,
                cellClassName: "align-top",
                render: (_v, row) => (
                    <button
                        type="button"
                        className="px-2 py-1 rounded border border-neutral-300 text-xs text-neutral-700 hover:bg-neutral-100"
                        onClick={(e) => {
                            e.stopPropagation(); // 🔹 행 onClick 막기
                            navigate(`/concierge/${row.id}`);
                        }}
                    >
                        상세
                    </button>
                ),
            },
        ],
        [items, selectedIds, toggleSelect] // ✅ 의존성
    );


    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow  mt-6">
                <div className="flex">
                    <div className="flex-1 min-w-0 bg-neutral-50/70">
                        <main className="pt-6 flex flex-col p-4  w-full">
                            {/* 검색 폼 영역 */}
                            <ConciergeSearchBar onSearch={handleSearchFilters} />


                            <section className="px-4 py-3 w-full overflow-x-hidden flex justify-between items-center">
                                <div className="text-xs text-neutral-500">
                                    총 <span className="font-semibold">{items.length}</span>건
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={handleApproveSelected}
                                        className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                                    >
                                        선택 승인
                                    </button>
                                </div>
                            </section>


                            {/* 리스트 영역 */}
                            <section className="px-4 pb-4 w-full overflow-x-auto">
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
                                    <SortableTable
                                        data={items}
                                        columns={columns}
                                        rowKey="id"
                                        tableClassName="min-w-full text-sm border-t border-neutral-200"
                                        headClassName="bg-neutral-50"
                                        bodyClassName="divide-y divide-neutral-100"
                                        bodyCellClassName="whitespace-nowrap" // 이미 기본값이지만 명시해둬도 OK
                                        striped
                                    />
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
