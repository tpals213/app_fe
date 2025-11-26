// src/pages/Admin/ConciergeHistory.jsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import ConciergeSearchBar from "../../Concierge/List/components/ConciergeSearchBar";

const ConciergeHistory = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const lastFiltersRef = useRef({});

    const UPLOAD_BASE_URL = "https://wizmarket.ai/uploads/";

    // 날짜 포맷 (KST 기준)
    const formatDateTime = (iso) => {
        if (!iso) return "-";
        try {
            const d = new Date(iso); // UTC라고 가정
            const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);

            const yyyy = kst.getFullYear();
            const mm = String(kst.getMonth() + 1).padStart(2, "0");
            const dd = String(kst.getDate()).padStart(2, "0");
            const hh = String(kst.getHours()).padStart(2, "0");
            const mi = String(kst.getMinutes()).padStart(2, "0");

            return `${yyyy}.${mm}.${dd} ${hh}:${mi}`;
        } catch (e) {
            return iso;
        }
    };

    // 리스트 조회
    const fetchList = async (override = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                ...lastFiltersRef.current,
                ...override,
            };

            const { data } = await axios.get(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/select/concierge/history/list`,
                { params }
            );
            setItems(data.items || []);
            console.log(data.items)
        } catch (err) {
            console.error("[admin/concierge/history/list] error:", err);
            setError(
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "컨시어지 히스토리 조회 중 오류가 발생했습니다."
            );
        } finally {
            setLoading(false);
        }
    };

    // 최초 로딩
    useEffect(() => {
        fetchList();
    }, []);

    // 검색 필터 적용
    const handleSearchFilters = (filters) => {
        lastFiltersRef.current = filters || {};
        fetchList(filters);
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow mt-6">
                <div className="flex">
                    <div className="flex-1 min-w-0 bg-neutral-50/70">
                        <main className="pt-6 flex flex-col p-4 w-full">
                            <ConciergeSearchBar
                                title="컨시어지 히스토리"
                                onSearch={handleSearchFilters}
                                fetchList={fetchList}
                            />

                            {/* 에러 표시 */}
                            {error && (
                                <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                                    {error}
                                </div>
                            )}

                            {/* 로딩 / 리스트 */}
                            {loading ? (
                                <div className="py-10 text-center text-sm text-neutral-500">
                                    로딩 중입니다...
                                </div>
                            ) : (
                                <section className="px-4 pb-4 w-full overflow-x-auto">
                                    {items.length === 0 ? (
                                        <div className="py-10 text-center text-sm text-neutral-500">
                                            발행된 컨시어지 히스토리가 없습니다.
                                        </div>
                                    ) : (
                                        <table className="min-w-full text-sm border-t border-neutral-200">
                                            <thead className="bg-neutral-50">
                                                <tr>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        생성일
                                                    </th>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        이름
                                                    </th>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        가게 이름
                                                    </th>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        주요 메뉴
                                                    </th>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        이미지 메뉴
                                                    </th>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        SNS 소셜
                                                    </th>
                                                    <th className="px-2 py-2 border-b text-center text-xs text-neutral-500">
                                                        이미지
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-neutral-100">
                                                {items.map((item) => (
                                                    <tr key={item.id} className="odd:bg-neutral-50/40">
                                                        {/* 생성일 */}
                                                        <td className="px-2 py-2 border-b text-center text-xs text-neutral-700 whitespace-nowrap">
                                                            {formatDateTime(item.created_at)}
                                                        </td>

                                                        {/* 이름 */}
                                                        <td className="px-2 py-2 border-b text-center text-sm text-neutral-900 whitespace-nowrap">
                                                            {item.user_name}
                                                        </td>

                                                        {/* 가게명 */}
                                                        <td className="px-2 py-2 border-b text-center text-sm text-neutral-700 whitespace-nowrap">
                                                            {item.store_name}
                                                        </td>

                                                        {/* 메뉴 목록 */}
                                                        <td className="px-2 py-2 border-b text-center text-sm text-neutral-900 whitespace-nowrap">
                                                            {[item.menu_1, item.menu_2, item.menu_3]
                                                                .filter(Boolean)
                                                                .join("/") || "-"}
                                                        </td>

                                                        {/* 사용한 메뉴 */}
                                                        <td className="px-2 py-2 border-b text-sm text-neutral-700 text-center whitespace-nowrap">
                                                            {item.register_tag}
                                                        </td>

                                                        {/* SNS 소셜 */}
                                                        <td className="px-2 py-2 border-b text-center text-xs text-neutral-700 whitespace-nowrap">
                                                            {item.status}
                                                        </td>

                                                        {/* 이미지 */}
                                                        <td className="px-2 py-2 border-b text-center text-xs text-neutral-700 whitespace-nowrap">
                                                            {item.image_path ? (
                                                                <div className="flex justify-center">
                                                                    <img
                                                                        src={`${UPLOAD_BASE_URL}${item.image_path}`}
                                                                        alt={item.register_tag || item.store_name || "히스토리 이미지"}
                                                                        className="w-20 h-20 object-cover rounded-md"
                                                                    />
                                                                </div>
                                                            ) : (
                                                                <span className="text-neutral-400">이미지 없음</span>
                                                            )}
                                                        </td>


                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </section>
                            )}
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConciergeHistory;
