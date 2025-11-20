// src/pages/Admin/ConciergeDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import CategorySelect from "../../../../../assets/components/CategorySelect";
import { useCategories } from "../../../../../hooks/useCategories";

const FILE_BASE_URL = "https://www.wizmarket.ai:8000/uploads" || "";

const MAX_IMAGES = 6;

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


const ConciergeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [updateLoading, setUpdateLoading] = useState(false);
    const [updateError, setUpdateError] = useState("");

    const {
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories
    } = useCategories();

    // 조회
    useEffect(() => {
        const fetchDetail = async () => {
            try {
                setLoading(true);
                setError("");
                const { data } = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/select/concierge/detail/${id}`
                );
                setDetail(data);
                console.log(data)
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


    // ✅ 카테고리 기본 선택 세팅
    useEffect(() => {
        if (!detail) return;

        const {
            main_category_code,
            sub_category_code,
            detail_category_code,
        } = detail;

        // 값이 있을 때만 세팅 (없으면 그대로 '대분류/중분류/소분류')
        if (main_category_code) {
            setMainCategory(main_category_code);
        }
        if (sub_category_code) {
            setSubCategory(sub_category_code);
        }
        if (detail_category_code) {
            setDetailCategory(detail_category_code);
        }
    }, [detail, setMainCategory, setSubCategory, setDetailCategory]);




    // 승인
    const handleApproveSelected = async () => {
        if (!detail) return;

        // 🔹 업종 3가지 모두 선택 안 되어 있으면 막기 (플레이스홀더 포함)
        if (!hasAllCategoriesSelected) {
            setUpdateError("업종(대분류, 중분류, 소분류)을 모두 선택해야 회원 승인할 수 있습니다.");
            return;
        }
        console.log(mainCategory)

        try {
            setUpdateLoading(true);
            setUpdateError("");
            // TODO: 승인 / 수정 API 호출
            alert("회원 승인/수정 API 연결 필요");
        } catch (err) {
            console.error("[approve concierge] error:", err);
            setUpdateError(
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "승인 처리 중 오류가 발생했습니다."
            );
        } finally {
            setUpdateLoading(false);
        }
    };



    // 이미지 삭제 (UI용 더미)
    const handleRemoveImage = (fileId) => {
        // 실제 삭제 API 붙이면 여기서 처리
        alert(`이미지 삭제 기능은 아직 연결되지 않았어요. (file_id: ${fileId})`);
    };

    // 이미지 추가 (UI용 더미)
    const handleAddImage = () => {
        alert("이미지 추가 기능은 아직 연결되지 않았어요.");
    };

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

    if (!detail) return null;

    const images = detail.images || [];
    const emptySlots = Math.max(0, MAX_IMAGES - images.length);

    const memberStatus = "컨시어지 회원";
    const approveStatus = (() => {
        const s = (detail.status || "").toLowerCase();

        if (s === "approved") return "승인";
        if (s === "pending") return "대기";

        // 혹시 모르는 다른 값이 올 때는 원본 그대로 or 기본값
        return "대기";
    })();
    const memo = detail.memo || "";
    const applyDate = formatDateTime(detail.created_at);

    // 🔹 업종 3가지 선택 여부
    const isCategorySelected = (cat, placeholderLabel) => {
        if (!cat) return false;

        // 문자열로 직접 관리하는 경우
        if (typeof cat === "string") {
            // 값이 비었거나 플레이스홀더면 선택 안 된 것으로 처리
            if (!cat.trim()) return false;
            if (cat === placeholderLabel) return false;
            return true;
        }

        // 객체 형태인 경우 (value / label 기반)
        if (typeof cat === "object") {
            if (cat.value === "" || cat.value == null) return false;
            if (cat.label === placeholderLabel || cat.name === placeholderLabel) return false;
        }

        return true;
    };

    // 🔹 업종 3가지 선택 여부 (플레이스홀더 제외)
    const hasAllCategoriesSelected =
        isCategorySelected(mainCategory, "대분류") &&
        isCategorySelected(subCategory, "중분류") &&
        isCategorySelected(detailCategory, "소분류");

    // 🔹 승인 상태 판별 (label/코드 둘 다 체크)
    const isApprovedStatus =
        detail.status === "APPROVED" ||
        detail.status === "approved" ||
        approveStatus === "승인";

    // 🔹 버튼 라벨 (승인 상태면 "수정")
    const approveButtonLabel = isApprovedStatus ? "수정" : "회원 승인";

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] py-8">
                <main className="pt-12 flex flex-col p-4 overflow-x-hidden w-full">
                    {/* 상단 제목 / 브레드크럼 */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold">컨시어지 목록 &gt; 상세(수정)</h2>
                    </div>

                    {/* 기본 정보 */}
                    <h2 className="text-sm font-semibold text-neutral-900 mb-3">
                        기본 정보
                    </h2>


                    <div className="bg-white  shadow-sm border border-neutral-100 p-6 space-y-8">
                        <section>
                            <div className="border border-neutral-200  bg-neutral-50/60 px-5 py-4 text-sm">
                                <div className="divide-y divide-neutral-100">
                                    {/* 1행: 회원 상태 / 승인 상태 */}
                                    <div className="flex w-full py-2">
                                        {/* 좌측: 회원 상태 */}
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                회원 상태
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {memberStatus}
                                            </div>
                                        </div>
                                        {/* 우측: 승인 상태 */}
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                승인 상태
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {approveStatus}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2행: 이름 / 휴대폰 번호 */}
                                    <div className="flex w-full py-2">
                                        {/* 좌측: 이름 */}
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                이름
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.user_name || "-"}
                                            </div>
                                        </div>
                                        {/* 우측: 휴대폰 번호 */}
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                휴대폰 번호
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.phone || "-"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 3행: 신청 일시 (좌측만 사용, 우측은 비워둠) */}
                                    <div className="flex w-full py-2">
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                신청일
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {applyDate}
                                            </div>
                                        </div>
                                        <div className="w-1/2" />
                                    </div>

                                    {/* 4행: 메모 (전체 사용) */}
                                    <div className="flex w-full py-2 items-center">
                                        <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                            메모
                                        </div>
                                        <div className="flex-1 min-w-[240px] h-9 md:h-10 flex items-center px-3 bg-white border border-neutral-200 rounded-md text-sm text-black">
                                            {memo || "메모 없음"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* 업종 정보 */}
                    <h2 className="text-sm font-semibold text-neutral-900 py-3">
                        업종 정보
                    </h2>
                    <div className="bg-white shadow-sm border border-neutral-100 p-6 space-y-8">
                        {/* 업종 정보 */}
                        <section>
                            <div className="border border-neutral-200  bg-neutral-50/60 px-5 py-4 text-sm">
                                <div className="divide-y divide-neutral-100">
                                    {/* 1행: 가게명 */}
                                    <div className="flex w-full py-2">
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                가게 이름
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.store_name}
                                            </div>
                                        </div>
                                        <div className="w-1/2" />
                                    </div>
                                    {/* 2행: 도로명 */}
                                    <div className="flex w-full py-2">
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                주소
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.road_name}
                                            </div>
                                        </div>
                                        <div className="w-1/2" />
                                    </div>
                                    {/* 3행: 업종 */}
                                    <div className="flex w-full py-2">
                                        <div className="flex">
                                            <div className="w-32 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                업종
                                            </div>
                                            <div
                                                className={
                                                    "flex-1 flex items-center px-3 bg-white text-sm text-black" +
                                                    (isApprovedStatus ? " pointer-events-none" : "")
                                                }
                                            >
                                                <CategorySelect
                                                    mainCategory={mainCategory}
                                                    setMainCategory={setMainCategory}
                                                    mainCategories={mainCategories}
                                                    subCategory={subCategory}
                                                    setSubCategory={setSubCategory}
                                                    subCategories={subCategories}
                                                    detailCategory={detailCategory}
                                                    setDetailCategory={setDetailCategory}
                                                    detailCategories={detailCategories}
                                                />
                                            </div>
                                        </div>
                                        <div className="w-1/2" />
                                    </div>

                                    {/* 주요 메뉴 1, 2, 3 */}
                                    <div className="flex w-full py-2">
                                        {/* 왼쪽 큰 라벨 */}
                                        <div className="w-32 flex items-start pt-2 text-sm text-[#8B8B8B]">
                                            주요 메뉴
                                        </div>

                                        {/* 오른쪽 3칸 */}
                                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 px-3">
                                            {/* 메뉴 1 */}
                                            <div className="flex flex-col gap-1">
                                                <div className="text-xs text-[#4B5563]">주요 메뉴 1.</div>
                                                <div className="h-9 flex items-center px-3 bg-white border border-neutral-200 rounded-md text-sm text-black">
                                                    {detail.menu_1 || "-"}
                                                </div>
                                            </div>

                                            {/* 메뉴 2 */}
                                            <div className="flex flex-col gap-1">
                                                <div className="text-xs text-[#4B5563]">주요 메뉴 2.</div>
                                                <div className="h-9 flex items-center px-3 bg-white border border-neutral-200 rounded-md text-sm text-black">
                                                    {detail.menu_2 || "-"}
                                                </div>
                                            </div>

                                            {/* 메뉴 3 */}
                                            <div className="flex flex-col gap-1">
                                                <div className="text-xs text-[#4B5563]">주요 메뉴 3.</div>
                                                <div className="h-9 flex items-center px-3 bg-white border border-neutral-200 rounded-md text-sm text-black">
                                                    {detail.menu_3 || "-"}
                                                </div>
                                            </div>
                                        </div>
                                    </div>


                                </div>
                            </div>
                        </section>
                    </div>


                    {/* 신청 이미지 */}
                    <h2 className="text-sm font-semibold text-neutral-900 py-3">
                        신청 이미지
                    </h2>
                    <div className="bg-white shadow-sm border border-neutral-100 p-6 space-y-8">
                        <section>
                            <div className="flex items-center justify-end mb-3">
                                <button
                                    type="button"
                                    onClick={handleAddImage}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-violet-500 text-violet-600 hover:bg-violet-50"
                                >
                                    <span className="text-base leading-none">＋</span>
                                    <span>추가</span>
                                </button>
                            </div>

                            <div className="border border-neutral-200 rounded-xl bg-neutral-50/60 px-5 py-4">
                                {images.length === 0 && emptySlots === 0 ? (
                                    <div className="text-sm text-neutral-500">
                                        등록된 이미지가 없습니다.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                                        {/* 실제 이미지 */}
                                        {images.map((img) => {
                                            const url = FILE_BASE_URL
                                                ? `${FILE_BASE_URL}/${img.storage_path}`
                                                : img.storage_path;

                                            return (
                                                <div
                                                    key={img.file_id}
                                                    className="relative aspect-square rounded-xl overflow-hidden bg-neutral-100"
                                                >
                                                    <img
                                                        src={url}
                                                        alt={img.original_name || "concierge image"}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    {/* 삭제 버튼 (오른쪽 상단 X) */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(img.file_id)}
                                                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            );
                                        })}

                                        {/* 빈 슬롯 */}
                                        {Array.from({ length: emptySlots }).map((_, idx) => (
                                            <button
                                                key={`empty-${idx}`}
                                                type="button"
                                                onClick={handleAddImage}
                                                className="aspect-square rounded-xl border border-dashed border-neutral-300 bg-white flex flex-col items-center justify-center text-xs text-neutral-400 hover:border-violet-400 hover:text-violet-500"
                                            >
                                                <div className="text-2xl mb-1">＋</div>
                                                <div>이미지 추가</div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* 에러 메시지 + 하단 버튼 */}
                    <section className="pt-8">
                        {updateError && (
                            <div className="mb-3 text-xs text-red-600">{updateError}</div>
                        )}

                        <div className="flex justify-center gap-3">
                            {/* 회원 승인 / 수정 버튼 */}
                            <button
                                type="button"
                                onClick={handleApproveSelected}
                                disabled={updateLoading || !hasAllCategoriesSelected}
                                className={
                                    !hasAllCategoriesSelected
                                        // 🔹 업종 선택 안 됐을 때: 연보라 배경 + 보라 텍스트
                                        ? "min-w-[120px] h-10 px-4 text-sm font-medium bg-[#7864F91A] text-[#0000001A] cursor-not-allowed"
                                        // 🔹 정상 활성 상태 또는 로딩 중: 기존 초록 버튼
                                        : `min-w-[120px] h-10 px-4 text-sm font-medium text-white ${updateLoading
                                            ? "bg-emerald-400 cursor-not-allowed opacity-70"
                                            : "bg-emerald-600 hover:bg-emerald-700"
                                        }`
                                }
                            >
                                {updateLoading
                                    ? isApprovedStatus
                                        ? "처리 중..."
                                        : "승인 처리 중..."
                                    : approveButtonLabel}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                disabled={updateLoading}
                                className="min-w-[96px] h-10 px-4 text-sm font-medium border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                            >
                                이전
                            </button>
                        </div>
                    </section>
                </main>
            </div>

        </div>
    );
};

export default ConciergeDetail;
