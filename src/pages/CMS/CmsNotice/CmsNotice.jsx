import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import SortableTable from "../CommonComponents/SortableTable";
import { FiPlus } from "react-icons/fi";



const CmsNotice = ( {type = "admin"} ) => {
    const navigate = useNavigate();
    const location = useLocation();

    // 쿼리/STATE/로컬스토리지 순으로 우선순위
    const qs = useMemo(() => new URLSearchParams(location.search), [location.search]);
    const qsType = qs.get("type");                  // ex) ?type=admin
    const stateType = location.state?.type;         // Link에서 넘긴 state
    const storedType = useMemo(() => localStorage.getItem("cms.type"), []);

    // 1) state.type === 'admin' 우선, 2) ?type=admin 쿼리 허용
    const isAdmin = useMemo(() => {
        return (qsType ?? stateType ?? storedType ?? type) === "admin";
    }, [qsType,  stateType, storedType, type]);

      // STATE로 들어온 경우, URL에 ?type=admin을 꽂아서 새로고침에도 유지
    useEffect(() => {
        if (stateType === "admin" && qsType !== "admin") {
        const p = new URLSearchParams(location.search);
        p.set("type", "admin");
        navigate({ pathname: location.pathname, search: p.toString() }, { replace: true });
        }
    }, [stateType, qsType, navigate, location.pathname, location.search]);

    // 현재 모드 저장(선택 사항: 다음 방문 시 기본값으로 활용)
    useEffect(() => {
        if (isAdmin) localStorage.setItem("cms.type", "admin");
        else localStorage.removeItem("cms.type");
    }, [isAdmin]);

    // ✅ 검색/필터 상태 추가
    const [field, setField] = useState("all");      // all | title | content | writer
    const [keyword, setKeyword] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");
    const [selectedIds, setSelectedIds] = useState(new Set());

    // ✅ fetch 함수 파라미터/쿼리스트링 지원으로 교체
    const fetchNotices = useCallback(async (params = {}) => {
        setLoading(true);
        try {
            // const qs = new URLSearchParams(params).toString();
            // const { data } = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice${qs ? `?${qs}` : ""}`);
            const { data } = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice`,
                {params: {include_hidden: isAdmin, ...params,},}
            );
            setNotices(Array.isArray(data) ? data : []);
            setSelectedIds(new Set());
        } catch (e) {
            setErr("목록을 불러오지 못했습니다.");
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [isAdmin]);

    const tableData = useMemo(() => {
        return (notices || []).map((n) => ({
            id: n.notice_no,
            title: n.notice_title ?? "",
            writer: n.create_user ?? n.writer ?? "admin",
            status: n.notice_post === "Y" ? "Y" : "N",
            created_at: n.updated_at ?? n.created_at,
            views: n.views ?? 0,
            _raw: n, // 원본 보존(행 클릭 시 사용)
        }));
    }, [notices]);

    useEffect(() => {
        fetchNotices();
    }, [fetchNotices]);

    const handleNoticeClick = (notice) => {
        navigate(`/cms/notice/edit/${notice.notice_no}`, {
            state: { notice, type: "admin" }
        });
    };

    // const handleEditClick = (notice) => {
    //     navigate(`/cms/notice/edit/${notice.notice_no}`, {
    //         state: { notice, type: "admin" }
    //     });
    // };

    // const handleDeleteClick = async (notice_no) => {
    //     if (!window.confirm("정말 이 공지사항을 삭제하시겠습니까?")) return;
    //     try {
    //         const res = await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/delete/notice/${notice_no}`);
    //         if (res.data?.success) {
    //             alert("삭제되었습니다.");
    //             fetchNotices();
    //         } else {
    //             alert("삭제에 실패했습니다.");
    //         }
    //     } catch (e) {
    //         console.error(e);
    //         alert("서버 오류로 삭제에 실패했습니다.");
    //     }
    // };

    
    // ✅ 검색/리셋 핸들러 추가
    const handleSearch = () => {
        fetchNotices({
            field,
            keyword,
            start: startDate || "",
            end: endDate || "",
        });
    };

    const handleReset = () => {
        setField("all");
        setKeyword("");
        setStartDate("");
        setEndDate("");
        fetchNotices();
    };
    
    // ✅ 일괄 삭제 핸들러 추가
    const handleBulkDelete = async () => {
        if (!selectedIds.size) {
            alert("삭제할 항목을 선택하세요.");
            return;
        }
        if (!window.confirm(`선택한 ${selectedIds.size}건을 삭제하시겠습니까?`)) return;

        for (const id of selectedIds) {
            try {
                await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/delete/notice/${id}`);
            } catch (e) {
                console.error("삭제 실패:", id, e);
            }
        }
        fetchNotices();
    };

    // ✅ 전체/개별 체크 토글 추가
    const allChecked = useMemo(() => tableData.length > 0 && selectedIds.size === tableData.length,
        [tableData.length, selectedIds]
    );

    const toggleAll = useCallback(() => {
        setSelectedIds((prev) => {
            const shouldUncheck = prev.size === tableData.length;
            return shouldUncheck ? new Set() : new Set(tableData.map(r => r.id));
        });
    }, [tableData]);

    const toggleOne = useCallback((id) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);
    // const allChecked = notices.length > 0 && selectedIds.size === notices.length;

    // const toggleAll = () => {
    //     if (allChecked) setSelectedIds(new Set());
    //     else setSelectedIds(new Set(notices.map((n) => n.notice_no)));
    // };

    // const toggleOne = (id) => {
    //     setSelectedIds((prev) => {
    //         const next = new Set(prev);
    //         if (next.has(id)) next.delete(id);
    //         else next.add(id);
    //         return next;
    //     });
    // };

    const formatDate = useCallback((dateString) => {
    // const formatDate = (dateString) => {
        const d = new Date(dateString);
        if (isNaN(d)) return "";
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${dd}`;
    // };
    }, []);

    const columns = useMemo(() => ([
        {
        key: "_select",
        header: "",                 // 헤더 텍스트 없이
        sortable: false,            // 정렬 비활성
        headerRender: () => (       // 전체 선택 체크박스
            <input
                type="checkbox"
                checked={allChecked}
                onChange={toggleAll}
                className="w-4 h-4"
                aria-label="전체 선택"
            />
        ),
        render: (_v, row) => (
            <input
                type="checkbox"
                checked={selectedIds.has(row.id)}
                onChange={(e) => { e.stopPropagation(); toggleOne(row.id); }}
                onClick={(e) => e.stopPropagation()}
                className="w-4 h-4"
                aria-label="선택"
            />
        ),
    },
        { key: "_rownum", header: "번호", type: "number", sortable: true, render: (_v, _r, index) => index + 1, },
        { key: "title", header: "제목", type: "string", render: (v) => <span className="line-clamp-1">{v}</span> },
        { key: "writer", header: "작성자", type: "string" },
        { key: "status", header: "상태", type: "string" },
        { key: "views", header: "조회수", type: "number" },
        { key: "created_at", header: "등록일", type: "date", render: (v) => formatDate(v) }
    ]), [allChecked, selectedIds, toggleAll, toggleOne, formatDate]);


    const handleCreateClick = () => {
        navigate("/cms/notice/create", { state: { type: "admin" } });
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden">
                <div className="flex">
                    <LeftNav activeKey="notice" />
                    <div className="flex-1 min-w-0 bg-neutral-50/70">
                        <main className="pt-12 flex flex-col p-4 overflow-x-hidden w-full">
                            <section className="p-4 w-full overflow-x-hidden">
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 className="text-xl font-semibold mb-4">공지사항</h2>
                                </div>

                                {err && (
                                    <div className="mb-3 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
                                        {err}
                                    </div>
                                )}

                                {/* 검색/필터 바 */}
                                <div className="rounded-lg bg-neutral-50/70 py-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-m text-neutral-500">검색</span>
                                            <select
                                                value={field}
                                                onChange={(e) => setField(e.target.value)}
                                                className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                                            >
                                                <option value="all">전체</option>
                                                <option value="title">제목</option>
                                                <option value="content">내용</option>
                                                <option value="writer">작성자</option>
                                            </select>
                                            <input
                                                value={keyword}
                                                onChange={(e) => setKeyword(e.target.value)}
                                                type="text"
                                                placeholder="검색어를 입력하세요"
                                                className="h-9 w-52 rounded-md border border-neutral-300 bg-white px-3 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
                                            />
                                        </div>

                                        <div className="hidden h-6 w-px bg-neutral-200 md:block" />

                                        <div className="flex items-center gap-2">
                                            <span className="text-sm text-neutral-500">기간</span>
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                                            />
                                            <span className="text-neutral-400">~</span>
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                                            />
                                        </div>

                                        <div className="ml-auto flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={handleSearch}
                                                className="h-9 px-3 rounded-md bg-[#7864F9] text-white hover:bg-indigo-700 shadow-sm"
                                            >
                                                검색
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleReset}
                                                className="h-9 px-3 rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
                                            >
                                                초기화
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 py-3">
                                    <div className="text-sm text-neutral-600">
                                        총 <span className="text-violet-500">{notices.length} 건</span>
                                    </div>
                                    <div className="ml-auto flex gap-2 py-3">
                                        <button
                                            type="button"
                                            onClick={handleCreateClick}
                                            className="rounded-lg text-sm px-3 py-1.5 bg-[#7864F9]/10 text-[#7864F9] inline-flex items-center"
                                        >
                                            <FiPlus className="mr-1"/>등록
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleBulkDelete}
                                            className="rounded-lg border px-3 py-1.5 text-sm bg-black/10 text-black/50"
                                        >
                                            삭제
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-xl border bg-white overflow-hidden">
                                    {loading ? (
                                        <div className="p-10 text-center text-gray-500">불러오는 중…</div>
                                    ) : notices.length === 0 ? (
                                        <div className="p-10 text-center text-gray-500">공지사항이 없습니다.</div>
                                    ) : (
                                        <SortableTable
                                            data={tableData}
                                            columns={columns}
                                            defaultSort={{ key: "created_at", dir: "desc" }}
                                            rowKey="id"
                                            onRowClick={(row) => handleNoticeClick(row._raw)}
                                            rowClassName={() => "border-t border-gray-100"}
                                        />
                                        // <table className="w-full table-fixed">
                                        //     <colgroup>
                                        //         <col className="w-8" />
                                        //         <col className="w-16" />
                                        //         <col className="w-20" />
                                        //         <col />
                                        //         <col className="w-20" />
                                        //         <col className="w-20" />
                                        //         <col className="w-40" />
                                        //     </colgroup>
                                        //     <thead className="bg-neutral-50 text-sm text-neutral-600">
                                        //         <tr>
                                        //             <th className="px-3 py-2 text-left">
                                        //                 <input type="checkbox" checked={allChecked} onChange={toggleAll} className="w-5 h-5" />
                                        //             </th>
                                        //             <th className="px-3 py-2 text-center">번호</th>
                                        //             <th className="px-3 py-2 text-left">노출여부</th>
                                        //             <th className="px-3 py-2 text-left">제목</th>
                                        //             <th className="px-3 py-2 text-center">조회수</th>
                                        //             <th className="px-3 py-2 text-left">작성자</th>
                                        //             <th className="px-3 py-2 text-left">등록(수정)일시</th>
                                        //         </tr>
                                        //     </thead>
                                        //     <tbody className="divide-y">
                                        //         {notices.map((n, idx) => (
                                        //             <tr
                                        //                 key={n.notice_no}
                                        //                 className="hover:bg-neutral-50"
                                        //             >
                                        //                 <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                                        //                     <input
                                        //                         type="checkbox"
                                        //                         checked={selectedIds.has(n.notice_no)}
                                        //                         onChange={() => toggleOne(n.notice_no)}
                                        //                         onClick={(e) => e.stopPropagation()}
                                        //                         className="w-5 h-5"
                                        //                     />
                                        //                 </td>
                                        //                 <td className="px-3 py-2 text-center">{notices.length - idx}</td>
                                        //                 <td className="px-3 py-2 text-center">{(n.notice_post === "Y") ? "Y" : "N"}</td>
                                        //                 <td className="px-3 py-2 cursor-pointer"
                                        //                 onClick={() => handleNoticeClick(n)}>
                                        //                     <span className="text-blue-600 underline-offset-2 hover:underline truncate inline-block max-w-full">
                                        //                         {n.notice_title}
                                        //                     </span>
                                        //                 </td>
                                        //                 <td className="px-3 py-2 text-center">{n.views ?? 0}</td>
                                        //                 <td className="px-3 py-2 text-left">{n.create_user ?? n.writer ?? "admin"}</td>
                                        //                 <td className="px-3 py-2">{formatDate(n.updated_at ?? n.created_at)}</td>
                                        //             </tr>
                                        //         ))}
                                        //     </tbody>
                                        // </table>
                                        // <ul className="divide-y">
                                        //     {notices.map((n, idx) => (
                                        //         <li
                                        //             key={n.notice_no}
                                        //             className="group p-3 sm:p-4 hover:bg-gray-50 cursor-pointer"
                                        //             onClick={() => handleNoticeClick(n)}
                                        //         >
                                        //             <div className="flex items-start gap-3 sm:gap-4">
                                        //                 <div className="shrink-0 w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-sm text-gray-600">
                                        //                     {idx + 1}
                                        //                 </div>
                                        //                 <div className="min-w-0 flex-1">
                                        //                     <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                                        //                         <span className="underline-offset-2 group-hover:underline text-blue-600">
                                        //                             {n.notice_title}
                                        //                         </span>
                                        //                     </p>
                                        //                     <p className="mt-0.5 text-xs text-gray-500">
                                        //                         작성일: {formatDate(n.created_at)}
                                        //                     </p>
                                        //                 </div>
                                        //                 <div className="shrink-0 flex items-center gap-2">
                                        //                     <button
                                        //                         onClick={(e) => {
                                        //                             e.stopPropagation();
                                        //                             handleEditClick(n);
                                        //                         }}
                                        //                         className="rounded-lg border px-3 py-1.5 text-xs sm:text-sm hover:bg-gray-50 text-blue-600"
                                        //                     >
                                        //                         수정
                                        //                     </button>
                                        //                     <button
                                        //                         onClick={(e) => {
                                        //                             e.stopPropagation();
                                        //                             handleDeleteClick(n.notice_no);
                                        //                         }}
                                        //                         className="rounded-lg border px-3 py-1.5 text-xs sm:text-sm hover:bg-red-50 text-red-600"
                                        //                     >
                                        //                         삭제
                                        //                     </button>
                                        //                 </div>
                                        //             </div>
                                        //         </li>
                                        //     ))}
                                        // </ul>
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
