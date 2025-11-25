// src/components/TimeSelect.jsx
import React, { useMemo, useState } from "react";
import down from "../icons/Arrow/down_tri.svg"
import { BottomWithButton } from "./BottomSheetGroup";
import { SplitRowQuarter } from "./ButtonGroup";

// "HH:MM"(24시간) -> { hour12, minute, period("AM"/"PM") }
const parseValueToState = (value) => {
  if (!value) {
    return { hour: 9, minute: 0, period: "AM" }; // 기본값 09:00 AM
  }

  const [hhStr, mmStr] = value.split(":");
  let hh = Number(hhStr);
  let mm = Number(mmStr);

  if (Number.isNaN(hh) || hh < 0 || hh > 23) hh = 9;
  if (Number.isNaN(mm) || mm < 0 || mm > 59) mm = 0;

  const isAm = hh < 12;
  let hour12 = hh % 12;
  if (hour12 === 0) hour12 = 12;

  return {
    hour: hour12, // 1~12
    minute: mm,   // 0~59
    period: isAm ? "AM" : "PM",
  };
};

// {hour12, minute, period} -> "HH:MM"(24시간)
const buildValueFromState = ({ hour, minute, period }) => {
  let hh = hour;
  if (period === "AM") {
    if (hour === 12) hh = 0;
  } else {
    if (hour !== 12) hh = hour + 12;
  }

  const hhStr = String(hh).padStart(2, "0");
  const mmStr = String(minute).padStart(2, "0");
  return `${hhStr}:${mmStr}`;
};

// "HH:MM" -> "오전 11:30"
const formatKoreanTimeLabel = (value) => {
  if (!value) return "";
  const [hhStr, mmStr] = value.split(":");
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  const isAm = hh < 12;
  const period = isAm ? "오전" : "오후";
  let hour12 = hh % 12;
  if (hour12 === 0) hour12 = 12;
  return `${period} ${hour12}:${String(mm).padStart(2, "0")}`;
};


const TimeSelect = ({ value, onChange, placeholder = "시간을 선택해주세요" }) => {
  const [open, setOpen] = useState(false);
  const [{ hour, minute, period }, setLocalTime] = useState(
    () => parseValueToState(value)
  );

  const selectedLabel = useMemo(
    () => (value ? formatKoreanTimeLabel(value) : ""),
    [value]
  );

  const openSheet = () => {
    // 현재 값 기준으로 로컬 상태 초기화 후 바텀시트 오픈
    setLocalTime(parseValueToState(value));
    setOpen(true);
  };

  const handleConfirm = () => {
    const finalValue = buildValueFromState({ hour, minute, period });
    onChange?.(finalValue);
    setOpen(false);
  };

  const clampHour = (val) => {
    if (!val) return 1;
    let n = Number(val);
    if (Number.isNaN(n)) n = 1;
    if (n < 1) n = 1;
    if (n > 12) n = 12;
    return n;
  };

  const clampMinute = (val) => {
    if (val === "" || val === null) return 0;
    let n = Number(val);
    if (Number.isNaN(n)) n = 0;
    if (n < 0) n = 0;
    if (n > 59) n = 59;
    return n;
  };

  return (
    <>
      {/* 셀렉트 박스처럼 보이는 버튼 */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="
          w-full h-[48px]
          rounded-[12px]
          border border-border-default
          bg-surface-light-white
          p-[12px] pl-[16px]
          flex items-center justify-between
          text-b1
        "
      >
        <span
          className={
            value ? "text-text-subtle" : "text-text-disabled"
          }
        >
          {value ? selectedLabel : placeholder}
        </span>
        <img src={down} alt="시간 선택" className="h-[24px]" />
      </button>

      {/* 바텀시트: 안드로이드 타임피커 스타일 */}
      <BottomWithButton
        isOpen={open}
        onClose={() => setOpen(false)}
        height="h-[420px]"
        title="시간 선택"
        subtitle="알림 시간을 설정해주세요."
        buttonDisabled={false}
        onSubmit={handleConfirm}
        renderButton={({ onClick, disabled }) => (
          <SplitRowQuarter
            leftText="취소"
            leftType="empty"
            onLeft={() => setOpen(false)}
            rightText="확인"
            onRight={onClick}
            rightDisabled={disabled}
          />
        )}
      >
        <div className="pt-[16px] px-[24px]">
          {/* ENTER TIME 같은 상단 라벨 */}
          <div className="text-c2 text-text-subtler mb-[12px]">
            ENTER TIME
          </div>

          {/* Hour : Minute + AM/PM */}
          <div className="flex items-center justify-center gap-[16px]">
            {/* Hour */}
            <div className="flex flex-col items-center">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={12}
                value={hour}
                onChange={(e) =>
                  setLocalTime((prev) => ({
                    ...prev,
                    hour: clampHour(e.target.value),
                  }))
                }
                className="
                  w-[80px] h-[80px]
                  rounded-[16px]
                  border border-border-primary
                  text-[32px] leading-none
                  text-text-primary
                  text-center
                  focus:outline-none
                "
              />
              <span className="mt-[8px] text-c2 text-text-subtle">Hour</span>
            </div>

            {/* : */}
            <span className="text-[32px] text-text-default">:</span>

            {/* Minute */}
            <div className="flex flex-col items-center">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={String(minute).padStart(2, "0")}
                onChange={(e) =>
                  setLocalTime((prev) => ({
                    ...prev,
                    minute: clampMinute(e.target.value),
                  }))
                }
                className="
                  w-[80px] h-[80px]
                  rounded-[16px]
                  border border-border-default
                  text-[32px] leading-none
                  text-text-default
                  text-center
                  focus:outline-none
                "
              />
              <span className="mt-[8px] text-c2 text-text-subtle">Minute</span>
            </div>

            {/* AM / PM 토글 */}
            <div className="flex flex-col ml-[8px]">
              {["AM", "PM"].map((p) => {
                const selected = period === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() =>
                      setLocalTime((prev) => ({ ...prev, period: p }))
                    }
                    className={[
                      "w-[56px] h-[32px] rounded-[12px] text-c2 mb-[8px]",
                      selected
                        ? "bg-surface-light-primary-light text-text-primary"
                        : "bg-surface-light-white text-text-default border border-border-default",
                    ].join(" ")}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </BottomWithButton>
    </>
  );
};

export default TimeSelect;