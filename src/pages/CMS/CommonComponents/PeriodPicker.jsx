import React, { useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import "./periodPicker.css";

const EMPTY_RANGE = Object.freeze({ from: null, to: null });

export const toKstIsoRange = (from, to) => {
  if (!from) return {};
  const fmt = (d, end = false) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = end ? "23:59:59.999" : "00:00:00";
    return new Date(`${y}-${m}-${dd}T${hh}+09:00`).toISOString();
  };
  const s = fmt(from, false);
  const e = fmt(to || from, true);
  return { join_start: s, join_end: e, join_start_date: s, join_end_date: e,};
};

export default function PeriodPicker({
  mode = "single",                     // 'single' | 'range'
  fromYear = 2018,
  toYear = new Date().getFullYear() + 1,
  defaultMonth,
  /** ✅ 부모 제어용 (선택사항) */
  value,                               // single: Date | null, range: {from:Date|null,to:Date|null}
  onChange,                            // (val) => void  (DayPicker의 onSelect와 동일 의미)
  onConfirm,                           // (params, {from,to}) => void
  onCancel,                            // () => void
}) {
  /** 내부 상태(비제어 모드 전용) */
  const [single, setSingle] = useState(null);
  const [range, setRange] = useState({ from: null, to: null });

  const isControlled = value !== undefined;

  // ✅ 표시용 현재 값(부모가 주면 그걸, 아니면 내부 상태 사용)
  const curSingle = mode === "single"
    ? (isControlled ? value ?? null : single)
    : null;

  const curRange = useMemo(() => {
    if (mode !== "range") return EMPTY_RANGE;
    return isControlled ? (value ?? EMPTY_RANGE) : range;
  }, [mode, isControlled, value, range]);

  const display = useMemo(() => {
    const fmt = (d) => d?.toLocaleDateString("ko-KR") ?? "";
    if (mode === "single") return curSingle ? fmt(curSingle) : "날짜를 선택하세요.";
    const { from, to } = curRange;
    if (!from) return "날짜를 선택하세요.";
    return `${fmt(from)} ~ ${to ? fmt(to) : ""}`;
  }, [mode, curSingle, curRange]);

  // ✅ 선택 변경: 부모 onChange가 있으면 그걸 호출, 없으면 내부 상태 갱신
  const handleSelect = (val) => {
    if (onChange) {
      onChange(val ?? (mode === "single" ? null : { from: null, to: null }));
    } else {
      if (mode === "single") setSingle(val ?? null);
      else setRange(val ?? { from: null, to: null });
    }
  };

  const handleConfirm = () => {
    const r = mode === "single"
      ? { from: curSingle, to: curSingle }
      : { from: curRange.from, to: curRange.to || curRange.from };

    const params = toKstIsoRange(r.from, r.to);
    onConfirm?.(params, r);
  };

  return (
    <div className="pp-card">
      {mode === "range" && (
        <div className="pp-header">
          <div className="pp-title">기간설정</div>
          <div className="pp-inputs">
            <input
              className="pp-input"
              readOnly
              placeholder="날짜를 선택하세요."
              value={display.includes("~") ? display.split("~")[0].trim() : (display || "")}
            />
            <span className="pp-tilde">~</span>
            <input
              className="pp-input"
              readOnly
              placeholder="날짜를 선택하세요."
              value={display.includes("~") ? (display.split("~")[1]?.trim() ?? "") : ""}
            />
          </div>
        </div>
      )}

      <DayPicker
        mode={mode}
        selected={mode === "single" ? curSingle : curRange}
        onSelect={handleSelect}
        defaultMonth={defaultMonth}
        captionLayout="dropdown-buttons"
        fromYear={fromYear}
        toYear={toYear}
        pagedNavigation
        weekStartsOn={0}
        showOutsideDays
        className="pp-rdp"
      />

      <div className="pp-actions">
        {/* {onCancel && (
          <button className="pp-cancel" type="button" onClick={onCancel}>
            취소
          </button>
        )} */}
        <button
          className="pp-confirm"
          type="button"
          onClick={handleConfirm}
          disabled={
            mode === "single"
              ? !curSingle
              : !(curRange && curRange.from)
          }
        >
          확인
        </button>
      </div>
    </div>
  );
}
