import React, { useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";

import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import SectionTitle from "../../../../assets/components/TitleGroup";
import add from "../../../../assets/icons/add.svg";
import remove from "../../../../assets/icons/remove.svg";
import { SimpleButton } from "../../../../assets/components/ButtonGroup";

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
  setOpenMonthlyCalendar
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

  const weeklyCount = selectedWeekdays.length;
  const monthlyCount = selectedDates.length;

  // DayPicker가 쓰는 range 상태 (from/to)
  const [range, setRange] = useState(() => {
    if (!start && !end) return undefined;
    return {
      from: start ?? end ?? undefined,
      to: end ?? start ?? undefined,
    };
  });

  // DayPicker selected 값에 맞춰서 start/end 동기화
  useEffect(() => {
    if (!range?.from) {
      setStart(null);
      setEnd(null);
      return;
    }
    // to가 없으면 from만 선택된 상태 → start = from, end = null
    setStart(range.from);
    setEnd(range.to ?? null);
  }, [range, setStart, setEnd]);

  return (
    <div className="">
      {/* 알림 기간 */}
      <section className="p-[16px]">
        <h2 className="text-t2 text-text-default pb-[8px]">알림 기간</h2>
        <p className="text-b1 text-text-subtler pb-[24px]">
          선택한 기간에만 전송됩니다. 시작 ~ 종료 날짜를 선택하세요.
        </p>

        {/* 캘린더 */}
        <div className="w-full rounded-[20px] border border-border-default p-[8px] flex justify-center">
          <DayPicker
            required
            mode="range"
            locale={ko}
            numberOfMonths={1}
            selected={range}              // DayPicker가 보여주는 그대로
            onSelect={(nextRange) => {    // DayPicker가 주는 selected를 그대로 반영
              if (!nextRange?.from) return;
              setRange(nextRange);
            }}
            disabled={(date) => date < today}
            navLayout="around"
          />
        </div>

        {/* 선택된 날짜 요약 */}
        <div className="pt-[16px]">
          <div className="flex justify-between items-center py-[12px] px-[16px] border border-border-default rounded-[16px]">
            <div className="flex-1 text-center">
              <div className="text-text-subtler pb-[4px] text-b2">시작일</div>
              {start ? (
                <div className="text-text-primary text-t4">
                  {formatDot(start)}
                </div>
              ) : (
                <p className="text-t4 text-text-subtler">선택해주세요</p>
              )}
            </div>
            <div className="text-t4 text-text-subtle">~</div>
            <div className="flex-1 text-center">
              <div className="text-text-subtler pb-[4px] text-b2">종료일</div>
              {end ? (
                <div className="text-text-primary text-t4">
                  {formatDot(end)}
                </div>
              ) : (
                <p className="text-t4 text-text-subtler">선택해주세요</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* start & end 둘 다 선택되기 전까진 알림 반복 전체를 숨김 */}
      {start && (
        <>
          <div className="py-[16px]">
            <div className="bg-bg-white-subtle h-[16px]" />
          </div>

          {/* 알림 반복 */}
          <section className="">
            <div className="p-[16px]">
              <h2 className="text-t2 text-text-default pb-[8px]">알림 반복</h2>
              <p className="text-b1 text-text-subtler pb-[24px]">
                선택한 항목으로 알림이 반복됩니다.
              </p>

              {/* 시간 / 요일 / 날짜 탭 - SimpleButton 사용 */}
              <div className="flex gap-[8px]">
                {[
                  { key: "daily", label: "시간" },
                  { key: "weekly", label: "요일" },
                  { key: "monthly", label: "날짜" },
                ].map((tab) => {
                  const isSelected = repeatCycle === tab.key;
                  return (
                    <SimpleButton
                      label={tab.label}
                      key={tab.key}
                      type={isSelected ? "select" : "unselect"}
                      onClick={() => {
                        // 같은 버튼 다시 누르면 해제
                        if (repeatCycle === tab.key) {
                          setRepeatCycle("");
                          // daily 해제 시 count도 0으로 정리
                          if (tab.key === "daily") {
                            setRepeatCount(0);
                          }
                          return;
                        }

                        setRepeatCycle(tab.key); // 다른 탭 선택

                        if (tab.key === "daily") { // daily 선택 시 기본 1
                          setRepeatCount((prev) => (prev > 0 ? prev : 1));
                        } else { // weekly / monthly 선택 시 0
                          setRepeatCount(0);
                        }
                      }}
                      className="flex-1"
                    />
                  );
                })}
              </div>
            </div>

            {/* 아무 탭도 선택 안 했을 때는 아래 상세 영역(반복 횟수/시간/요일/날짜) 숨김 */}
            {repeatCycle && (
              <>

                {/* 시간 탭 선택 시 (반복 횟수만큼 시간 리스트) */}
                {repeatCycle === "daily" && (
                  <>
                    {/* 반복 횟수 : 세 모드 공통 사용 */}
                    <div className="p-[16px] pt-[8px]">
                      <div className="flex items-center justify-between p-[16px] rounded-[16px] bg-bg-white-subtle">
                        <div className="text-text-default text-b1 flex gap-1">
                          반복 횟수
                          <span className="text-text-subtler">(최대 7개)</span>
                        </div>
                        <div className="flex items-center gap-[8px]">
                          <button
                            type="button"
                            className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-b2 bg-btn-secondary-fill"
                            onClick={() =>
                              setRepeatCount((c) =>
                                c > 1 ? Math.max(0, c - 1) : 1
                              )
                            }
                          >
                            <img src={remove} alt="remove" />
                          </button>
                          <span className="w-[16px] text-center text-b2">
                            {repeatCount}
                          </span>
                          <button
                            type="button"
                            className="w-[28px] h-[28px] rounded-full bg-btn-secondary-fill text-b2 text-text-primary flex items-center justify-center"
                            onClick={() =>
                              setRepeatCount((c) => (c < 7 ? c + 1 : c))
                            }
                          >
                            <img src={add} alt="add" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 구분선 */}
                    <div className="py-[16px]">
                      <div className="bg-bg-white-subtle h-[16px]" />
                    </div>

                    <div>
                      {repeatCount > 0 && (
                        <div className="p-[16px] space-y-[20px]">
                          <SectionTitle
                            title="알림 시간"
                            subTitle="선택한 항목으로 알림이 반복됩니다."
                            className="pb-[4px]"
                          />
                          {Array.from({ length: repeatCount }, (_, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-[16px]"
                            >
                              <span className="w-[40px] text-b1 text-text-subtle text-center">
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
                  </>
                )}

                {/* 요일 탭 선택 시 (반복 요일 + 시간 1개) */}
                {repeatCycle === "weekly" && (
                  <>
                    {/* 반복 요일 */}
                    <div className="p-[16px] pt-[8px]">
                      <div className="items-center  p-[16px] rounded-[16px] bg-bg-white-subtle">
                        <p className="text-b1 text-text-default pb-[12px]">
                          반복 요일
                        </p>
                        <div className="flex justify-between gap-[8px] flex-wrap">
                          {WEEK_LABELS.map((label) => {
                            const selected = selectedWeekdays.includes(label);
                            return (
                              <button
                                key={label}
                                type="button"
                                onClick={() => {
                                  if (selected) {
                                    setSelectedWeekdays((prev) => prev.filter((v) => v !== label));
                                  } else {
                                    // 선택 개수 = 반복 횟수 (원하면 7개 정도로 상한만 둠)
                                    setSelectedWeekdays((prev) => {
                                      if (prev.length >= 7) return prev; // 상한 없애려면 이 줄 삭제
                                      return [...prev, label];
                                    });
                                  }
                                }}
                                className={`w-[36px] h-[36px] rounded-full border text-c2 ${selected
                                  ? "border-border-primary bg-surface-light-primary-light text-text-primary"
                                  : "border-border-subtle bg-surface-light-white text-text-subtler"
                                  }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {weeklyCount > 0 && (
                      <>
                        {/* 구분선 */}
                        <div className="py-[16px]">
                          <div className="bg-bg-white-subtle h-[16px]" />
                        </div>

                        {/* 알림 시간 (1개) */}
                        <div className="p-[16px]">
                          <SectionTitle
                            title="알림 시간"
                            subTitle="선택한 항목으로 알림이 반복됩니다."
                            className="pb-[24px]"
                          />
                          <input
                            type="time"
                            className="w-full h-[44px] border border-border-default rounded-[12px] px-[12px] text-b2 text-text-default"
                            value={repeatTime}
                            onChange={(e) => setRepeatTime(e.target.value)}
                          />
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* 날짜 탭 선택 시 (반복 날짜 선택 버튼 + 시간 1개) */}
                {repeatCycle === "monthly" && (
                  <>
                    {/* 반복 날짜 */}
                    <div className="p-[16px] pt-[8px]">
                      <div className="items-center  p-[16px] rounded-[16px] bg-bg-white-subtle">
                        <p className="text-b1 text-text-default pb-[12px]">
                          반복 날짜
                        </p>
                        <button
                          type="button"
                          className="w-full h-[44px] border border-border-default rounded-[12px] px-[12px] flex items-center justify-between text-b2 text-text-default"
                          onClick={() => setOpenMonthlyCalendar(true)} // 날짜 선택 후 select 누르면 바텀시트 열림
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
                    </div>

                    {monthlyCount > 0 && (
                      <>
                        {/* 구분선 */}
                        <div className="py-[16px]">
                          <div className="bg-bg-white-subtle h-[16px]" />
                        </div>

                        {/* 알림 시간 (1개) */}
                        <div className="p-[16px]">
                          <SectionTitle
                            title="알림 시간"
                            subTitle="선택한 항목으로 알림이 반복됩니다."
                            className="pb-[24px]"
                          />
                          <input
                            type="time"
                            className="w-full h-[44px] border border-border-default rounded-[12px] px-[12px] text-b2 text-text-default"
                            value={repeatTime}
                            onChange={(e) => setRepeatTime(e.target.value)}
                          />
                        </div>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </section>

          {/* 날짜 탭에서 사용하는 반복 날짜 선택 바텀시트
              - start/end 선택된 상태 + repeatCycle === "monthly" 일 때만 의미 있음 */}
          {repeatCycle === "monthly" && (
            <BottomSheet
              isOpen={openMonthlyCalendar}
              onClose={() => setOpenMonthlyCalendar(false)}
              title="반복 날짜 선택"
            >
              <div className="pt-[8px] pb-[16px]">
                <DayPicker
                  mode="multiple"
                  locale={ko}
                  selected={selectedDates.map(parseIsoDate)}
                  onSelect={(dates) => {
                    let isoList = (dates ?? []).map(toIsoDate);
                    // 설정한 반복 횟수만큼만 날짜 선택 가능
                    if (repeatCount > 0 && isoList.length > repeatCount) {
                      isoList = isoList.slice(0, repeatCount);
                    }
                    setSelectedDates(isoList);
                  }}
                  disabled={(date) =>
                    (start && date < start) || (end && date > end)
                  }
                  className="w-full"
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
        </>
      )
      }
    </div >
  );
};




export default Reserve2;
