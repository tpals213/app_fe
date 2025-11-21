import React, { useEffect, useState } from "react";
// import Back from "../../assets/image/login/back_icon.svg";
import Next from "../../../assets/image/main/next.png";
import Reserve from "../../../assets/image/main/reserve.png"
import axios from "axios";
import "../../../styles/scroll.css"; // 오타 없이 정확하게!
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet"
import AdsReserveContent from "../detailComponents/AdsReserveContent"


const AdsReserve = (data) => {
    const [reserveList, setReserveList] = useState([]);
    const userId = localStorage.getItem("user_id");
    const deviceToken = localStorage.getItem("device_token")
    const deviceData = {
        user_id: Number(userId),
        device_token: deviceToken,
    };

    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const openSheet = () => setIsSheetOpen(true);
    const closeSheet = () => setIsSheetOpen(false);

    const [editItem, setEditItem] = useState(null); // 수정할 항목
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);

    const openEditSheet = (item) => {
        setEditItem(item);
        setIsEditSheetOpen(true);
    };

    const closeEditSheet = () => {
        setIsEditSheetOpen(false);
        setEditItem(null);
    };

    const [messages, setMessages] = useState({}); // { [reserve_id]: "메시지" }

    const isFutureStartDate = (dateStr) => {
        if (!dateStr) return false;
        // YYYY-MM-DD 대비 안전하게 파싱
        const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
        const today = new Date();
        // 오늘 00:00 기준 비교
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        return d.getTime() > startOfToday.getTime();
    };

    const showMsg = (id, text) => {
        setMessages((m) => ({ ...m, [id]: text }));
        setTimeout(() => {
            setMessages((m) => {
                const copy = { ...m };
                delete copy[id];
                return copy;
            });
        }, 2500);
    };


    // 목록 가져오기 (활성화 된)
    useEffect(() => {
        const sendGenerateRequest = async () => {
            const recentData = {
                user_id: Number(userId),
            };
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/get/user/list`,
                    recentData,
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                const rawList = response.data;

                const parsedList = rawList.map((item) => ({
                    ...item,
                    upload_times: typeof item.upload_times === "string" ? JSON.parse(item.upload_times) : item.upload_times,
                    weekly_days: typeof item.weekly_days === "string" ? JSON.parse(item.weekly_days) : item.weekly_days,
                    monthly_days: typeof item.monthly_days === "string" ? JSON.parse(item.monthly_days) : item.monthly_days,
                }));

                setReserveList(parsedList);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                // alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };

        sendGenerateRequest();
    }, [userId]);

    // useEffect(() => {
    //     const off = addAppMessageListener((msg) => {
    //         const t = msg?.type;
    //         const p = msg?.payload || {};

    //         if (t === "PERMISSION_STATUS") {
    //             const { push } = p || {};
    //             const ok = push.granted

    //             if (!ok) {
    //                 alert("권한 비동의 시 업로드 예약 기능을 사용할 수 없습니다.")
    //                 return;
    //             }

    //             axios.post(
    //                 `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/update/push`,
    //                 deviceData,
    //                 {
    //                     headers: { "Content-Type": "application/json" }
    //                 }
    //             ).then(() => {
    //                 navigate("/ads/register", { replace: true });
    //             }).catch((e) => {
    //                 console.error("permission confirm 실패", e);
    //                 alert("권한 확인에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    //             });
    //         }

    //     });

    //     return () => off?.();
    // }, []);


    const handlePushCheck = async () => {
        if (typeof window !== "undefined" && !window.ReactNativeWebView) {
            openSheet();
            return;
        }

        if (!deviceToken) {
            openSheet();
            return;
        }

        // DB 조회
        try {
            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/get/push`,
                deviceData,
                {
                    headers: { "Content-Type": "application/json" }
                }
            )

            const { push_consent } = res.data;
            if (push_consent) {
                // 수신하는 사람에 한해서
                openSheet();
            } else {
                alert("예약 알림이 꺼져있습니다.")
                // 푸시 알림 설정 | 예약 알림 설정

            }
        } catch (e) {
            console.error("[get/push] error:", e);
            alert("푸시 알림 수신 여부 조회에 실패했습니다. 다시 시도해주세요.");
        }
    }

    const handleReserveCreated = (newItem) => {
        const parsedItem = {
            ...newItem,
            upload_times: typeof newItem.upload_times === "string" ? JSON.parse(newItem.upload_times) : newItem.upload_times,
            weekly_days: typeof newItem.weekly_days === "string" ? JSON.parse(newItem.weekly_days) : newItem.weekly_days,
            monthly_days: typeof newItem.monthly_days === "string" ? JSON.parse(newItem.monthly_days) : newItem.monthly_days,
        };

        setReserveList((prev) => [parsedItem, ...prev]); // 최신순으로 추가
    };

    const handleReserveDeleted = (deletedId) => {
        setReserveList((prev) => prev.filter(item => item.reserve_id !== deletedId));
    };

    const handleReserveUpdated = (updatedItem) => {
        const parsedItem = {
            ...updatedItem,
            upload_times: typeof updatedItem.upload_times === "string" ? JSON.parse(updatedItem.upload_times) : updatedItem.upload_times,
            weekly_days: typeof updatedItem.weekly_days === "string" ? JSON.parse(updatedItem.weekly_days) : updatedItem.weekly_days,
            monthly_days: typeof updatedItem.monthly_days === "string" ? JSON.parse(updatedItem.monthly_days) : updatedItem.monthly_days,
        };

        setReserveList((prevList) =>
            prevList.map((item) =>
                item.reserve_id === parsedItem.reserve_id ? parsedItem : item
            )
        );
    };


    const isExpiredEndDate = (dateStr) => {
        if (!dateStr) return false;
        // YYYY-MM-DD 안전 파싱 후 "오늘 00:00" 기준 이전인지 판별
        const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
        const today = new Date();
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        return d.getTime() < startOfToday.getTime();
    };



    // 푸시 알람 예약 활성화/ 비활성화
    const requestToggleReserveStatus = async (reserveId) => {
        const response = await axios.post(
            `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/update/status`,
            { reserve_id: reserveId }
        );
        return response?.data?.success === true;
    };

    const handleStatusClick = async (item) => {
        const futureStart = isFutureStartDate(item.start_date);
        const expired = isExpiredEndDate(item.end_date);

        if (futureStart) {
            showMsg(item.reserve_id, "시작일이 아직 도래하지 않아 상태를 변경할 수 없습니다.");
            return;
        }
        if (expired) {
            showMsg(item.reserve_id, "기간이 만료된 예약은 상태를 변경할 수 없습니다.");
            return;
        }

        try {
            const ok = await requestToggleReserveStatus(item.reserve_id);
            if (ok) {
                setReserveList((prevList) =>
                    prevList.map((row) =>
                        row.reserve_id === item.reserve_id
                            ? { ...row, is_active: row.is_active === 1 ? 0 : 1 }
                            : row
                    )
                );
            } else {
                showMsg(item.reserve_id, "상태 변경에 실패했습니다. 잠시 후 다시 시도해주세요.");
            }
        } catch (err) {
            console.error("상태 업데이트 실패:", err);
            showMsg(item.reserve_id, "상태 변경에 실패했습니다.");
        }
    };


    const formatDate = (isoString) => {
        const date = new Date(isoString);
        // KST = UTC+9 → 9시간 더한 뒤 UTC 기반 게터 사용
        const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
        const yyyy = kst.getFullYear();
        const mm = String(kst.getMonth() + 1).padStart(2, "0");
        const dd = String(kst.getDate()).padStart(2, "0");
        const hh = String(kst.getHours()).padStart(2, "0");
        const mi = String(kst.getMinutes()).padStart(2, "0");

        return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    };



    return (
        <div className="bg-gray-100 flex h-full">
            <style>
                {`
                    .scrollbar-none::-webkit-scrollbar { display: none; }
                `}
            </style>
            <div className="bg-white w-full overflow-auto scrollbar-none">
                {/* 로딩 화면 */}
                <div className=''>
                    <div className="p-4">
                        <div className="pb-6">
                            <h1 className="text-2xl font-bold pb-2">
                                마케팅 자동화 모드입니다.
                            </h1>
                            <p className="text-gray-500 break-keep">
                                언제 소셜 채널에 콘텐츠를 업데이트할지 고민하지 마세요.
                            </p>
                            <p className="text-gray-500 break-keep pt-1">
                                AI가 지금 상황에 최적화된 마케팅 광고를 선정합니다. 
                                광고예약을 설정하시면 광고 업로드를 AI가 자동으로 수행하며 고객님은 그때그때 확인만 해주세요.
                            </p>
                            <p className="text-gray-400 break-keep pt-1 text-sm">
                                알림 설정 : 설정 &gt; 앱/애플리케이션 &gt; wizmarket &gt; 알림 &gt; 알림 허용 
                            </p>
                        </div>
                        <div className="w-full items-center justify-center text-center px-2 ">
                            <button className="py-3 px-1 text-white bg-[#7864F9] w-full rounded-lg" onClick={openSheet}>
                                AI 광고 예약 만들기 +
                            </button>
                        </div>
                        <h2 className="font-bold py-6">AI 광고예약 목록</h2>
                        <div className="space-y-4">
                            <div className="space-y-4">
                                {reserveList.map((item) => (
                                    <div key={item.reserve_id} className="flex border justify-between items-center rounded-lg">
                                        <div className="p-2 pb-4 rounded-lg flex flex-col gap-3 bg-white">
                                            {/* 만든 날짜 범위 */}
                                            <div className="text-black px-2 py-1 rounded w-fit">
                                                <p>{formatDate(item.created_at)} 등록</p>
                                            </div>
                                            {/* 날짜 범위 */}
                                            <div className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium  px-2.5 py-1 rounded w-fit">
                                                {item.start_date} ~ {item.end_date}
                                            </div>
                                            {/* 상단 태그 정보 */}
                                            <div className="flex flex-wrap gap-2">
                                                <span className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded">
                                                    {item.repeat_type === "daily"
                                                        ? `매일 ${item.repeat_count}회`
                                                        : item.repeat_type === "weekly"
                                                            ? `주 ${item.repeat_count}회`
                                                            : `월 ${item.repeat_count}회`}
                                                </span>

                                                {/* daily: 각각 다른 시간 표시 */}
                                                {item.repeat_type === "daily" && item.upload_times.map((time, i) => {
                                                    const [hour, minute] = time.split(":").map(Number);
                                                    const ampm = hour < 12 ? "AM" : "PM";
                                                    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
                                                    const formattedTime = `${ampm} ${hour12}:${minute.toString().padStart(2, "0")}`;

                                                    return (
                                                        <span key={i} className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded">
                                                            {formattedTime}
                                                        </span>
                                                    );
                                                })}

                                                {/* weekly: 요일만 반복, 시간은 upload_times[0] 하나만 사용 */}
                                                {item.repeat_type === "weekly" &&
                                                    item.weekly_days?.map((day, i) => {
                                                        const dayKoreanMap = {
                                                            "Mon": "월",
                                                            "Tue": "화",
                                                            "Wed": "수",
                                                            "Thu": "목",
                                                            "Fri": "금",
                                                            "Sat": "토",
                                                            "Sun": "일",
                                                        };
                                                        const koreanDay = dayKoreanMap[day] || day;

                                                        const time = item.upload_times?.[0] ?? "";
                                                        const [hStr = "0", mStr = "0"] = (typeof time === "string" ? time : "").split(":");
                                                        const hour = Number(hStr) || 0;
                                                        const minute = Number(mStr) || 0;
                                                        const ampm = hour < 12 ? "AM" : "PM";
                                                        const hour12 = hour % 12 === 0 ? 12 : hour % 12;
                                                        const formattedTime = `${ampm} ${hour12}:${String(minute).padStart(2, "0")}`;

                                                        return (
                                                            <span key={i} className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded">
                                                                {koreanDay} {formattedTime}
                                                            </span>
                                                        );
                                                    })
                                                }


                                                {/* monthly: 날짜만 반복, 시간은 upload_times[0] 하나만 사용 */}
                                                {/* monthly: 날짜만 반복, 시간은 upload_times[0] 하나만 사용 */}
                                                {item.repeat_type === "monthly" && Array.isArray(item.monthly_days) &&
                                                    item.monthly_days.map((day, i) => {
                                                        const time = item.upload_times?.[0] || "";
                                                        const [hour = 0, minute = 0] = time.split(":").map((n) => Number(n));
                                                        const ampm = hour < 12 ? "AM" : "PM";
                                                        const hour12 = hour % 12 === 0 ? 12 : hour % 12;
                                                        const formattedTime = `${ampm} ${hour12}:${String(minute).padStart(2, "0")}`;

                                                        // day가 1~31 숫자/숫자문자열이면 그대로, ISO 날짜면 일(day-of-month)만 추출
                                                        const getDayNumber = (d) => {
                                                            if (typeof d === "number") return d;
                                                            if (typeof d === "string") {
                                                                if (/^\d{1,2}$/.test(d)) return Number(d); // "1"~"31"
                                                                const dt = new Date(d.includes("T") ? d : `${d}T00:00:00`);
                                                                if (!isNaN(dt)) return dt.getDate();
                                                            }
                                                            return d; // 예외: 원본 그대로
                                                        };

                                                        const dayNum = getDayNumber(day);

                                                        return (
                                                            <span key={i} className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded">
                                                                {dayNum}일 {formattedTime}
                                                            </span>
                                                        );
                                                    })
                                                }

                                            </div>


                                            {/* 상태 버튼 */}
                                            {(() => {
                                                const futureStart = isFutureStartDate(item.start_date);
                                                const expired = isExpiredEndDate(item.end_date);

                                                // 시작일이 미래면 화면상 강제 '대기 중'
                                                const effectiveActive = futureStart ? 0 : item.is_active;

                                                const statusLabel = expired
                                                    ? "기간 만료"
                                                    : (effectiveActive === 1 ? "실행 중" : "대기 중");

                                                const btnClass = expired
                                                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                    : (effectiveActive === 1 ? "bg-[#7864F9] text-white" : "bg-gray-300 text-gray-700");

                                                return (
                                                    <>
                                                        <div className="pt-1">
                                                            <button
                                                                onClick={() => handleStatusClick(item)}
                                                                className={`text-lg font-semibold px-4 py-1 rounded-xl flex items-center gap-2 w-fit ${btnClass}`}
                                                            >
                                                                {statusLabel}
                                                                <span className="text-lg pl-4">
                                                                    {expired
                                                                        ? "🔒"
                                                                        : (effectiveActive === 1 ? "⏸" : <img src={Reserve} alt="재생" className="" />)}
                                                                </span>
                                                            </button>
                                                        </div>

                                                        {messages[item.reserve_id] && (
                                                            <p className="mt-2 text-sm text-[#7864F9]">
                                                                {messages[item.reserve_id]}
                                                            </p>
                                                        )}
                                                    </>
                                                );
                                            })()}


                                        </div>
                                        <div>
                                            <img
                                                src={Next}
                                                className="w-6 h-6 cursor-pointer"
                                                alt="수정하기"
                                                onClick={() => openEditSheet(item)}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* <button onClick={handlePushCheck}>
                            임시버튼
                        </button> */}
                        {/* 바텀시트 */}
                        <BottomSheet isOpen={isSheetOpen} onClose={closeSheet} height="h-[90vh]">
                            <AdsReserveContent
                                onClose={closeSheet}
                                onCreated={handleReserveCreated}
                            />
                        </BottomSheet>
                        <BottomSheet isOpen={isEditSheetOpen} onClose={closeEditSheet} height="h-[90vh]">
                            <AdsReserveContent
                                onClose={closeEditSheet}
                                mode="edit" // ✅ 구분용
                                initialData={editItem} // ✅ 초기값 전달
                                onDeleted={handleReserveDeleted}
                                onUpdated={handleReserveUpdated}
                            />
                        </BottomSheet>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdsReserve;
