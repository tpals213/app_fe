// src/pages/MyPage/MyTokenHistory.jsx

import React, { useMemo, useState, useEffect } from "react";

const formatMonthKey = (d) => {
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    return `${y}-${String(m).padStart(2, "0")}`;
};

const formatMonthLabel = (key) => {
    const [y, m] = key.split("-");
    return `${y}. ${m}.`;
};

const formatDayLabel = (d) => {
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${mm}.${dd}`;
};

const MyTokenHistory = ({ events }) => {
    // 1) 이벤트 정리 + 잔액 누적 계산
    const processedEvents = useMemo(() => {
        if (!Array.isArray(events)) return [];

        // 시간 오름차순으로 정렬 후 누적 잔액 계산
        const sortedAsc = [...events].sort(
            (a, b) => new Date(a.event_time) - new Date(b.event_time)
        );

        let balance = 0;
        return sortedAsc.map((ev) => {
            const purchased = Number(ev.purchased_tokens || 0);
            const used = Number(ev.used_tokens || 0);
            const delta = purchased - used; // 구매 + / 사용 -
            balance += delta;

            return {
                ...ev,
                delta,
                balanceAfter: balance,
                dateObj: new Date(ev.event_time),
            };
        });
    }, [events]);

    // 2) 실제로 존재하는 월 목록 (이 월들만 이동 가능)
    const monthList = useMemo(() => {
        const set = new Set();
        processedEvents.forEach((ev) => {
            if (!ev.dateObj || isNaN(ev.dateObj)) return;
            set.add(formatMonthKey(ev.dateObj));
        });
        return Array.from(set).sort(); // 오래된 월 → 최신 월
    }, [processedEvents]);

    // 3) 선택된 월 인덱스 (기본: 가장 최근 월)
    const [monthIndex, setMonthIndex] = useState(0);

    useEffect(() => {
        if (monthList.length > 0) {
            setMonthIndex(monthList.length - 1); // 최신 월
        }
    }, [monthList]);

    // 현재 선택된 월 key
    const currentMonthKey =
        monthList.length > 0 ? monthList[monthIndex] : null;

    // 4) 현재 월에 해당하는 이벤트들만 필터
    const currentMonthEvents = useMemo(() => {
        if (!currentMonthKey) return [];

        const [yStr, mStr] = currentMonthKey.split("-");
        const y = Number(yStr);
        const m = Number(mStr);

        return processedEvents.filter((ev) => {
            const d = ev.dateObj;
            return (
                d.getFullYear() === y && d.getMonth() + 1 === m
            );
        });
    }, [processedEvents, currentMonthKey]);

    // 5) 현재 월 요약 (총 충전 / 총 사용 / 순 잔액)
    const summary = useMemo(() => {
        let totalPurchased = 0;
        let totalUsed = 0;

        currentMonthEvents.forEach((ev) => {
            totalPurchased += Number(ev.purchased_tokens || 0);
            totalUsed += Number(ev.used_tokens || 0);
        });

        const currentBalance = totalPurchased - totalUsed; // 해당 월 기준

        return {
            totalPurchased,
            totalUsed,
            currentBalance,
        };
    }, [currentMonthEvents]);

    // 6) UI용: 날짜별 그룹 (09.30 밑에 여러 줄)
    const groupedByDay = useMemo(() => {
        const groups = {};
        currentMonthEvents.forEach((ev) => {
            const label = formatDayLabel(ev.dateObj);
            if (!groups[label]) groups[label] = [];
            groups[label].push(ev);
        });

        // 날짜 역순으로 정렬, 그 안의 이벤트는 최신이 아래쪽으로
        const entries = Object.entries(groups).sort(
            ([dayA], [dayB]) => (dayA > dayB ? -1 : 1)
        );

        return entries.map(([dayLabel, list]) => ({
            dayLabel,
            events: list.sort(
                (a, b) => a.dateObj - b.dateObj
            ),
        }));
    }, [currentMonthEvents]);

    const handlePrevMonth = () => {
        if (monthIndex <= 0) return;
        setMonthIndex((idx) => idx - 1);
    };

    const handleNextMonth = () => {
        if (monthIndex >= monthList.length - 1) return;
        setMonthIndex((idx) => idx + 1);
    };

    if (!monthList.length) {
        return (
            <div className="px-2">
                <p className="text-center text-sm text-gray-500">
                    아직 토큰 사용/충전 기록이 없습니다.
                </p>
            </div>
        );
    }

    return (
        <div className="px-2 pb-6">
            {/* 월 네비게이션 */}
            <div className="flex items-center justify-center gap-6 mb-4">
                <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={monthIndex <= 0}
                    className={`text-2xl ${monthIndex <= 0 ? "text-gray-300" : "text-gray-600"
                        }`}
                >
                    {"<"}
                </button>
                <div className="text-lg font-semibold text-gray-900">
                    {currentMonthKey ? formatMonthLabel(currentMonthKey) : ""}
                </div>
                <button
                    type="button"
                    onClick={handleNextMonth}
                    disabled={monthIndex >= monthList.length - 1}
                    className={`text-2xl ${monthIndex >= monthList.length - 1
                            ? "text-gray-300"
                            : "text-gray-600"
                        }`}
                >
                    {">"}
                </button>
            </div>

            {/* 상단 요약 카드 */}
            <div className="rounded-2xl overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.06)] mb-6">
                {/* 보유 토큰 수 */}
                <div className="flex items-center justify-between bg-[#5950FF] px-4 py-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        {/* 아이콘 자리 (임시 동그라미) */}
                        <span className="w-6 h-6 rounded-full bg-yellow-300 inline-flex items-center justify-center text-xs">
                            ★
                        </span>
                        <span>보유 토큰 수</span>
                    </div>
                    <div className="text-sm font-semibold text-white">
                        {summary.currentBalance}개
                    </div>
                </div>

                {/* 총 사용 / 총 충전 */}
                <div className="bg-white">
                    <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <span className="text-gray-600">총 사용 토큰</span>
                        <span className="font-semibold text-gray-800">
                            {summary.totalUsed ? `-${summary.totalUsed}개` : "0개"}
                        </span>
                    </div>
                    <div className="border-t border-gray-100" />
                    <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <span className="text-gray-600">총 충전 토큰</span>
                        <span className="font-semibold text-gray-800">
                            {summary.totalPurchased
                                ? `+${summary.totalPurchased}개`
                                : "0개"}
                        </span>
                    </div>
                </div>
            </div>

            {/* 토큰 내역 헤더 */}
            <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-base font-semibold text-gray-900">
                    토큰 내역
                </span>
                {/* 오른쪽 "사용/충전  보유 토큰" 텍스트만 표시 (필터 기능은 추후 필요시 추가) */}
                <span className="text-xs text-gray-400">
                    사용 / 충전  보유 토큰
                </span>
            </div>

            {/* 날짜별 그룹 리스트 */}
            <div className="space-y-4">
                {groupedByDay.map(({ dayLabel, events }) => (
                    <div key={dayLabel}>
                        <div className="text-xs text-gray-500 mb-2">{dayLabel}</div>

                        {events.map((ev, idx) => {
                            const isPurchase = ev.event_type === "purchase";
                            const amount = isPurchase
                                ? ev.purchased_tokens
                                : ev.used_tokens;
                            const sign = isPurchase ? "+" : "-";
                            const amountColor = isPurchase
                                ? "text-[#5950FF]"
                                : "text-gray-700";

                            const title = isPurchase
                                ? `토큰 ${amount}개 구매`
                                : "이미지 생성";

                            return (
                                <div
                                    key={`${dayLabel}-${idx}-${ev.purchase_id ?? ""}-${ev.event_time}`}
                                    className="flex items-center justify-between rounded-2xl bg-[#F5F7FB] px-4 py-3 mb-2"
                                >
                                    <div className="text-sm text-gray-900">{title}</div>
                                    <div className="flex items-center gap-4 text-sm font-semibold">
                                        <span className={amountColor}>
                                            {sign}
                                            {amount}
                                        </span>
                                        <span className="text-gray-500">
                                            {ev.balanceAfter}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MyTokenHistory;
