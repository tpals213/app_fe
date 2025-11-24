// src/pages/Ads/Reserve/AdsReserve.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../../styles/scroll.css";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { SingleButton, TwinColumn } from "../../../assets/components/ButtonGroup";
import left from "../../../assets/icons/Chevron/left_black.svg";
import right from "../../../assets/icons/Chevron/right_black.svg";
import swap from "../../../assets/icons/Arrow/swap.svg";
import ReserveCard from "../../../assets/components/ReserveGroup";
import Popup from "../../../assets/components/PopupGroup";
import { useToast } from "../../../assets/components/ToastGroup";
import error from "../../../assets/icons/warning/error_gray.svg";

const TAB_CONFIG = [
    { key: "running", label: "예약 실행 중" },
    { key: "waiting", label: "예약 대기 중" },
    { key: "expired", label: "예약 만료" },
];

// 탭별 빈 상태 문구
const EMPTY_TEXT = {
    running: "예약 실행 중인 목록이 없어요",
    waiting: "예약 대기 중인 목록이 없어요",
    expired: "예약 만료된 목록이 없어요",
};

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

// YYYY-MM-DD / ISO → YYYY.MM.DD
const formatYmdToDot = (dateStr) => {
    if (!dateStr) return "";
    if (dateStr.includes(".")) return dateStr; // 이미 포맷돼 있으면 그대로

    const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}.${mm}.${dd}`;
};

const AdsReserve = () => {
    const [reserveList, setReserveList] = useState([]);

    // 삭제 팝업 상태
    const [openDelete, setOpenDelete] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    // 월 범위 상태 (최초/마지막)
    const [minMonth, setMinMonth] = useState(null);
    const [maxMonth, setMaxMonth] = useState(null);

    const userId = localStorage.getItem("user_id");

    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useToast();

    const onCreate = () => {
        navigate("/ads/reserve/create");
    };

    const handleEdit = (item) => {
        navigate("/ads/reserve/update", {
            state: { initialData: item },
        });
    };

    // 삭제
    const handleOpenDeletePopup = (item) => {
        setDeleteTarget(item);
        setOpenDelete(true);
    };

    const handleCloseDeletePopup = () => {
        setOpenDelete(false);
        setDeleteTarget(null);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        const reserveId = deleteTarget.reserve_id;
        const payload = { reserve_id: reserveId };

        try {
            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/delete`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            // 로컬 리스트에서 삭제
            setReserveList((prev) =>
                prev.filter((item) => item.reserve_id !== reserveId)
            );

            // 삭제 성공 토스트
            showToast("삭제되었습니다.", {
                placement: "bottom",
                bottomOffset: "68px",
            });
        } catch (err) {
            console.error("예약 삭제 실패:", err);
            alert("예약 삭제에 실패했습니다.");
        } finally {
            handleCloseDeletePopup();
        }
    };

    // 생성/수정 완료 후 리다이렉트되었을 때 토스트 처리
    useEffect(() => {
        if (location.state && location.state.toast) {
            showToast(location.state.toast, {
                placement: "bottom",
                bottomOffset: "68px",
            });

            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location, navigate, showToast]);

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

                // ✅ minMonth / maxMonth 계산 (created_at 기준)
                if (parsedList.length > 0) {
                    const monthList = parsedList.map((item) => {
                        const d = new Date(item.created_at);
                        return new Date(d.getFullYear(), d.getMonth(), 1);
                    });
                    const times = monthList.map((m) => m.getTime());
                    const min = new Date(Math.min(...times));
                    const max = new Date(Math.max(...times));

                    setMinMonth(min);
                    setMaxMonth(max);

                    // 현재 월이 범위를 벗어나 있으면 안쪽으로 보정
                    setCurrentMonth((prev) => {
                        if (prev.getTime() < min.getTime()) return min;
                        if (prev.getTime() > max.getTime()) return max;
                        return prev;
                    });
                } else {
                    setMinMonth(null);
                    setMaxMonth(null);
                }
            } catch (error) {
                console.error("예약 리스트 조회 중 오류:", error);
            }
        };

        sendGenerateRequest();
    }, [userId]);

    // 월 이동 / 정렬 토글
    const handlePrevMonth = () => {
        if (!minMonth) return;
        const isAtMin =
            currentMonth.getFullYear() === minMonth.getFullYear() &&
            currentMonth.getMonth() === minMonth.getMonth();
        if (isAtMin) return;

        setCurrentMonth(
            (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
        );
    };

    const handleNextMonth = () => {
        if (!maxMonth) return;
        const isAtMax =
            currentMonth.getFullYear() === maxMonth.getFullYear() &&
            currentMonth.getMonth() === maxMonth.getMonth();
        if (isAtMax) return;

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

    // ✅ 월 이동 가능 여부
    let canGoPrevMonth = false;
    let canGoNextMonth = false;
    if (minMonth && maxMonth) {
        const curKey = currentMonth.getFullYear() * 12 + currentMonth.getMonth();
        const minKey = minMonth.getFullYear() * 12 + minMonth.getMonth();
        const maxKey = maxMonth.getFullYear() * 12 + maxMonth.getMonth();
        canGoPrevMonth = curKey > minKey;
        canGoNextMonth = curKey < maxKey;
    }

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
    const hasData = groupedEntries.length > 0; // ✅ 리스트 데이터 존재 여부

    return (
        <div>
            <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10 bg-bg-white">
                <HeaderIconL title="업로드 예약" />


                {/* 상단 안내 */}
                <div className="p-[16px] text-text-default">
                    <h2 className="text-t2 pb-[8px]">업로드를 잊지 않도록 도와드려요.</h2>
                    <div className="text-b1 text-text-subtler">
                        <p>지정한 일정에 업로드를 안내하는</p>
                        <p>푸시 알림을 보내드립니다.</p>
                    </div>
                </div>

                <SingleButton onClick={onCreate}>예약 알림 만들기</SingleButton>

                <div className="py-[16px]">
                    <div className="bg-surface-light-subtle h-[16px]" />
                </div>

                {/* 예약 알림 목록 타이틀 */}
                <h2 className="text-t2 p-[16px]">예약 알림 목록</h2>

                {/* 탭 영역 */}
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
            </div>

            <div
                className="w-full overflow-auto scrollbar-none"
                style={{ paddingTop: headerSpace }}
            >
                {/* 리스트 & 월/정렬 컨트롤 */}
                <div className="p-[16px] space-y-[24px]">
                    {/* 월 이동 + 정렬 토글 */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center text-t3 text-text-subtle gap-[8px]">
                            <button
                                type="button"
                                onClick={canGoPrevMonth ? handlePrevMonth : undefined}
                                disabled={!canGoPrevMonth}
                                className={!canGoPrevMonth ? "opacity-30 cursor-default" : ""}
                            >
                                <img src={left} alt="" className="w-[24px] h-[24px]" />
                            </button>
                            <span>{currentMonthLabel}</span>
                            <button
                                type="button"
                                onClick={canGoNextMonth ? handleNextMonth : undefined}
                                disabled={!canGoNextMonth}
                                className={!canGoNextMonth ? "opacity-30 cursor-default" : ""}
                            >
                                <img src={right} alt="" className="w-[24px] h-[24px]" />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={hasData ? toggleSortOrder : undefined}
                            disabled={!hasData}
                            className={`text-b1 flex items-center ${hasData ? "text-text-subtle" : "text-text-disabled"
                                }`}
                        >
                            {sortOrder === "desc" ? "최신순" : "오래된순"}
                            <img src={swap} alt="" className="h-[32px]" />
                        </button>
                    </div>

                    {/* 월/탭/정렬 적용된 목록 */}
                    <div className="space-y-[24px]">
                        {!hasData ? (
                            // 데이터 없을 때: 가운데 정렬
                            <div className="flex flex-col items-center justify-center py-[24px] gap-[16px]">
                                <img
                                    src={error}
                                    alt="데이터 없음"
                                    className="h-[48px]"
                                />
                                <p className="text-b2 text-text-subtler">
                                    {EMPTY_TEXT[activeTab] || "목록이 없어요"}
                                </p>
                            </div>
                        ) : (
                            groupedEntries.map(([dateLabel, items]) => (
                                <div key={dateLabel} className="space-y-[12px]">
                                    {/* 날짜 헤더 (예: 2025.11.17) */}
                                    <p className="text-b1 text-text-subtle pb-[4px]">
                                        {dateLabel}
                                    </p>

                                    {items.map((item) => (
                                        <ReserveCard
                                            key={item.reserve_id}
                                            title={item.title}
                                            startDate={formatYmdToDot(item.start_date)}
                                            endDate={formatYmdToDot(item.end_date)}
                                            weeklyDays={item.weekly_days || []}
                                            monthlyDays={item.monthly_days || []}
                                            uploadTimes={item.upload_times || []}
                                            straight={item.straight}
                                            onDelete={() => handleOpenDeletePopup(item)}
                                            onEdit={() => handleEdit(item)}
                                        />
                                    ))}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <Popup
                isOpen={openDelete}
                onClose={handleCloseDeletePopup}
                title="예약 알림을 삭제하시겠습니까?"
                subtitle={
                    deleteTarget ? `${deleteTarget.title} 알림을 삭제합니다.` : ""
                }
                renderButtons={
                    <TwinColumn
                        topType="alert"
                        topText="네, 삭제할래요"
                        bottomType="empty"
                        bottomText="아니요"
                        onTop={handleConfirmDelete}
                        onBottom={handleCloseDeletePopup}
                    />
                }
            />
        </div>
    );
};

export default AdsReserve;
