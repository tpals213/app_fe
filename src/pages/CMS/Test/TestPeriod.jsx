// src/pages/Admin/TestPeriod.jsx
import React, { useState, useCallback } from "react";
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";
import "react-day-picker/dist/style.css";
import PeriodCss from "../../../styles/period.css"

const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

const formatKstDate = (date) => {
    if (!date) return "-";
    const y = date.getFullYear();
    const m = `${date.getMonth() + 1}`.padStart(2, "0");
    const d = `${date.getDate()}`.padStart(2, "0");
    return `${y}.${m}.${d}`;
};

const TestPeriod = () => {
    const [range, setRange] = useState({ from: undefined, to: undefined });

    const handleDayClick = useCallback(
        (day) => {
            const { from, to } = range;

            // 1) 아무것도 선택 안 된 상태 → 첫 클릭 = 시작일
            if (!from && !to) {
                setRange({ from: day, to: undefined });
                return;
            }

            // 2) 시작만 있고 종료가 없는 상태 (두 번째 클릭)
            if (from && !to) {
                if (isSameDay(day, from)) {
                    // 같은 날짜 재클릭 → 당일 기간
                    setRange({ from, to: day });
                    return;
                }

                // 다른 날짜 → 종료일
                if (day > from) {
                    setRange({ from, to: day });
                } else {
                    // 역순이면 from/to 정리
                    setRange({ from: day, to: from });
                }
                return;
            }

            // 3) 시작/종료가 모두 있는 상태 (세 번째 클릭부터)
            //    → 항상 "새 시작일"로 리셋
            setRange({ from: day, to: undefined });
        },
        [range]
    );

    const canApply = !!(range.from && range.to);

    const handleApply = () => {
        if (!canApply) return;
        alert(
            `선택된 기간: ${formatKstDate(range.from)} ~ ${formatKstDate(
                range.to
            )}`
        );
    };

    const handleReset = () => {
        setRange({ from: undefined, to: undefined });
    };

    // 🔹 DayPicker 에 줄 range 하이라이트용 modifier들
    const modifiers = {
        selectedRange:
            range.from && range.to ? { from: range.from, to: range.to } : undefined,
        rangeStart: range.from,
        rangeEnd: range.to,
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
            <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md">
                <h2 className="text-base font-semibold text-neutral-900 mb-4">
                    기간 선택 테스트 (TestPeriod)
                </h2>

                <div className="border border-neutral-200 rounded-xl p-4 bg-neutral-50/70">
                    <DayPicker
                        // ✅ range 모드 대신 single 모드
                        mode="single"
                        locale={ko}
                        month={range.from || new Date()}
                        selected={range.from || undefined}
                        onDayClick={handleDayClick}
                        numberOfMonths={1}
                        weekStartsOn={0}
                        modifiers={modifiers}
                        modifiersClassNames={{
                            selectedRange: "rdp-selected-range",
                            rangeStart: "rdp-range-start",
                            rangeEnd: "rdp-range-end",
                        }}
                    />
                </div>

                {/* 선택 요약 */}
                <div className="mt-4 flex flex-col gap-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-neutral-500">시작일</span>
                        <span className="font-medium text-neutral-900">
                            {formatKstDate(range.from)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-neutral-500">종료일</span>
                        <span className="font-medium text-neutral-900">
                            {formatKstDate(range.to)}
                        </span>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="px-3 h-9 rounded-full border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                        초기화
                    </button>
                    <button
                        type="button"
                        onClick={handleApply}
                        disabled={!canApply}
                        className={`px-4 h-9 rounded-full text-xs font-medium ${canApply
                                ? "bg-[#7864F9] text-white hover:bg-[#6750F5]"
                                : "bg-[#7864F91A] text-[#7864F9] cursor-not-allowed"
                            }`}
                    >
                        적용
                    </button>
                </div>

                <p className="mt-3 text-[11px] text-neutral-500">
                    ※ 시작일과 종료일이 모두 선택되어야만 적용 버튼이 활성화됩니다.
                    <br />
                    (3번째 클릭부터는 항상 새 시작일로 다시 선택)
                </p>
            </div>
        </div>
    );
};

export default TestPeriod;
