// src/pages/Admin/ConciergeDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdsSwiper from "../../../Ads/components/detailComponents/AdsSwiper";
import useFormattedDateOnce from "../../../../hooks/useFormattedDate";

const FILE_BASE_URL = "http://www.wizmarket.ai:8000/uploads" || "";
// 예: https://static.wizmarket.com 같은거

const ConciergeDetail = () => {
    const { id } = useParams(); // /admin/concierge/:id
    const navigate = useNavigate();

    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [updateLoading, setUpdateLoading] = useState(false);
    const [updateError, setUpdateError] = useState("")

    // 생성 값들
    const [originImage, setOriginImage] = useState([])
    const imageSrc = `data:image/png;base64,${originImage?.[0]}`;

    const [copyright, setCopyRight] = useState("")
    const [initTitle, setInitTitle] = useState("")
    const [initChannel, setInitChannel] = useState("")

    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스
    const [main, setMain] = useState("")
    const [detailCategoryName, setDetailCategoryName] = useState("")
    const [weekday, setWeekday] = useState("");
    const [checkedBox] = useState(false);
    const [aiAge, setAiAge] = useState("")

    // 업로드 로딩 처리
    const [uploading, setUploading] = useState(false)
    const { fullDate, onlyDate, onlyTime } = useFormattedDateOnce();
    const [initStyle, setInitStyle] = useState("")

    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        setCheckImages([index]);
    };

    useEffect(() => {
        const daysOfWeek = [
            "일요일",
            "월요일",
            "화요일",
            "수요일",
            "목요일",
            "금요일",
            "토요일",
        ];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);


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

    // 로딩 처리
    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-sm text-neutral-500">로딩 중입니다...</div>
            </div>
        );
    }

    // 에러 처리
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


    // 승인 처리
    const handleApproveSelected = async () => {
        if (!window.confirm(`해당 건을 승인 처리하시겠습니까?`)) return;

        const payload = {
            user_id: detail.user_id,
            store_name: detail.store_name,
            road_name: detail.road_name,
            large_category_code: detail.temp_big_category,
            medium_category_code: detail.temp_medium_category,
            small_category_code: detail.temp_small_category,
            menu_1: detail.menu_1
        };

        try {
            setUpdateError("");          // 🔹 직전 에러 초기화
            setUpdateLoading(true);      // 🔹 로딩 시작

            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/approve/concierge`,
                payload
            );

            alert("승인 처리가 완료되었습니다.");
            setOriginImage(response.data.origin_image)
            setCopyRight(response.data.copyright)
            setInitChannel(response.data.channel)
            setInitTitle(response.data.title)
            setDetailCategoryName(response.data.detail_category_name)
            setMain(response.data.main)
            setAiAge(response.data.core_f)
            setInitStyle(response.data.style)


            // 필요하면 여기서 목록으로 이동 or 새로고침
            // navigate(-1);
        } catch (err) {
            console.error("[approve/concierge] error:", err);
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "승인 처리 중 오류가 발생했습니다.";
            setUpdateError(msg);        // 🔹 화면에 보여줄 에러 저장
            alert(msg);                 // 알럿도 유지하고 싶으면 그대로 둠
        } finally {
            setUpdateLoading(false);    // 🔹 로딩 종료
        }
    };

    // 업로드 처리
    const onUpload = async () => {
        setUploading(true);

        let useOptionPath = "";

        let titlePath = "";

        if (initTitle === 1 || initTitle === 2) {
            titlePath = "intro";
        } else if (initTitle === 3) {
            titlePath = "event";
        }

        if (initChannel === 1 || initChannel === 2) {
            useOptionPath = "4to7";
        } else if (
            initChannel === 3 ||
            initChannel === 4 ||
            initChannel=== 6
        ) {
            useOptionPath = "1to1";
        }

        const index = checkImages?.[0];
        const key = `template_${titlePath}_${useOptionPath}_${index}`;
        const templateElement = document.getElementById(key);
        console.log(templateElement)

        if (index === undefined || index === null) {
            console.log({ index });
            alert("템플릿이 적용된 이미지를 선택해 주세요.");
            setUploading(false);
            return;
        }

        // 3) 이미지 생성: exporter 우선, 없으면 기존 캡처 함수 폴백
        let imageData;
        const exporter = window.__templateExports?.[key];

        try {
            if (typeof exporter === "function") {
                // 템플릿 내부에서 캔버스로 직접 합성 (화면=저장 1:1)
                // 보통 dataURL(jpeg/png) 반환
                imageData = await exporter();
            } 
        } catch (e) {
            console.error("exporter/capture 실패:", e);
            // 최종 폴백 한 번 더 시도
        }

        if (index === 0) {
            imageData = imageSrc; // 이미 data:image/png;base64, ... 형식
        }

        const data = {
            // title: initTitle + "",
            // age: aiAge + "0",
            // style: initStyle + "",
            // channel: initChannel + "",
            // repeat: "없음",
            // date_range: [onlyDate, onlyDate],
            // upload_time: onlyTime,
            // alert_check: false,
            // user_id: localStorage.getItem("user_id"),
            // type: "auto",
            image: imageData,
        };
        console.log(data)

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/concierge/upload`,
                data,
                { headers: { "Content-Type": "application/json" } }
            );
            const { success, imageUrl } = response.data || {};


        } catch (error) {
            console.error("백엔드 요청 실패:", error);
            alert("저장 오류");
        } finally {
            setUploading(false);
        }
    };



    // 제출 이미지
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

                <div className="mt-4 text-sm text-neutral-700 space-y-2">
                    {/* 🔹 승인 처리 에러 메시지 */}
                    {updateError && (
                        <div className="text-xs text-red-600">
                            {updateError}
                        </div>
                    )}

                    <div className="space-x-2">
                        <button
                            type="button"
                            onClick={handleApproveSelected}
                            disabled={updateLoading}
                            className={`px-3 py-1 rounded border border-emerald-600 text-xs font-medium
                ${updateLoading
                                    ? "bg-emerald-400 text-white cursor-not-allowed opacity-70"
                                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                                }`}
                        >
                            {updateLoading ? "승인 처리 중..." : "승인"}
                        </button>

                        <button
                            type="button"
                            onClick={onUpload}
                            disabled={updateLoading}
                            className={`px-3 py-1 rounded border border-neutral-300 text-xs text-neutral-700
                ${updateLoading ? "cursor-not-allowed opacity-60" : "hover:bg-neutral-100"}`}
                        >
                            반려
                        </button>
                    </div>
                </div>

                <div>
                    <p>{initChannel}</p>
                    <p>{initTitle}</p>
                    <p>{initChannel}</p>
                    <p>{initChannel}</p>
                </div>

                <div className="p-4 bg-white text-black min-h-screen">
                    {/* 가운데 정렬 + 최대 너비 제한 */}
                    <div className="flex justify-center">
                        <div className="w-[360px] md:w-[420px]"> {/* 👉 여기서 크기 조절 */}
                            <AdsSwiper
                                imageTemplateList={[imageSrc]}
                                content={copyright.replace(/["']/g, "").trim()}
                                title={initTitle || "1"}
                                useOption={initChannel || "1"}
                                checkImages={checkImages}
                                handleImageClick={handleImageClick}
                                storeName={detail.store_name}
                                roadName={detail.road_name}
                                weather={main}
                                tag={detailCategoryName}
                                weekday={weekday}
                                checkedBox={checkedBox}
                            />
                        </div>
                    </div>
                </div>



            </div>
        </div>
    );
};

export default ConciergeDetail;
