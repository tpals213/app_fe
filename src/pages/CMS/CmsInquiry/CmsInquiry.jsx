import React, { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import SortableTable from "../CommonComponents/SortableTable";
import { SlMagnifier } from "react-icons/sl";

const PAGE_SIZE = 10;
const API = process.env.REACT_APP_FASTAPI_ADS_URL;

const CmsInquiry = ({ type  = "admin" }) => {
    const isAdmin = type === "admin";
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // 검색/필터/페이지
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("All"); // All | pending | answered
    const [page, setPage] = useState(1);

    // 상세 패널(우측) 상태
    const [openDetail, setOpenDetail] = useState(false);
    const [current, setCurrent] = useState(null); // 정규화된 단일 문의
    const [answerText, setAnswerText] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // 데이터 불러오기
    const fetchInquiries = useCallback(async () => {
        setLoading(true);
        setErrorMsg("");
        try {
            const url = `${API}/help/`;
            const res = await axios.get(url, {
                params: { limit: 200, offset: 0 },
                headers: { Accept: "application/json" },
                timeout: 15000,
                withCredentials: false,
                validateStatus: () => true
            });

            const ct = res.headers?.["content-type"] || "";
            const looksHtml = typeof res.data === "string" || ct.includes("text/html");

            if (res.status >= 200 && res.status < 300 && !looksHtml && Array.isArray(res.data)) {
                setList(res.data.map(normalizeInquiry));
                return;
            }

            console.error("[CmsInquiry] Unexpected response", {
                status: res.status,
                contentType: ct,
                sample: String(res.data).slice(0, 120)
            });
            setErrorMsg("목록을 불러오지 못했습니다. (응답이 JSON이 아님)");
            setList([]);
        } catch (err) {
            console.error("[CmsInquiry] fetch error:", err);
            if (err.code === "ECONNABORTED") {
                setErrorMsg("요청이 시간 초과되었습니다.");
            } else if (err.message?.includes("Network Error")) {
                setErrorMsg("네트워크 오류가 발생했습니다. 서버 접근이 차단되었을 수 있습니다.");
            } else {
                setErrorMsg("목록을 불러오지 못했습니다.");
            }
            setList([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInquiries();
    }, [fetchInquiries]);

    // 정규화 유틸(백엔드 필드명이 조금 달라도 견딤)
    const normalizeInquiry = (raw) => {
        const id =
            raw.id ?? raw.help_id ?? raw.inquiry_id ?? raw.ticket_id ?? raw.uuid;
        const category =
            raw.category ?? raw.category_name ?? raw.type ?? "미분류";
        const name = raw.name ?? raw.user_name ?? "";
        const email = raw.email ?? "";
        const phone = raw.phone ?? "";
        const contentRaw = String(raw.content ?? raw.message ?? raw.body ?? "");
        let title = raw.title ?? raw.subject ?? "";
        let content = contentRaw;                 // 상세용 전체 본문
        let content_preview = contentRaw;         // 목록 미리보기

        if (!title) {
            const trimmed = contentRaw.replace(/\r\n/g, "\n").trimStart();
            const [firstLine, ...rest] = trimmed.split("\n");
            title = (firstLine || "").slice(0, 30) || "(제목 없음)";
            content_preview = rest.join("\n").trimStart() || "";
        }
        const created_at =
            raw.created_at ?? raw.createdAt ?? raw.inserted_at ?? raw.created ?? null;
        const answer = raw.answer ?? raw.reply ?? "";
        const answered_at = raw.answered_at ?? raw.reply_at ?? null;
        const status =
            raw.status ?? (answer && String(answer).trim() ? "answered" : "pending");
        // 첨부 처리: 배열 또는 file1_url, file2_url...
        const fromArray = Array.isArray(raw.attachments) ? raw.attachments : [];
        const fromKeys = ["attachment1", "attachment2", "attachment3"]
            .map((k) => raw[k])
            .filter(Boolean)
            .map((url) => ({
                url,
                filename: String(url).split("/").pop(),
            }));
        const attachments = [...fromArray, ...fromKeys].map((a, i) => ({
            url: a.url ?? a,
            filename: a.filename ?? (String(a.url ?? a).split("/").pop() || `file_${i + 1}`),
        }));
        
        return {
            id,
            category,
            name,
            email,
            phone,
            title,
            content,
            content_preview,
            created_at,
            status,
            answer,
            answered_at,
            attachments,
            _raw: raw,
        };
    };

    // 필터 + 검색
    const filteredList = useMemo(() => {
        const q = searchText.trim().toLowerCase();
        return list.filter((x) => {
            const okStatus = statusFilter === "All" ? true : x.status === statusFilter;
            if (!okStatus) return false;
            if (!q) return true;
            const hay = `${x.category} ${x.name} ${x.email} ${x.phone} ${x.title} ${x.content}`.toLowerCase();
            return hay.includes(q);
        });
    }, [list, searchText, statusFilter]);

    // 페이지네이션
    const totalPages = Math.max(1, Math.ceil(filteredList.length / PAGE_SIZE));
    const pagedList = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return filteredList.slice(start, start + PAGE_SIZE);
    }, [filteredList, page]);

    // 각 행에 전역(필터 기준) 역순 번호 주입
    const tableData = useMemo(() => {
        const base = (page - 1) * PAGE_SIZE;
        return pagedList.map((row, idx) => ({
            ...row,
            rowNo: filteredList.length - (base + idx),
        }));
    }, [pagedList, filteredList.length, page]);

    useEffect(() => {
        setPage(1);
    }, [searchText, statusFilter]);

    // 행 클릭 → 상세 열기
    const openRow = async (row) => {
        setOpenDetail(true);
        setCurrent(row);
        setAnswerText(row.answer || "");
        try {
            const res = await axios.get(`${API}/help/${row.id}`, {
                headers: { Accept: "application/json" },
                timeout: 15000,
                validateStatus: () => true
            });
            const ct = res.headers?.["content-type"] || "";
            const looksHtml = typeof res.data === "string" || ct.includes("text/html");
            if (res.status >= 200 && res.status < 300 && !looksHtml) {
                const detailed = normalizeInquiry(res.data);
                setCurrent(detailed);
                setAnswerText(detailed.answer || "");
            } else {
                console.error("[CmsInquiry] detail unexpected response", res.status, res.data);
            }
        } catch (err) {
            console.error("[CmsInquiry] openRow detail fetch error:", err);
        }
    };

    // (임시) 답변 등록/수정은 관리자 기능이므로 비활성화
    // 필요한 경우 주석 해제하고 API 절대주소 사용:
    const submitAnswer = async () => {
        if (!isAdmin || !current) return; // 관리자 외 작성/수정 금지
        try {
            setSubmitting(true);
            const url = `${API}/help/${current.id}/status`;
            const res = await axios.patch(
                url,
                { status: "answered", answer: answerText },
                { headers: { "Content-Type": "application/json", Accept: "application/json" }, timeout: 15000 }
            );
            if (res.status < 200 || res.status >= 300) {
                alert("답변 저장 실패(서버 응답 오류).");
                return;
            }
            // 저장 직후 상세 재조회
            let updated = null;
            try {
                const res2 = await axios.get(`${API}/help/${current.id}`, {
                    headers: { Accept: "application/json" },
                    timeout: 15000,
                    validateStatus: () => true
                });
                const ct2 = res2.headers?.["content-type"] || "";
                const looksHtml2 = typeof res2.data === "string" || ct2.includes("text/html");
                if (res2.status >= 200 && res2.status < 300 && !looksHtml2) {
                    updated = normalizeInquiry(res2.data);
                }
            } catch (e) {
                console.error("[CmsInquiry] refetch after patch error:", e);
            }
            if (!updated) {
                updated = normalizeInquiry({
                    ...(current._raw || {}),
                    answer: answerText,
                    status: "answered",
                    answered_at: new Date().toISOString()
                });
            }
            // const updated = normalizeInquiry({
            //     ...(current._raw || {}),
            //     answer: answerText,
            //     status: "answered",
            //     answered_at: new Date().toISOString(),
            // });
            setCurrent(updated);
            setList((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
            alert("답변이 저장되었습니다.");
        } catch (err) {
            // console.error("[CmsInquiry] submitAnswer error:", err);
            alert("답변 저장에 실패했습니다. (콘솔을 확인하세요)");
        } finally {
            setSubmitting(false);
        }
    };

    // 날짜 포맷
    const formatDate = useCallback((d) => {
        if (!d) return "-";
        const dt = typeof d === "string" ? new Date(d) : d;
        if (Number.isNaN(dt.getTime())) return "-";
        const y = dt.getFullYear();
        const m = String(dt.getMonth() + 1).padStart(2, "0");
        const day = String(dt.getDate()).padStart(2, "0");
        const hh = String(dt.getHours()).padStart(2, "0");
        const mm = String(dt.getMinutes()).padStart(2, "0");
        return `${y}-${m}-${day} ${hh}:${mm}`;
    }, []);

    const columns = useMemo(() => ([
        { key: "rowNo", header: "번호", type: "number" },
        { key: "status", header: "처리상태", type: "string", render: (v) => (
            <span
                className={
                    "inline-flex items-center rounded-xl px-3 py-1 text-xs " +
                    (v === "answered" ? "bg-gray-100 text-gray-700" : "bg-violet-500/10 text-violet-500")
                }
            >
                {v === "answered" ? "완료" : "대기"}
            </span>
        )},
        { key: "category", header: "문의 종류", type: "string" },
        { key: "title", header: "내용", type: "string", render: (v) => (
            <div className="text-[#008CFF] underline font-medium line-clamp-1" title={v}>{v}</div>
        )},
        { key: "name", header: "이름", type: "string" },
        { key: "created_at", header: "접수일", type: "date", render: (v) => formatDate(v) },
    ]), [formatDate]);

    const goPrev = () => setPage((p) => Math.max(1, p - 1));
    const goNext = () => setPage((p) => Math.min(totalPages, p + 1));

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
                <div className="flex">
                    {/* Left Nav */}
                    <LeftNav activeKey="inquiry" />

                    {/* Right content */}
                    <div className="flex-1 min-w-0 bg-neutral-50/70">

                        <main className="pt-12 flex flex-col gap-4 p-4 overflow-x-hidden w-full">
                            <section className="p-4">
                                <div className="flex justify-between items-center pb-4">
                                    <h2 className="text-xl font-semibold mb-3">1:1 문의</h2>
                                </div>

                                {/* 에러 표시 */}
                                {errorMsg && (
                                    <div className="mb-3 rounded-lg bg-red-50 text-red-700 px-3 py-2 text-sm">
                                        {errorMsg}
                                    </div>
                                )}

                                {/* 검색 + 필터 */}
                                <div className="flex items-center justify-between mb-4 gap-3">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                            placeholder="검색어 (이름, 이메일, 연락처, 내용)"
                                            className="w-[28vw] h-10 px-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none text-xl">
                                            <SlMagnifier />
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {["All", "pending", "answered"].map((s) => (
                                            <button
                                                key={s}
                                                onClick={() => setStatusFilter(s)}
                                                className={`px-3 py-1.5 rounded-full border text-sm transition ${
                                                    statusFilter === s
                                                        ? "bg-blue-600 text-white border-blue-600"
                                                        : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200"
                                                }`}
                                            >
                                                {s === "All" ? "전체" : s === "pending" ? "대기" : "완료"}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 테이블 */}
                                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                                        {loading ? (
                                            <div className="px-4 py-10 text-center text-gray-500">불러오는 중…</div>
                                        ) : tableData.length === 0 ? (
                                            <div className="px-4 py-10 text-center text-gray-500">문의가 없습니다.</div>
                                        ) : (
                                            <SortableTable
                                                data={tableData}
                                                columns={columns}
                                                defaultSort={{ key: "created_at", dir: "desc" }}
                                                rowKey="id"
                                                onRowClick={openRow}
                                                rowClassName={() => "border-t border-gray-100"}
                                            />
                                        )}
                                    </div>
                                    {/* <table className="w-full table-auto">
                                        <colgroup>
                                            <col className="w-20" />
                                            <col className="w-24" />
                                            <col className="w-40" />
                                            <col />
                                            <col className="w-24" />
                                            <col className="w-40" />
                                        </colgroup>

                                        <thead className="bg-gray-50 text-gray-600 text-sm">
                                            <tr>
                                                <th className="text-center font-medium px-4 py-3">번호</th>
                                                <th className="text-center font-medium px-4 py-3">처리상태</th>
                                                <th className="text-left font-medium px-4 py-3">문의 종류</th>
                                                <th className="text-left font-medium px-4 py-3">내용</th>
                                                <th className="text-left font-medium px-4 py-3">이름</th>
                                                <th className="text-center font-medium px-4 py-3">접수일</th>
                                            </tr>
                                        </thead>

                                        <tbody className="text-sm text-gray-700">
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                                                        불러오는 중…
                                                    </td>
                                                </tr>
                                            ) : pagedList.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                                                        문의가 없습니다.
                                                    </td>
                                                </tr>
                                            ) : (
                                                pagedList.map((row, index) => (
                                                    <tr
                                                        key={row.id}
                                                        className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                                                        onClick={() => openRow(row)}
                                                        onKeyDown={(e) =>
                                                            (e.key === "Enter" || e.key === " ") && openRow(row)
                                                        }
                                                        tabIndex={0}
                                                        role="button"
                                                    >
                                                        <td className="px-4 py-3 text-center align-top">
                                                            <span className="inline-flex items-center text-xs text-gray-700">
                                                                {pagedList.length - index}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-center align-top">
                                                            <span
                                                                className={`inline-flex items-center rounded-xl px-3 py-1 text-xs ${
                                                                    row.status === "answered"
                                                                        ? "bg-gray-100 text-gray-700"
                                                                        : "bg-violet-500/10 text-violet-500"
                                                                }`}
                                                            >
                                                                {row.status === "answered" ? "완료" : "대기"}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-left align-top">
                                                            <span className="inline-flex items-center text-xs text-gray-700">
                                                                {row.category}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 align-top">
                                                            <div className="text-[#008CFF] underline font-medium line-clamp-1" title={row.title}>
                                                                {row.title}
                                                            </div>
                                                            {/* <div className="text-gray-600 line-clamp-2 whitespace-pre-line">
                                                                {row.content_preview || row.content}
                                                            </div>
                                                            <div className="text-xs text-gray-400 pt-1">
                                                                {row.name} · {row.email} {row.phone ? `· ${row.phone}` : ""}
                                                            </div> */}
                                                        {/* </td>
                                                        <td className="px-4 py-3 text-left align-top text-gray-500">
                                                            {row.name}
                                                        </td>
                                                        <td className="px-4 py-3 text-center align-top text-gray-500">
                                                            {formatDate(row.created_at)}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table> */}
                                </div>

                                {/* 페이지네이션 */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-center gap-2 mt-4">
                                        <button
                                            className="px-2 py-1 text-sm rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50"
                                            onClick={goPrev}
                                            disabled={page === 1}
                                        >
                                            이전
                                        </button>
                                        {Array.from({ length: totalPages }).map((_, i) => (
                                            <button
                                                key={i}
                                                className={`w-8 h-8 rounded-lg text-sm border transition ${
                                                    page === i + 1
                                                        ? "bg-blue-600 text-white border-blue-600"
                                                        : "border-gray-200 hover:bg-gray-100"
                                                }`}
                                                onClick={() => setPage(i + 1)}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                        <button
                                            className="px-2 py-1 text-sm rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50"
                                            onClick={goNext}
                                            disabled={page === totalPages}
                                        >
                                            다음
                                        </button>
                                    </div>
                                )}
                            </section>
                        </main>
                    </div>

                    {/* 우측 상세 패널 */}
                    {openDetail && current && (
                        <div className="w-[40rem] max-w-[90vw] border-l bg-neutral-50 h-[calc(100vh-2rem)] mt-4 mr-4 rounded-xl shadow-xl fixed right-0 top-0 overflow-hidden flex flex-col">
                            <div className="flex items-center justify-between px-4 py-3 border-b">
                                <h3 className="text-2xl font-extrabold">1:1 문의 {">"} 상세</h3>
                                <button
                                    onClick={() => setOpenDetail(false)}
                                    className="px-3 py-1.5 rounded-md border hover:bg-gray-50"
                                >
                                    닫기
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                <div className="text-lg text-black font-extrabold">회원 기본 정보</div>
                                <div className="border rounded-lg overflow-hidden">
                                    <table className="w-full table-fixed text-sm border-collapse">
                                        <colgroup>
                                            <col className="w-28 md:w-32" />
                                            <col />
                                            <col className="w-28 md:w-32" />
                                            <col />
                                        </colgroup>
                                        <tbody className="divide-y divide-gray-200">
                                            <tr>
                                                <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-2">
                                                    이름
                                                </th>
                                                <td className="px-4 py-2 border-l bg-white border-gray-200">
                                                    {current.name || "-"}
                                                </td>
                                                <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-2 border-l border-gray-200">
                                                    이메일
                                                </th>
                                                <td className="px-4 py-2 border-l bg-white border-gray-200 break-all">
                                                    {current.email || "-"}
                                                </td>
                                            </tr>
                                            <tr className="border-gray-200">
                                                <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-2">
                                                    휴대폰 번호
                                                </th>
                                                <td className="px-4 py-2 bg-white border-l border-gray-200">
                                                    {current.phone || "-"}
                                                </td>
                                                <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-2 border-l border-gray-200">
                                                    등록일시
                                                </th>
                                                <td className="px-4 py-2 bg-white border-l border-gray-200">
                                                    {formatDate(current.created_at)}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                {/* 내용 */}
                                <div className="text-lg text-black font-extrabold mb-1">문의 내용</div>
                                <table className="ring-2 rounded-md ring-gray-200 border-gray-200 border-collapse bg-white">
                                    <tr className="border-b border-gray-200">
                                        <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-3 whitespace-nowrap border-r border-gray-200">
                                            문의 종류
                                        </th>
                                        <td className="px-4 py-2 w-full bg-white text-gray-800 border-r border-gray-200">
                                            {current.category || "-"}
                                        </td>
                                    </tr>
                                    <tr className="border-b border-gray-200">
                                        <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-3 whitespace-nowrap border-r border-gray-200 align-top">
                                            내용
                                        </th>
                                        <td colSpan={3} className="p-4">
                                            <div className="rounded-lg border border-gray-200 bg-white p-4 min-h-[12rem] whitespace-pre-line break-words">
                                                {current.content || "-"}
                                            </div>
                                        </td>
                                    </tr>
                                    {/* 첨부 */}
                                    <tr className="border-b border-gray-200">
                                        <th scope="row" className="bg-gray-50 text-gray-500 font-medium text-left px-4 py-3 whitespace-nowrap border-r border-gray-200 align-top">
                                            첨부 파일
                                        </th>
                                        <td colSpan={3} className="px-4 py-3">
                                            {current.attachments?.length ? (
                                                <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                    {current.attachments.map((a, i) => (
                                                        <a
                                                            key={i}
                                                            href={a.url}
                                                            target="_blank"
                                                            rel="noreferrer noopener"
                                                            className="text-blue-600 hover:underline break-all"
                                                        >
                                                            {a.filename}
                                                        </a>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">첨부 없음</span>
                                            )}
                                        </td>
                                    </tr>
                                </table>

                                {/* 관리자 답변 UI (임시 비활성화) */}
                                {isAdmin ? (                 
                                    <div className="border-t">
                                        <div className="text-2xl text-black font-extrabold pt-2">답변</div>
                                        <div className="grid grid-cols-12 gap-4 pt-3">
                                            <div className="col-span-12 md:col-span-4">
                                                <label className="block text-m text-gray-500 pt-1">등록(수정)자</label>
                                                <div className="w-full h-9 px-3 flex items-center rounded-md border border-gray-200 bg-white text-gray-500">
                                                    {isAdmin ? "Admin" : (current.name || "-")}
                                                </div>
                                            </div>
                                            
                                            <div className="col-span-12 md:col-span-4">
                                                <label className="block text-m text-gray-500 pt-1">등록(수정)일시</label>
                                                <div className="w-full h-9 px-3 flex items-center rounded-md border border-gray-200 bg-white text-gray-500">
                                                    {current.answered_at ? formatDate(current.answered_at) : formatDate(new Date())}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-lg text-black font-extrabold pt-6">답변 내용</div>                                    
                                        <textarea
                                            className="w-full h-40 px-3 py-2 border rounded-lg"
                                            value={answerText}
                                            onChange={(e) => setAnswerText(e.target.value)}
                                            placeholder="고객에게 전달될 답변을 작성하세요."
                                        />
                                        <div className="flex justify-end gap-2 pt-2">
                                            <button
                                                className="px-4 h-10 rounded-lg border hover:bg-gray-50"
                                                onClick={() => setAnswerText(current.answer || "")}
                                                disabled={submitting}
                                            >
                                                원래대로
                                            </button>
                                            <button
                                                className="px-4 h-10 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                                                onClick={submitAnswer}
                                                disabled={submitting || !answerText.trim()}
                                            >
                                                {submitting ? "저장 중..." : "답변 등록"}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border-t">
                                        <div className="text-sm text-gray-500 mb-2">답변</div>
                                        <div className="whitespace-pre-line min-h-[4rem]">
                                            {current.answer?.trim() ? current.answer : "아직 답변이 준비되지 않았습니다."}
                                        </div>
                                    </div>
                                )}
                            </div>
                        
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CmsInquiry;
