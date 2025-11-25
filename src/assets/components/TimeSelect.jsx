// src/components/TimeSelect.jsx
import React, { useMemo, useState } from "react";
import Picker from "react-mobile-picker";

import down from "../icons/Arrow/down_tri.svg";
import { BottomWithButton } from "./BottomSheetGroup";
import { SplitRowQuarter } from "./ButtonGroup";

// 휠에 들어갈 값들
const HOUR_OPTIONS = Array.from({ length: 12 }, (_, i) => String(i + 1)); // "1" ~ "12"
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);
const PERIOD_OPTIONS = ["AM", "PM"];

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
  const [{ hour, minute, period }, setLocalTime] = useState(() =>
    parseValueToState(value)
  );

  const selectedLabel = useMemo(
    () => (value ? formatKoreanTimeLabel(value) : ""),
    [value]
  );

  // 바텀시트 열 때, 외부 value 기준으로 로컬 상태 리셋
  const openSheet = () => {
    setLocalTime(parseValueToState(value));
    setOpen(true);
  };

  const handleConfirm = () => {
    const finalValue = buildValueFromState({ hour, minute, period });
    onChange?.(finalValue); // "HH:MM"으로 부모에게 전달
    setOpen(false);
  };

  // react-mobile-picker에 넘길 현재 선택값
  const pickerValue = {
    hour: String(hour),
    minute: String(minute).padStart(2, "0"),
    period,
  };

  return (
    <>
      {/* 셀렉트 버튼 */}
      <button
        type="button"
        onClick={openSheet}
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
        <span className={value ? "text-text-subtle" : "text-text-disabled"}>
          {value ? selectedLabel : placeholder}
        </span>
        <img src={down} alt="시간 선택" className="h-[24px]" />
      </button>

      {/* 바텀시트 + 휠 */}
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
          <div className="text-c2 text-text-subtler mb-[12px]">
            ENTER TIME
          </div>

          <div className="flex items-center justify-center">
            <Picker
              value={pickerValue}
              onChange={(nextValue) => {
                // nextValue: { hour: "1", minute: "05", period: "AM" }
                setLocalTime((prev) => ({
                  ...prev,
                  hour: Number(nextValue.hour) || prev.hour,
                  minute: Number(nextValue.minute) || prev.minute,
                  period: nextValue.period || prev.period,
                }));
              }}
              height={160}
              itemHeight={36}
              wheelMode="natural"
            >
              {/* Hour 컬럼 */}
              <Picker.Column name="hour">
                {HOUR_OPTIONS.map((h) => (
                  <Picker.Item key={h} value={h}>
                    {({ selected }) => (
                      <div
                        className={[
                          "w-[64px] text-[24px] leading-[36px] text-center",
                          selected
                            ? "text-text-primary font-semibold"
                            : "text-text-subtler",
                        ].join(" ")}
                      >
                        {h}
                      </div>
                    )}
                  </Picker.Item>
                ))}
              </Picker.Column>

              {/* 구분용 콜론 */}
              <Picker.Column name="colon" disabled>
                <Picker.Item value=":">
                  {() => (
                    <div className="w-[16px] text-[24px] leading-[36px] text-center text-text-default">
                      :
                    </div>
                  )}
                </Picker.Item>
              </Picker.Column>

              {/* Minute 컬럼 */}
              <Picker.Column name="minute">
                {MINUTE_OPTIONS.map((m) => (
                  <Picker.Item key={m} value={m}>
                    {({ selected }) => (
                      <div
                        className={[
                          "w-[64px] text-[24px] leading-[36px] text-center",
                          selected
                            ? "text-text-primary font-semibold"
                            : "text-text-subtler",
                        ].join(" ")}
                      >
                        {m}
                      </div>
                    )}
                  </Picker.Item>
                ))}
              </Picker.Column>

              {/* AM / PM 컬럼 */}
              <Picker.Column name="period">
                {PERIOD_OPTIONS.map((p) => (
                  <Picker.Item key={p} value={p}>
                    {({ selected }) => (
                      <div
                        className={[
                          "w-[64px] text-[20px] leading-[36px] text-center",
                          selected
                            ? "text-text-primary font-semibold"
                            : "text-text-subtler",
                        ].join(" ")}
                      >
                        {p}
                      </div>
                    )}
                  </Picker.Item>
                ))}
              </Picker.Column>
            </Picker>
          </div>
        </div>
      </BottomWithButton>
    </>
  );
};

export default TimeSelect;
