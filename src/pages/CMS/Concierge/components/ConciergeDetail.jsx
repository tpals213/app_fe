// src/pages/Admin/ConciergeDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const FILE_BASE_URL = "http://www.wizmarket.ai:8000/uploads/" || "";
// 예: https://static.wizmarket.com 같은거

const ConciergeDetail = () => {
    const { id } = useParams(); // /admin/concierge/:id
    const navigate = useNavigate();

    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                setLoading(true);
                setError("");
                const { data } = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/select/concierge/detail/${id}`
                );
                setDetail(data);
            } catch (err) {
                console.error("[admin/concierge/detail] error:", err);
                setError(
                    err?.response?.data?.detail ||
                    err?.response?.data?.message ||
                    "상세 정보를 불러오는 중 오류가 발생했습니다."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-sm text-neutral-500">로딩 중입니다...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center gap-3">
                <div className="text-sm text-red-600">{error}</div>
                <button
                    type="button"
                    className="px-4 py-2 rounded border border-neutral-300 text-sm"
                    onClick={() => navigate(-1)}
                >
                    뒤로가기
                </button>
            </div>
        );
    }

    if (!detail) {
        return null;
    }

    const images = detail.images || [];

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[960px] bg-white rounded-2xl shadow mt-6 p-6">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-lg font-semibold">컨시어지 상세 (ID: {detail.user_id})</h1>
                    <button
                        type="button"
                        className="px-3 py-1 rounded border border-neutral-300 text-xs text-neutral-700 hover:bg-neutral-100"
                        onClick={() => navigate(-1)}
                    >
                        목록으로
                    </button>
                </div>

                {/* 상단 정보 간단 표시 (원하면 생략 가능) */}
                <div className="mb-4 text-sm text-neutral-700 space-y-1">
                    <div>
                        <span className="font-medium">이름: </span>
                        {detail.user_name}
                    </div>
                    <div>
                        <span className="font-medium">매장명: </span>
                        {detail.store_name}
                    </div>
                </div>

                <hr className="my-4" />

                {/* 🔥 이미지 리스트 영역 */}
                <h2 className="text-base font-semibold mb-3">신청 이미지</h2>
                {images.length === 0 ? (
                    <div className="text-sm text-neutral-500">등록된 이미지가 없습니다.</div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {images.map((img) => {
                            const url = FILE_BASE_URL
                                ? `${FILE_BASE_URL}/${img.storage_path}`
                                : img.storage_path; // 임시
                            return (
                                <div
                                    key={img.file_id}
                                    className="border rounded-lg overflow-hidden bg-neutral-50"
                                >
                                    <img
                                        src={url}
                                        alt={img.original_name || "concierge image"}
                                        className="w-full h-40 object-cover"
                                    />
                                    {/* 필요하면 하단에 파일명/날짜 등 추가 */}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConciergeDetail;
