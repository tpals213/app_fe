import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";

import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";

const WEEK_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

/** Date -> YYYY-MM-DD */
const toIsoDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

/** YYYY-MM-DD -> Date */
const parseIsoDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return new Date(Number(y), Number(m) - 1, Number(d));
};

// ──────────────────────────────────────────────
// Step2 : 기간 + 반복 + 시간
// ──────────────────────────────────────────────
const Reserve2 = ({
  repeatCycle,
  setRepeatCycle,
  repeatCount,
  setRepeatCount,
  start,
  end,
  setStart,
  setEnd,
  selectedWeekdays,
  setSelectedWeekdays,
  selectedDates,
  setSelectedDates,
  timeSelections,
  setTimeSelections,
  repeatTime,
  setRepeatTime,
  openRepeatOptionSheet,
  setOpenRepeatOptionSheet,
  openMonthlyCalendar,
  setOpenMonthlyCalendar,
}) => {
  // 기간 표시용
  const formatDot = (d) => {
    if (!d) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}.${m}.${day}`;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="">
      {/* 알림 기간 */}
      <section className="p-[16px]">
        <h2 className="text-t2 text-text-default pb-[8px]">알림 기간</h2>
        <p className="text-b1 text-text-subtler pb-[24px]">
          선택한 기간에만 전송됩니다. 시작 ~ 종료 날짜를 선택하세요.
        </p>

        <div className="rdp reserve-calendar rounded-[20px] border border-border-default pt-[16px]">
          <DayPicker
            mode="range"
            locale={ko}
            numberOfMonths={1}
            selected={{ from: start ?? undefined, to: end ?? undefined }}
            onSelect={(range) => {
              const from = range?.from ?? null;
              const to = range?.to ?? null;
              setStart(from);
              setEnd(to);
            }}
            disabled={(date) => date < today}
            class="reserve-calendar"
            navLayout="around"
          />
        </div>

        <div
          className="pt-[16px] "
        >
          <div
            className="flex justify-between items-center py-[12px] px-[1px] border border-border-default rounded-[16px]"
          >
            <div className="flex-1 text-center">
              <div className="text-text-subtler pb-[4px] text-b2">시작일</div>
              <div className="text-text-primary text-t2">
                {start ? formatDot(start) : "선택해주세요"}
              </div>
            </div>
            <div className="text-t4 text-text-subtle">~</div>
            <div className="flex-1 text-center">
              <div className="text-text-subtler pb-[4px] text-b2">종료일</div>
              <div className="text-text-primary text-t2">
                {end ? formatDot(end) : "선택해주세요"}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="py-[16px]">
        <div className="bg-surface-light-subtle h-[16px]" />
      </div>

      {/* 알림 반복 */}
      <section className="">
        <div className="px-[16px]">
          <h2 className="text-t2">알림 반복</h2>
          <p className="text-b2 text-text-subtler">
            선택한 항목으로 알림이 반복됩니다.
          </p>

          {/* 시간 / 요일 / 날짜 탭 */}
          <div className="mt-[12px] inline-flex rounded-[999px] bg-surface-light-subtle p-[4px]">
            {[
              { key: "daily", label: "시간" },
              { key: "weekly", label: "요일" },
              { key: "monthly", label: "날짜" },
            ].map((tab) => {
              const sel = repeatCycle === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRepeatCycle(tab.key)}
                  className={`px-[16px] py-[6px] rounded-[999px] text-b2 ${sel
                    ? "bg-[#7864F9] text-white"
                    : "text-text-subtler bg-transparent"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 구분선 */}
        <div className="py-[16px]">
          <div className="bg-surface-light-subtle h-[16px]" />
        </div>

        {/* ▽ 시간 탭 선택 시 (반복 횟수 + 시간 리스트) */}
        {repeatCycle === "daily" && (
          <div className="px-[16px] pb-[16px]">
            {/* 반복 횟수 */}
            <div className="flex items-center justify-between mb-[16px]">
              <span className="text-b2 text-text-subtle">
                반복 횟수 (최대 7개)
              </span>
              <div className="flex items-center gap-[8px]">
                <button
                  type="button"
                  className="w-[28px] h-[28px] rounded-full border border-border-default flex items-center justify-center text-b2"
                  onClick={() =>
                    setRepeatCount((c) => (c > 0 ? Math.max(0, c - 1) : 0))
                  }
                >
                  -
                </button>
                <span className="w-[16px] text-center text-b2">
                  {repeatCount}
                </span>
                <button
                  type="button"
                  className="w-[28px] h-[28px] rounded-full border border-border-primary text-b2 text-text-primary flex items-center justify-center"
                  onClick={() => setRepeatCount((c) => (c < 7 ? c + 1 : c))}
                >
                  +
                </button>
              </div>
            </div>

            {/* 알림 시간 리스트 */}
            {repeatCount > 0 && (
              <div className="space-y-[8px] pr-[4px]">
                {Array.from({ length: repeatCount }, (_, idx) => (
                  <div key={idx} className="flex items-center gap-[8px]">
                    <span className="w-[32px] text-b2 text-text-subtle">
                      {idx + 1}회
                    </span>
                    <input
                      type="time"
                      className="flex-1 h-[44px] border border-border-default rounded-[12px] px-[12px] text-b2 text-text-default"
                      value={timeSelections[idx] || ""}
                      onChange={(e) => {
                        const newTimes = [...timeSelections];
                        newTimes[idx] = e.target.value;
                        setTimeSelections(newTimes);
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ▽ 요일 탭 선택 시 (반복 요일 + 시간 1개) */}
        {repeatCycle === "weekly" && (
          <div className="px-[16px] pb-[16px]">
            {/* 반복 요일 */}
            <div className="mb-[12px]">
              <p className="text-b2 text-text-subtle mb-[8px]">반복 요일</p>
              <div className="flex gap-[8px] flex-wrap">
                {WEEK_LABELS.map((label) => {
                  const selected = selectedWeekdays.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        if (selected) {
                          setSelectedWeekdays((prev) =>
                            prev.filter((v) => v !== label)
                          );
                        } else {
                          setSelectedWeekdays((prev) => [...prev, label]);
                        }
                      }}
                      className={`w-[36px] h-[36px] rounded-full border text-c2 ${selected
                        ? "border-[#7864F9] bg-[#F2EFFF] text-[#4B3FEA]"
                        : "border-border-default text-text-subtle"
                        }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 알림 시간 (1개) */}
            <div>
              <p className="text-b2 text-text-subtle mb-[8px]">알림 시간</p>
              <input
                type="time"
                className="w-full h-[44px] border border-border-default rounded-[12px] px-[12px] text-b2 text-text-default"
                value={repeatTime}
                onChange={(e) => setRepeatTime(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* ▽ 날짜 탭 선택 시 (반복 날짜 선택 버튼 + 시간 1개) */}
        {repeatCycle === "monthly" && (
          <div className="px-[16px] pb-[16px]">
            {/* 반복 날짜 */}
            <div className="mb-[12px]">
              <p className="text-b2 text-text-subtle mb-[8px]">반복 날짜</p>
              <button
                type="button"
                className="w-full h-[44px] border border-border-default rounded-[12px] px-[12px] flex items-center justify-between text-b2 text-text-default"
                onClick={() => setOpenMonthlyCalendar(true)}
              >
                <span className="truncate">
                  {selectedDates.length > 0
                    ? selectedDates
                      .slice()
                      .sort()
                      .map((iso) => {
                        const d = parseIsoDate(iso);
                        return `${d.getDate()}일`;
                      })
                      .join(", ")
                    : "날짜를 선택해주세요"}
                </span>
                <span className="text-c2 text-text-subtler">선택</span>
              </button>
            </div>

            {/* 알림 시간 (1개) */}
            <div>
              <p className="text-b2 text-text-subtle mb-[8px]">알림 시간</p>
              <input
                type="time"
                className="w-full h-[44px] border border-border-default rounded-[12px] px-[12px] text-b2 text-text-default"
                value={repeatTime}
                onChange={(e) => setRepeatTime(e.target.value)}
              />
            </div>
          </div>
        )}
      </section>

      {/* 날짜 탭에서 사용하는 반복 날짜 선택 바텀시트 */}
      {repeatCycle === "monthly" && (
        <BottomSheet
          open={openMonthlyCalendar}
          onClose={() => setOpenMonthlyCalendar(false)}
          title="반복 날짜 선택"
        >
          <div className="pt-[8px] pb-[16px]">
            <DayPicker
              mode="multiple"
              locale={ko}
              selected={selectedDates.map(parseIsoDate)}
              onSelect={(dates) => {
                const isoList = (dates ?? []).map(toIsoDate);
                setSelectedDates(isoList);
              }}
              disabled={(date) =>
                (start && date < start) || (end && date > end)
              }
            />
          </div>

          <button
            type="button"
            className="w-full h-[48px] rounded-[16px] bg-[#7864F9] text-white text-b2"
            onClick={() => setOpenMonthlyCalendar(false)}
          >
            완료
          </button>
        </BottomSheet>
      )}
    </div>
  );
};

export default Reserve2