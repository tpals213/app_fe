import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet"
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";

/** YYYY-MM-DD -> Date */
const parseIsoDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return new Date(Number(y), Number(m) - 1, Number(d));
};

/** Date -> YYYY-MM-DD */
const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

// 바로가기 옵션
const STRAIGHT_OPTIONS = [
  {
    key: "gallery",
    title: "내 사진으로 이미지 생성",
    desc: "내 사진을 업로드에서 이미지를 만드는 화면으로 이동",
    straight: "내 사진으로 이미지 생성",
  },
  {
    key: "ai_manual",
    title: "AI 마케팅 생성",
    desc: "AI가 만들어주는 마케팅 이미지를 생성하는 화면으로 이동",
    straight: "AI 마케팅 생성",
  },
  {
    key: "ai_auto",
    title: "즉시 생성",
    desc: "추천 설정으로 이미지를 바로 생성하는 화면으로 이동",
    straight: "즉시 생성",
  },
  {
    key: "none",
    title: "바로가기 없이 알림만 받기",
    desc: "",
    straight: "바로가기 없이 알림만 받기",
  },
];

// ──────────────────────────────────────────────
// Step3 : 바로가기 선택
// ──────────────────────────────────────────────
const Reserve3 = ({ straightKey, setStraightKey }) => {
  return (
    <div className="space-y-[16px] p-[16px]">
      <h2 className="text-t2">바로가기를 설정해보세요</h2>
      <p className="text-b2 text-text-subtler">
        예약한 시간에 알림을 누르면, 선택한 생성 화면으로 바로 이동해요.
      </p>

      <div className="mt-[12px] space-y-[12px]">
        {STRAIGHT_OPTIONS.map((opt) => {
          const selected = straightKey === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setStraightKey(opt.key)}
              className={`w-full text-left rounded-[16px] border px-[12px] py-[12px] flex gap-[12px] ${selected
                ? "border-[#7864F9] bg-[#F4F3FF]"
                : "border-border-default bg-surface-light-white"
                }`}
            >
              <div
                className={`mt-[4px] w-[20px] h-[20px] rounded-full border flex items-center justify-center ${selected ? "border-[#7864F9]" : "border-border-subtle"
                  }`}
              >
                {selected && (
                  <div className="w-[12px] h-[12px] rounded-full bg-[#7864F9]" />
                )}
              </div>
              <div className="flex-1">
                <div className="text-b1 text-text-default">{opt.title}</div>
                {opt.desc && (
                  <div className="text-c2 text-text-subtler mt-[2px]">
                    {opt.desc}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────
// 요일/날짜 선택용 하단 시트 (weekly/monthly)
// ──────────────────────────────────────────────
const RepeatOptionSheets = ({
  repeatCycle,
  repeatCount,
  selectedWeekdays,
  setSelectedWeekdays,
  selectedDates,
  setSelectedDates,
  openRepeatOptionSheet,
  setOpenRepeatOptionSheet,
  openMonthlyCalendar,
  setOpenMonthlyCalendar,
  start,
  end,
}) => {
  // weekly 요일 선택
  const handleToggleWeekday = (day) => {
    setSelectedWeekdays((prev) => {
      const exists = prev.includes(day);
      let next;
      if (exists) {
        next = prev.filter((d) => d !== day);
      } else {
        if (repeatCount && prev.length >= repeatCount) return prev;
        next = [...prev, day];
      }
      if (repeatCount && next.length === repeatCount) {
        setTimeout(() => setOpenRepeatOptionSheet(false), 120);
      }
      return next;
    });
  };

  // monthly 날짜 DayPicker onSelect
  const handleMonthlySelect = (dates) => {
    if (!Array.isArray(dates)) {
      setSelectedDates([]);
      return;
    }
    const prevStrings = new Set(selectedDates);
    const nextStrings = dates.map(formatDate);
    const added = nextStrings.filter((d) => !prevStrings.has(d));

    if (repeatCount && added.length > 0 && nextStrings.length > repeatCount) {
      return; // 최대 개수 초과 시 추가만 막기
    }

    setSelectedDates(nextStrings);
    if (repeatCount && nextStrings.length === repeatCount) {
      setTimeout(() => setOpenMonthlyCalendar(false), 120);
    }
  };

  return (
    <>
      {/* 요일 선택용 시트 */}
      <BottomSheet
        isOpen={openRepeatOptionSheet && repeatCycle === "weekly"}
        onClose={() => setOpenRepeatOptionSheet(false)}
        height="h-[28vh]"
      >
        <div className="flex flex-wrap justify-center gap-2 pt-[8px]">
          {["월", "화", "수", "목", "금", "토", "일"].map((day) => {
            const selected = selectedWeekdays.includes(day);
            return (
              <button
                key={day}
                type="button"
                className={`min-w-[40px] px-[12px] py-[6px] rounded-full text-b2 border ${selected
                  ? "bg-[#7864F9] text-white border-[#7864F9]"
                  : "border-border-default text-text-default"
                  }`}
                onClick={() => handleToggleWeekday(day)}
              >
                {day}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* 날짜 선택용 시트 */}
      <BottomSheet
        isOpen={openRepeatOptionSheet && repeatCycle === "monthly"}
        onClose={() => setOpenRepeatOptionSheet(false)}
        height="h-[70vh]"
      >
        <DayPicker
          mode="multiple"
          selected={selectedDates.map(parseIsoDate)}
          onSelect={handleMonthlySelect}
          disabled={(date) => {
            if (!start || !end) return true;
            return date < start || date > end;
          }}
          showOutsideDays
          numberOfMonths={1}
          locale={ko}
          modifiersClassNames={{
            selected: "bg-[#7864F9] text-white rounded-full",
          }}
        />
      </BottomSheet>

      {/* 요일 / 날짜 선택용 바텀시트 (기존 로직 재활용) */}
      <RepeatOptionSheets
        repeatCycle={repeatCycle}
        repeatCount={repeatCount}
        selectedWeekdays={selectedWeekdays}
        setSelectedWeekdays={setSelectedWeekdays}
        selectedDates={selectedDates}
        setSelectedDates={setSelectedDates}
        openRepeatOptionSheet={openRepeatOptionSheet}
        setOpenRepeatOptionSheet={setOpenRepeatOptionSheet}
        openMonthlyCalendar={openMonthlyCalendar}
        setOpenMonthlyCalendar={setOpenMonthlyCalendar}
        start={start}
        end={end}
      />
    </>
  );
};

export default Reserve3;