// src/pages/Admin/ConciergeDetail.jsx
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import CategorySelect from "../../../../../assets/components/CategorySelect";
import { useCategories } from "../../../../../hooks/useCategories";

const FILE_BASE_URL = "https://www.wizmarket.ai/uploads" || "";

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

    // 🔹 이미지 관리용 state
    const [serverImages, setServerImages] = useState([]);   // DB에서 온 이미지들
    const [newImages, setNewImages] = useState([]);         // 새로 업로드한 이미지들 { tempId, file, previewUrl }
    const [removedFileIds, setRemovedFileIds] = useState([]); // 삭제할 기존 파일 id 리스트

    // 🔹 기본 정보/메뉴 편집용 state
    const [userName, setUserName] = useState("");
    const [userPhone, setUserPhone] = useState("");
    const [menu1, setMenu1] = useState("");
    const [menu2, setMenu2] = useState("");
    const [menu3, setMenu3] = useState("");
    const [memo, setMemo] = useState("");

    // 업로드 input
    const fileInputRef = useRef(null);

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
                setServerImages(data.images || []);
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

        // 🔹 기본 정보/메뉴 초기값
        setUserName(detail.user_name || "");
        setUserPhone(detail.phone || "");
        setMenu1(detail.menu_1 || "");
        setMenu2(detail.menu_2 || "");
        setMenu3(detail.menu_3 || "");
        setMemo(detail.memo || "");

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




    // 승인 or 수정
    const handleApproveSelected = async () => {
        if (!detail) return;

        // 아직 미승인 상태인데 업종 3개 안 고른 경우만 막기
        if (!isApprovedStatus && !hasAllCategoriesSelected) {
            setUpdateError("업종(대분류, 중분류, 소분류)을 모두 선택해야 회원 승인할 수 있습니다.");
            return;
        }

        try {
            setUpdateLoading(true);
            setUpdateError("");

            const formData = new FormData();

            const statusValue = !isApprovedStatus
                ? "APPROVED"
                : (detail.status || "APPROVED");

            formData.append("status", statusValue);

            // 공통 기본 정보
            formData.append("store_name", detail.store_name || "");
            formData.append("road_name", detail.road_name || "");
            formData.append("user_name", userName || "");
            formData.append("phone", userPhone || "");
            formData.append("memo", memo || "");
            formData.append("menu_1", menu1 || "");
            formData.append("menu_2", menu2 || "");
            formData.append("menu_3", menu3 || "");
            formData.append("store_business_number", detail.store_business_number || "");

            // 🔹 업종 코드
            if (!isApprovedStatus) {
                // 승인 전 → 지금 화면에서 선택한 값 전송
                formData.append("main_category_code", mainCategory || "");
                formData.append("sub_category_code", subCategory || "");
                formData.append("detail_category_code", detailCategory || "");
            } else {
                // 승인 후 → detail 에 있던 값 유지 (백엔드에서 업종 수정 금지 컨셉)
                formData.append("main_category_code", detail.main_category_code || "");
                formData.append("sub_category_code", detail.sub_category_code || "");
                formData.append("detail_category_code", detail.detail_category_code || "");
            }

            // 삭제할 기존 파일 ID
            removedFileIds.forEach((fid) => {
                formData.append("removed_file_ids", String(fid));
            });

            // 새로 업로드한 이미지들
            newImages.forEach((img) => {
                formData.append("new_files", img.file);
            });

            // 🔹 엔드포인트 분기
            const base = process.env.REACT_APP_FASTAPI_ADS_URL;
            const url = !isApprovedStatus
                ? `${base}/concierge/approve/${id}` // 최초 승인
                : `${base}/concierge/update/${id}`; // 이후 수정

            // await axios.post(url, formData, {
            //     headers: { "Content-Type": "multipart/form-data" },
            // });

            alert(
                isApprovedStatus
                    ? "수정이 완료되었습니다."
                    : "회원 승인 및 정보 저장이 완료되었습니다."
            );
            navigate(-1);
        } catch (err) {
            console.error("[approve concierge] error:", err);
            setUpdateError(
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "승인/수정 처리 중 오류가 발생했습니다."
            );
        } finally {
            setUpdateLoading(false);
        }
    };





    // ✅ 이미지 삭제 - 기존 서버 이미지
    const handleRemoveServerImage = (fileId) => {
        if (!window.confirm("해당 이미지를 삭제하시겠습니까?")) return;

        setRemovedFileIds((prev) =>
            prev.includes(fileId) ? prev : [...prev, fileId]
        );
    };

    // ✅ 이미지 삭제 - 새로 업로드된 이미지
    const handleRemoveNewImage = (tempId) => {
        setNewImages((prev) => prev.filter((img) => img.tempId !== tempId));
    };

    // ✅ 업로드 input 열기
    const handleAddImage = () => {
        if (totalImageCount >= MAX_IMAGES) {
            alert(`이미지는 최대 ${MAX_IMAGES}장까지 등록할 수 있습니다.`);
            return;
        }
        fileInputRef.current?.click();
    };

    // ✅ 파일 선택 처리
    const handleFileInputChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        const remain = MAX_IMAGES - totalImageCount;
        const slice = files.slice(0, remain);

        const appended = slice.map((file, idx) => ({
            tempId: `${Date.now()}-${idx}`,
            file,
            previewUrl: URL.createObjectURL(file),
        }));

        setNewImages((prev) => [...prev, ...appended]);

        // input 초기화
        e.target.value = "";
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

    const visibleServerImages = serverImages.filter(
        (img) => !removedFileIds.includes(img.file_id)
    );
    const totalImageCount = visibleServerImages.length + newImages.length;
    const emptySlots = Math.max(0, MAX_IMAGES - totalImageCount);

    const memberStatus = "컨시어지 회원";
    const approveStatus = (() => {
        const s = (detail.status || "").toLowerCase();

        if (s === "approved") return "승인";
        if (s === "pending") return "대기";

        // 혹시 모르는 다른 값이 올 때는 원본 그대로 or 기본값
        return "대기";
    })();

    const applyDate = formatDateTime(detail.created_at);

    // 🔹 업종 3가지 선택 여부
    const isCategorySelected = (cat, placeholderLabel) => {
        if (cat == null) return false; // null / undefined

        // 숫자 타입인 경우
        if (typeof cat === "number") {
            // 0 은 선택 안 된 것으로 간주
            if (cat === 0) return false;
            return true;
        }

        // 문자열로 직접 관리하는 경우
        if (typeof cat === "string") {
            const v = cat.trim();
            // 값이 비었거나, 0 이거나, 플레이스홀더면 선택 안 된 것으로 처리
            if (!v) return false;
            if (v === "0") return false;
            if (v === placeholderLabel) return false;
            return true;
        }

        // 객체 형태인 경우 (value / label 기반)
        if (typeof cat === "object") {
            const value = cat.value;
            const label = cat.label ?? cat.name;

            // value 가 비었거나 0 이면 X
            if (value === "" || value == null) return false;
            if (value === 0 || value === "0") return false;

            // label 이 플레이스홀더면 X
            if (label === placeholderLabel) return false;
        }

        return true;
    };

    // 🔹 업종 3가지 선택 여부 (플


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
                                            <div className="flex-1 h-9 flex items-center bg-white border border-neutral-200 rounded-md">
                                                <input
                                                    type="text"
                                                    value={userName}
                                                    onChange={(e) => setUserName(e.target.value)}
                                                    placeholder="-"
                                                    className="w-full h-full px-3 text-sm text-black bg-transparent outline-none"
                                                />
                                            </div>
                                        </div>
                                        {/* 우측: 휴대폰 번호 */}
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                휴대폰 번호
                                            </div>
                                            <div className="flex-1 h-9 flex items-center bg-white border border-neutral-200 rounded-md">
                                                <input
                                                    type="text"
                                                    value={userPhone}
                                                    onChange={(e) => setUserPhone(e.target.value)}
                                                    placeholder="-"
                                                    className="w-full h-full px-3 text-sm text-black bg-transparent outline-none"
                                                />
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

                                    {/* 3행: 신청 일시 (좌측만 사용, 우측은 비워둠) */}
                                    <div className="flex w-full py-2">
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                업로드 일정
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.weekday} / {detail.sendtime}
                                            </div>
                                        </div>
                                        <div className="w-1/2" />
                                    </div>

                                    {/* 4행: 메모 (전체 사용) */}
                                    <div className="flex w-full py-2 items-center">
                                        <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                            메모
                                        </div>
                                        <div className="flex-1 h-9 flex items-center bg-white border border-neutral-200 rounded-md">
                                            <input
                                                type="text"
                                                value={memo}
                                                onChange={(e) => setMemo(e.target.value)}
                                                placeholder="-"
                                                className="w-full h-full px-3 text-sm text-black bg-transparent outline-none"
                                            />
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
                                                <div className="h-9 flex items-center bg-white border border-neutral-200 rounded-md">
                                                    <input
                                                        type="text"
                                                        value={menu1}
                                                        onChange={(e) => setMenu1(e.target.value)}
                                                        placeholder="-"
                                                        className="w-full h-full px-3 text-sm text-black bg-transparent outline-none"
                                                    />
                                                </div>
                                            </div>

                                            {/* 메뉴 2 */}
                                            <div className="flex flex-col gap-1">
                                                <div className="text-xs text-[#4B5563]">주요 메뉴 2.</div>
                                                <div className="h-9 flex items-center bg-white border border-neutral-200 rounded-md">
                                                    <input
                                                        type="text"
                                                        value={menu2}
                                                        onChange={(e) => setMenu2(e.target.value)}
                                                        placeholder="-"
                                                        className="w-full h-full px-3 text-sm text-black bg-transparent outline-none"
                                                    />
                                                </div>
                                            </div>

                                            {/* 메뉴 3 */}
                                            <div className="flex flex-col gap-1">
                                                <div className="text-xs text-[#4B5563]">주요 메뉴 3.</div>
                                                <div className="h-9 flex items-center bg-white border border-neutral-200 rounded-md">
                                                    <input
                                                        type="text"
                                                        value={menu3}
                                                        onChange={(e) => setMenu3(e.target.value)}
                                                        placeholder="-"
                                                        className="w-full h-full px-3 text-sm text-black bg-transparent outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </section>
                    </div>

                    {/* SNS 정보 */}
                    <h2 className="text-sm font-semibold text-neutral-900 mb-3">
                        SNS 정보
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
                                                블로그
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.blog}
                                            </div>
                                        </div>
                                        {/* 우측: 승인 상태 */}
                                        <div className="flex w-1/2">
                                            <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                                인스타그램
                                            </div>
                                            <div className="flex-1 h-9 flex items-center px-3 bg-white text-sm text-black">
                                                {detail.instagram}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 4행: 메모 (전체 사용) */}
                                    <div className="flex w-full py-2 items-center">
                                        <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                            추천 상품
                                        </div>
                                        <div className="flex-1 h-9 flex items-center bg-white rounded-md">
                                            {detail.reco_product}
                                        </div>
                                    </div>

                                    <div className="flex w-full py-2 items-center">
                                        <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                            추천 이유
                                        </div>
                                        <div className="flex-1 h-9 flex items-center bg-white rounded-md">
                                            {detail.reco_reason}
                                        </div>
                                    </div>

                                    <div className="flex w-full py-2 items-center">
                                        <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                            기대 효과
                                        </div>
                                        <div className="flex-1 h-9 flex items-center bg-white rounded-md">
                                            {detail.expect_effect}
                                        </div>
                                    </div>

                                    <div className="flex w-full py-2 items-center">
                                        <div className="w-32 h-9 flex items-center px-3 bg-[#F9FAFB] text-xs text-[#8B8B8B]">
                                            추가 제안
                                        </div>
                                        <div className="flex-1 h-9 flex items-center bg-white rounded-md">
                                            {detail.additional_suggest}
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
                                {visibleServerImages.length === 0 && newImages.length === 0 && emptySlots === 0 ? (
                                    <div className="text-sm text-neutral-500">
                                        등록된 이미지가 없습니다.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                                        {/* ✅ 기존(서버) 이미지 */}
                                        {visibleServerImages.map((img) => {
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
                                                        onClick={() => handleRemoveServerImage(img.file_id)}
                                                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            );
                                        })}

                                        {/* ✅ 새로 업로드된 이미지(미리보기) */}
                                        {newImages.map((img) => (
                                            <div
                                                key={img.tempId}
                                                className="relative aspect-square rounded-xl overflow-hidden bg-neutral-100"
                                            >
                                                <img
                                                    src={img.previewUrl}
                                                    alt={img.file.name}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveNewImage(img.tempId)}
                                                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}

                                        {/* ✅ 빈 슬롯 */}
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

                    {/* 🔹 숨겨진 파일 input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleFileInputChange}
                    />
                </main>
            </div>

        </div>
    );
};

export default ConciergeDetail;
