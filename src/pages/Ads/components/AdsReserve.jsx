// src/pages/Ads/Reserve/AdsReserve.jsx
import React, { useEffect, useState } from "react";
// import Back from "../../assets/image/login/back_icon.svg";
import Next from "../../../assets/image/main/next.png";
import Reserve from "../../../assets/image/main/reserve.png";
import axios from "axios";
import "../../../styles/scroll.css";
import BottomSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import AdsReserveContent from "./detailComponents/AdsReserveContent";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { SingleButton } from "../../../assets/components/ButtonGroup";

const TAB_CONFIG = [
    { key: "running", label: "예약 실행 중" },
    { key: "waiting", label: "예약 대기 중" },
    { key: "expired", label: "예약 만료" },
];

// KST 기준으로 Date 만들기
const toKstDate = (value) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    return new Date(d.getTime() + 9 * 60 * 60 * 1000);
};

const formatDateOnlyDot = (isoString) => {
    const d = toKstDate(isoString) || new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}.${mm}.${dd}`;
};

const isInSameMonth = (isoString, baseMonth) => {
    const d = toKstDate(isoString);
    if (!d) return false;
    return (
        d.getFullYear() === baseMonth.getFullYear() &&
        d.getMonth() === baseMonth.getMonth()
    );
};

const AdsReserve = (data) => {
    const [reserveList, setReserveList] = useState([]);
    const userId = localStorage.getItem("user_id");
    const deviceToken = localStorage.getItem("device_token");
    const deviceData = {
        user_id: Number(userId),
        device_token: deviceToken,
    };

    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const openSheet = () => setIsSheetOpen(true);
    const closeSheet = () => setIsSheetOpen(false);

    const [editItem, setEditItem] = useState(null);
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

    // 탭 / 정렬 / 월 상태
    const [activeTab, setActiveTab] = useState("running"); // running | waiting | expired
    const [sortOrder, setSortOrder] = useState("desc"); // desc=최신순, asc=오래된순
    const [currentMonth, setCurrentMonth] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });

    // 상단 고정
    const { headerRef, headerSpace } = useFixedLayout();

    const isFutureStartDate = (dateStr) => {
        if (!dateStr) return false;
        const d = new Date(
            dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`
        );
        const today = new Date();
        const startOfToday = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );
        return d.getTime() > startOfToday.getTime();
    };

    const isExpiredEndDate = (dateStr) => {
        if (!dateStr) return false;
        const d = new Date(
            dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`
        );
        const today = new Date();
        const startOfToday = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );
        return d.getTime() < startOfToday.getTime();
    };

    const classifyReserve = (item) => {
        const futureStart = isFutureStartDate(item.start_date);
        const expired = isExpiredEndDate(item.end_date);

        if (expired) return "expired"; // end_date 지난 것 → 예약 만료
        if (futureStart) return "waiting"; // start_date 아직 안 온 것 → 예약 대기 중
        return "running"; // 그 외 → 예약 실행 중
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

    // 목록 가져오기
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
                    upload_times:
                        typeof item.upload_times === "string"
                            ? JSON.parse(item.upload_times)
                            : item.upload_times,
                    weekly_days:
                        typeof item.weekly_days === "string"
                            ? JSON.parse(item.weekly_days)
                            : item.weekly_days,
                    monthly_days:
                        typeof item.monthly_days === "string"
                            ? JSON.parse(item.monthly_days)
                            : item.monthly_days,
                }));

                setReserveList(parsedList);
            } catch (error) {
                console.error("예약 리스트 조회 중 오류:", error);
            }
        };

        sendGenerateRequest();
    }, [userId]);

    const handleReserveCreated = (newItem) => {
        const parsedItem = {
            ...newItem,
            upload_times:
                typeof newItem.upload_times === "string"
                    ? JSON.parse(newItem.upload_times)
                    : newItem.upload_times,
            weekly_days:
                typeof newItem.weekly_days === "string"
                    ? JSON.parse(newItem.weekly_days)
                    : newItem.weekly_days,
            monthly_days:
                typeof newItem.monthly_days === "string"
                    ? JSON.parse(newItem.monthly_days)
                    : newItem.monthly_days,
        };

        setReserveList((prev) => [parsedItem, ...prev]);
    };

    const handleReserveDeleted = (deletedId) => {
        setReserveList((prev) =>
            prev.filter((item) => item.reserve_id !== deletedId)
        );
    };

    const handleReserveUpdated = (updatedItem) => {
        const parsedItem = {
            ...updatedItem,
            upload_times:
                typeof updatedItem.upload_times === "string"
                    ? JSON.parse(updatedItem.upload_times)
                    : updatedItem.upload_times,
            weekly_days:
                typeof updatedItem.weekly_days === "string"
                    ? JSON.parse(updatedItem.weekly_days)
                    : updatedItem.weekly_days,
            monthly_days:
                typeof updatedItem.monthly_days === "string"
                    ? JSON.parse(updatedItem.monthly_days)
                    : updatedItem.monthly_days,
        };

        setReserveList((prevList) =>
            prevList.map((item) =>
                item.reserve_id === parsedItem.reserve_id ? parsedItem : item
            )
        );
    };

    // 푸시 알람 예약 활성/비활성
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
            showMsg(
                item.reserve_id,
                "시작일이 아직 도래하지 않아 상태를 변경할 수 없습니다."
            );
            return;
        }
        if (expired) {
            showMsg(
                item.reserve_id,
                "기간이 만료된 예약은 상태를 변경할 수 없습니다."
            );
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
                showMsg(
                    item.reserve_id,
                    "상태 변경에 실패했습니다. 잠시 후 다시 시도해주세요."
                );
            }
        } catch (err) {
            console.error("상태 업데이트 실패:", err);
            showMsg(item.reserve_id, "상태 변경에 실패했습니다.");
        }
    };

    // created_at KST 기준 표현
    const formatDate = (isoString) => {
        const date = new Date(isoString);
        const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
        const yyyy = kst.getFullYear();
        const mm = String(kst.getMonth() + 1).padStart(2, "0");
        const dd = String(kst.getDate()).padStart(2, "0");
        const hh = String(kst.getHours()).padStart(2, "0");
        const mi = String(kst.getMinutes()).padStart(2, "0");

        return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    };

    // 월 이동 / 정렬 토글
    const handlePrevMonth = () => {
        setCurrentMonth(
            (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
        );
    };
    const handleNextMonth = () => {
        setCurrentMonth(
            (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
        );
    };
    const toggleSortOrder = () => {
        setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    };

    const currentMonthLabel = `${currentMonth.getFullYear()}년 ${String(
        currentMonth.getMonth() + 1
    ).padStart(2, "0")}월`;

    // 탭 + 월 + 정렬 적용한 리스트
    const filteredList = (() => {
        const copied = [...reserveList];
        const byTabAndMonth = copied.filter(
            (item) =>
                classifyReserve(item) === activeTab &&
                isInSameMonth(item.created_at, currentMonth)
        );

        byTabAndMonth.sort((a, b) => {
            const da = new Date(a.created_at).getTime();
            const db = new Date(b.created_at).getTime();
            return sortOrder === "desc" ? db - da : da - db;
        });

        return byTabAndMonth;
    })();

    // 날짜별(YYYY.MM.DD) 그룹
    const groupedByDay = filteredList.reduce((acc, item) => {
        const key = formatDateOnlyDot(item.created_at);
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
    }, {});

    const groupedEntries = Object.entries(groupedByDay); // [ [dateLabel, items[]], ... ]

    return (
        <div>
            <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
                <HeaderIconL title="업로드 예약" />
            </div>

            <div
                className="w-full overflow-auto scrollbar-none"
                style={{ paddingTop: headerSpace }}
            >
                {/* 상단 안내 */}
                <div className="p-[16px] text-text-default">
                    <h2 className="text-t2 pb-[8px]">업로드를 잊지 않도록 도와드려요.</h2>
                    <div className="text-b1 text-text-subtler">
                        <p>지정한 일정에 업로드를 안내하는</p>
                        <p>푸시 알림을 보내드립니다.</p>
                    </div>
                </div>

                <SingleButton onClick={openSheet}>예약 알림 만들기</SingleButton>

                <div className="py-[16px]">
                    <div className="bg-surface-light-subtle h-[16px]" />
                </div>

                {/* 예약 알림 목록 타이틀 */}
                <h2 className="text-t2 p-[16px]">예약 알림 목록</h2>

                {/* 탭 영역 (패딩 유지: py-[8px]) */}
                <div className="py-[8px] flex bg-surface-light-white w-full">
                    {TAB_CONFIG.map((t) => {
                        const selected = activeTab === t.key;
                        return (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => setActiveTab(t.key)}
                                className={`pb-[8px] border-b-2 flex-1 ${selected
                                    ? "text-t4 text-text-primary border-border-primary font-semibold"
                                    : "text-b1 text-text-subtler border-transparent"
                                    }`}
                            >
                                {t.label}
                            </button>
                        );
                    })}
                </div>

                {/* 리스트 & 월/정렬 컨트롤 (기존 p-[16px] 유지) */}
                <div className="p-[16px]">
                    {/* 월 이동 + 정렬 토글 */}
                    <div className="flex items-center justify-between mb-[12px]">
                        <div className="flex items-center gap-[8px]">
                            <button
                                type="button"
                                onClick={handlePrevMonth}
                                className="text-b2 text-text-subtler"
                            >
                                {"<"}
                            </button>
                            <span className="text-b2 text-text-default">
                                {currentMonthLabel}
                            </span>
                            <button
                                type="button"
                                onClick={handleNextMonth}
                                className="text-b2 text-text-subtler"
                            >
                                {">"}
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={toggleSortOrder}
                            className="text-b2 text-text-subtler"
                        >
                            {sortOrder === "desc" ? "최신순" : "오래된순"}
                        </button>
                    </div>

                    {/* 월/탭/정렬 적용된 목록 */}
                    <div className="space-y-4">
                        {groupedEntries.length === 0 ? (
                            <p className="text-b2 text-text-subtler">
                                해당 조건의 예약 알림이 없습니다.
                            </p>
                        ) : (
                            groupedEntries.map(([dateLabel, items]) => (
                                <div key={dateLabel} className="space-y-2">
                                    {/* 날짜 헤더 (예: 2025.11.17) */}
                                    <p className="text-b2 text-text-subtler">{dateLabel}</p>

                                    {items.map((item) => (
                                        <div
                                            key={item.reserve_id}
                                            className="flex border justify-between items-center rounded-lg"
                                        >
                                            <div className="p-2 pb-4 rounded-lg flex flex-col gap-3 bg-white">
                                                {/* 등록일 */}
                                                <div className="text-black px-2 py-1 rounded w-fit">
                                                    <p>{formatDate(item.created_at)} 등록</p>
                                                </div>

                                                {/* 기간 */}
                                                <div className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium  px-2.5 py-1 rounded w-fit">
                                                    {item.start_date} ~ {item.end_date}
                                                </div>

                                                {/* 반복 정보 & 시간 태그 */}
                                                <div className="flex flex-wrap gap-2">
                                                    <span className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded">
                                                        {item.repeat_type === "daily"
                                                            ? `매일 ${item.repeat_count}회`
                                                            : item.repeat_type === "weekly"
                                                                ? `주 ${item.repeat_count}회`
                                                                : `월 ${item.repeat_count}회`}
                                                    </span>

                                                    {/* daily: 각각 다른 시간 표시 */}
                                                    {item.repeat_type === "daily" &&
                                                        item.upload_times.map((time, i) => {
                                                            const [hour, minute] = time
                                                                .split(":")
                                                                .map(Number);
                                                            const ampm = hour < 12 ? "오전" : "오후";
                                                            const hour12 =
                                                                hour % 12 === 0 ? 12 : hour % 12;
                                                            const formattedTime = `${ampm} ${hour12}:${minute
                                                                .toString()
                                                                .padStart(2, "0")}`;

                                                            return (
                                                                <span
                                                                    key={i}
                                                                    className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded"
                                                                >
                                                                    {formattedTime}
                                                                </span>
                                                            );
                                                        })}

                                                    {/* weekly: 요일 + 시간 한 번 */}
                                                    {item.repeat_type === "weekly" &&
                                                        item.weekly_days?.map((day, i) => {
                                                            const dayKoreanMap = {
                                                                Mon: "월",
                                                                Tue: "화",
                                                                Wed: "수",
                                                                Thu: "목",
                                                                Fri: "금",
                                                                Sat: "토",
                                                                Sun: "일",
                                                            };
                                                            const koreanDay =
                                                                dayKoreanMap[day] || day;

                                                            const time = item.upload_times?.[0] ?? "";
                                                            const [hStr = "0", mStr = "0"] = (
                                                                typeof time === "string" ? time : ""
                                                            ).split(":");
                                                            const hour = Number(hStr) || 0;
                                                            const minute = Number(mStr) || 0;
                                                            const ampm = hour < 12 ? "오전" : "오후";
                                                            const hour12 =
                                                                hour % 12 === 0 ? 12 : hour % 12;
                                                            const formattedTime = `${ampm} ${hour12}:${String(
                                                                minute
                                                            ).padStart(2, "0")}`;

                                                            return (
                                                                <span
                                                                    key={i}
                                                                    className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded"
                                                                >
                                                                    {koreanDay} {formattedTime}
                                                                </span>
                                                            );
                                                        })}

                                                    {/* monthly: 날짜 + 시간 */}
                                                    {item.repeat_type === "monthly" &&
                                                        Array.isArray(item.monthly_days) &&
                                                        item.monthly_days.map((day, i) => {
                                                            const time = item.upload_times?.[0] || "";
                                                            const [hour = 0, minute = 0] = time
                                                                .split(":")
                                                                .map((n) => Number(n));
                                                            const ampm = hour < 12 ? "오전" : "오후";
                                                            const hour12 =
                                                                hour % 12 === 0 ? 12 : hour % 12;
                                                            const formattedTime = `${ampm} ${hour12}:${String(
                                                                minute
                                                            ).padStart(2, "0")}`;

                                                            const getDayNumber = (d) => {
                                                                if (typeof d === "number") return d;
                                                                if (typeof d === "string") {
                                                                    if (/^\d{1,2}$/.test(d))
                                                                        return Number(d);
                                                                    const dt = new Date(
                                                                        d.includes("T")
                                                                            ? d
                                                                            : `${d}T00:00:00`
                                                                    );
                                                                    if (!Number.isNaN(dt))
                                                                        return dt.getDate();
                                                                }
                                                                return d;
                                                            };

                                                            const dayNum = getDayNumber(day);

                                                            return (
                                                                <span
                                                                    key={i}
                                                                    className="text-[#0095FE] bg-[#E6F4FF] text-sm font-medium px-2.5 py-1 rounded"
                                                                >
                                                                    {dayNum}일 {formattedTime}
                                                                </span>
                                                            );
                                                        })}
                                                </div>

                                                {/* 상태 버튼 */}
                                                {(() => {
                                                    const futureStart = isFutureStartDate(
                                                        item.start_date
                                                    );
                                                    const expired = isExpiredEndDate(
                                                        item.end_date
                                                    );

                                                    const effectiveActive = futureStart
                                                        ? 0
                                                        : item.is_active;

                                                    const statusLabel = expired
                                                        ? "기간 만료"
                                                        : effectiveActive === 1
                                                            ? "실행 중"
                                                            : "대기 중";

                                                    const btnClass = expired
                                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                        : effectiveActive === 1
                                                            ? "bg-[#7864F9] text-white"
                                                            : "bg-gray-300 text-gray-700";

                                                    return (
                                                        <>
                                                            <div className="pt-1">
                                                                <button
                                                                    onClick={() =>
                                                                        handleStatusClick(item)
                                                                    }
                                                                    className={`text-lg font-semibold px-4 py-1 rounded-xl flex items-center gap-2 w-fit ${btnClass}`}
                                                                >
                                                                    {statusLabel}
                                                                    <span className="text-lg pl-4">
                                                                        {expired ? (
                                                                            "🔒"
                                                                        ) : effectiveActive === 1 ? (
                                                                            "⏸"
                                                                        ) : (
                                                                            <img
                                                                                src={Reserve}
                                                                                alt="재생"
                                                                            />
                                                                        )}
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
                            ))
                        )}
                    </div>

                    {/* 바텀시트들 */}
                    <BottomSheet
                        isOpen={isSheetOpen}
                        onClose={closeSheet}
                        height="h-[90vh]"
                    >
                        <AdsReserveContent
                            onClose={closeSheet}
                            onCreated={handleReserveCreated}
                        />
                    </BottomSheet>

                    <BottomSheet
                        isOpen={isEditSheetOpen}
                        onClose={closeEditSheet}
                        height="h-[90vh]"
                    >
                        <AdsReserveContent
                            onClose={closeEditSheet}
                            mode="edit"
                            initialData={editItem}
                            onDeleted={handleReserveDeleted}
                            onUpdated={handleReserveUpdated}
                        />
                    </BottomSheet>
                </div>
            </div>
        </div>
    );
};

export default AdsReserve;
