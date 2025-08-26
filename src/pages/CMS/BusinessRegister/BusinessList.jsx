import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";
import BusinessFilters from "./Components/BusinessFilters";
import BusinessItemCard from "./Components/BusinessItemCard";
import RejectModal from "./Components/RejectModal";

const API = process.env.REACT_APP_FASTAPI_ADS_URL;

const fmtBytes = (bytes) => {
    if (!Number.isFinite(bytes)) return "-";
    const units = ["B", "KB", "MB", "GB", "TB"];
    let v = bytes, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return `${v.toFixed(2)} ${units[i]}`;
};

const BusinessList = () => {
    const [userId, setUserId] = useState("");
    const [status, setStatus] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    const [actionLoading, setActionLoading] = useState(false);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejectNotes, setRejectNotes] = useState("");

    const maxPage = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

    // ✅ fetchList를 useCallback으로 메모이즈 & 외부에서도 호출 가능
    const fetchList = useCallback(async () => {
        try {
            setLoading(true);
            setErr("");
            const params = { page, page_size: pageSize };
            if (userId.trim()) params.user_id = userId.trim();
            if (status) params.status = status;
            if (dateFrom) params.date_from = dateFrom;
            if (dateTo) params.date_to = dateTo;

            const { data } = await axios.get(`${API}/cms/verification/list`, { params });
            if (data?.ok) {
                setItems(data.items || []);
                setTotal(data.total ?? 0);
            } else {
                setErr("목록을 불러오지 못했습니다.");
            }
        } catch (e) {
            setErr(e?.response?.data?.detail || e.message || "오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    }, [ page, pageSize, userId, status, dateFrom, dateTo]);

    // ✅ deps에 fetchList만 넣으면 ESLint 경고 X
    useEffect(() => {
        fetchList();
    }, [fetchList]);

    // 검색/초기화는 상태만 바꿈 → useEffect가 자동 재조회
    const onSearch = (e) => {
        e.preventDefault();
        setPage(1);
        // fetchList 호출 필요 없음 (필터 값이 이미 state에 반영되어 있고 useEffect가 동작)
    };
    const onReset = () => {
        setUserId("");
        setStatus("");
        setDateFrom("");
        setDateTo("");
        setPage(1);
    };

    const onApprove = async (id) => {
        try {
            setActionLoading(true);
            await axios.post(`${API}/cms/verification/${id}/approve`);
            await fetchList();
        } catch (e) {
            alert(e?.response?.data?.detail || e.message || "승인 처리 중 오류");
        } finally {
            setActionLoading(false);
        }
    };

    const openReject = (item) => {
        setRejectTarget(item);
        setRejectNotes(item?.notes || "");
    };
    const onRejectConfirm = async () => {
        if (!rejectTarget) return;
        try {
            setActionLoading(true);
            await axios.post(`${API}/cms/verification/${rejectTarget.id}/reject`, { notes: rejectNotes });
            setRejectTarget(null);
            setRejectNotes("");
            await fetchList();
        } catch (e) {
            alert(e?.response?.data?.detail || e.message || "반려 처리 중 오류");
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto w-full bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
                <div className="flex">
                    <LeftNav activeKey="business-list" />
                    <div className="flex-1 min-w-0">
                        <TopHeader activeKey="links" />
                        <main className="flex flex-col gap-4 p-4 overflow-x-hidden w-full">
                            <section className="p-4">
                                <h2 className="text-xl font-semibold mb-4">사업자등록증 제출 현황</h2>

                                <BusinessFilters
                                    userId={userId} setUserId={setUserId}
                                    status={status} setStatus={setStatus}
                                    dateFrom={dateFrom} setDateFrom={setDateFrom}
                                    dateTo={dateTo} setDateTo={setDateTo}
                                    pageSize={pageSize} setPageSize={setPageSize} setPage={setPage}
                                    onSearch={onSearch} onReset={onReset}
                                    total={total}
                                />

                                {loading && <p className="text-sm text-gray-500">불러오는 중...</p>}
                                {err && <p className="text-sm text-red-500">{err}</p>}
                                {!loading && !err && items.length === 0 && <p className="text-sm text-gray-500">데이터가 없습니다.</p>}

                                {!loading && !err && items.length > 0 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                        {items.map((it) => (
                                            <BusinessItemCard
                                                key={it.id}
                                                item={it}
                                                apiBase={API}
                                                fmtBytes={fmtBytes}
                                                onApprove={onApprove}
                                                onReject={() => openReject(it)}
                                            />
                                        ))}
                                    </div>
                                )}

                                {!loading && !err && maxPage > 1 && (
                                    <div className="mt-4 flex items-center justify-center gap-2">
                                        <button className="px-3 py-1 border rounded disabled:opacity-40"
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page <= 1}>이전</button>
                                        <span className="text-sm text-gray-700">{page} / {maxPage}</span>
                                        <button className="px-3 py-1 border rounded disabled:opacity-40"
                                            onClick={() => setPage(p => Math.min(maxPage, p + 1))}
                                            disabled={page >= maxPage}>다음</button>
                                    </div>
                                )}
                            </section>
                        </main>
                    </div>
                </div>
            </div>

            <RejectModal
                open={!!rejectTarget}
                filename={rejectTarget?.original_filename}
                notes={rejectNotes}
                setNotes={setRejectNotes}
                onClose={() => { setRejectTarget(null); setRejectNotes(""); }}
                onConfirm={onRejectConfirm}
                loading={actionLoading}
            />
        </div>
    );
};

export default BusinessList;
