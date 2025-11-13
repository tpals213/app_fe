// src/pages/Admin/Concierge.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const STATUS_OPTIONS = [
    { value: "", label: "전체" },
    { value: "PENDING", label: "대기" },
    { value: "APPROVED", label: "승인" },
    { value: "REJECTED", label: "반려" },
];

const Concierge = () => {
    const [keyword, setKeyword] = useState("");
    const [status, setStatus] = useState("");
    const [items, setItems] = useState([]);          // 리스트 데이터
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedIds, setSelectedIds] = useState([]); // 체크박스 선택용

    // 공통 요청 함수
    const fetchList = async (override = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                keyword,
                status,
                ...override, // 필요 시 page 등 추가
            };

            const { data } = await axios.get(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/select/concierge/list`,
                { params }
            );

            // data 형식은 백엔드에 맞게 조정
            // 예: { items: [...], total: 123 }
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
        fetchList();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSearch = () => {
        fetchList({ page: 1 });
    };

    const handleReset = () => {
        setKeyword("");
        setStatus("");
        fetchList({ keyword: "", status: "", page: 1 });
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
            fetchList(); // 새로고침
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
        if (v === "APPROVED") return <span className={`${base} bg-emerald-50 text-emerald-700`}>승인</span>;
        if (v === "REJECTED") return <span className={`${base} bg-red-50 text-red-700`}>반려</span>;
        return <span className={`${base} bg-amber-50 text-amber-700`}>대기</span>;
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden mt-6">
                <div className="flex">
                    <div className="flex-1 min-w-0 bg-neutral-50/70">
                        <main className="pt-6 flex flex-col p-4 overflow-x-hidden w-full">
                            {/* 검색 폼 영역 */}
                            <section className="px-4 py-4 w-full overflow-x-hidden border-b border-neutral-200">
                                <h2 className="text-lg font-semibold mb-3">컨시어지 신청 검색</h2>
                                <div className="flex flex-wrap gap-3 items-center">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-neutral-500 mb-1">
                                            키워드 (이름 / 매장명 / 도로명)
                                        </span>
                                        <input
                                            type="text"
                                            value={keyword}
                                            onChange={(e) => setKeyword(e.target.value)}
                                            placeholder="예: 홍길동, 홍길동분식, 서울시 강남구..."
                                            className="w-[280px] rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <span className="text-xs text-neutral-500 mb-1">상태</span>
                                        <select
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value)}
                                            className="w-[140px] rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                        >
                                            {STATUS_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex gap-2 mt-6 sm:mt-5">
                                        <button
                                            type="button"
                                            onClick={handleSearch}
                                            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                                        >
                                            검색
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleReset}
                                            className="px-4 py-2 rounded-lg border border-neutral-300 text-sm text-neutral-700 hover:bg-neutral-100"
                                        >
                                            초기화
                                        </button>
                                    </div>
                                </div>
                            </section>

                            {/* 버튼 영역 */}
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
                                    <table className="min-w-full text-sm border-t border-neutral-200">
                                        <thead className="bg-neutral-50">
                                            <tr>
                                                <th className="w-10 px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    <input
                                                        type="checkbox"
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedIds(items.map((item) => item.id));
                                                            } else {
                                                                setSelectedIds([]);
                                                            }
                                                        }}
                                                        checked={
                                                            items.length > 0 &&
                                                            selectedIds.length === items.length
                                                        }
                                                    />
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    신청일
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    이름
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    전화
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    매장명
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    도로명 주소
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    메뉴
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    이미지
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    상태
                                                </th>
                                                <th className="px-2 py-2 text-left text-xs font-medium text-neutral-500">
                                                    액션
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-100">
                                            {items.map((item) => (
                                                <tr key={item.id} className="hover:bg-neutral-50/80">
                                                    <td className="px-2 py-2 align-top">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedIds.includes(item.id)}
                                                            onChange={() => toggleSelect(item.id)}
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2 align-top text-xs text-neutral-500">
                                                        {item.created_at || "-"}
                                                    </td>
                                                    <td className="px-2 py-2 align-top">
                                                        <div className="text-sm text-neutral-900">
                                                            {item.user_name}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 align-top text-xs text-neutral-700">
                                                        {item.phone}
                                                    </td>
                                                    <td className="px-2 py-2 align-top text-sm text-neutral-900">
                                                        {item.store_name}
                                                    </td>
                                                    <td className="px-2 py-2 align-top text-xs text-neutral-700">
                                                        {item.road_name}
                                                    </td>
                                                    <td className="px-2 py-2 align-top text-xs text-neutral-700">
                                                        {[item.menu_1, item.menu_2, item.menu_3]
                                                            .filter(Boolean)
                                                            .join(" / ") || "-"}
                                                    </td>
                                                    <td className="px-2 py-2 align-top text-xs text-neutral-700">
                                                        {item.image_count ?? "-"}
                                                    </td>
                                                    <td className="px-2 py-2 align-top">
                                                        {renderStatusBadge(item.status)}
                                                    </td>
                                                    <td className="px-2 py-2 align-top">
                                                        <button
                                                            type="button"
                                                            className="px-2 py-1 rounded border border-neutral-300 text-xs text-neutral-700 hover:bg-neutral-100"
                                                            onClick={() => {
                                                                // 상세 보기 로직 (모달/새 페이지 등)
                                                                // 예: navigate(`/admin/concierge/${item.id}`);
                                                                console.log("detail click:", item.id);
                                                            }}
                                                        >
                                                            상세
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </section>
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Concierge;
