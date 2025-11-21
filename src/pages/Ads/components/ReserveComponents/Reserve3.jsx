// Reserve3.jsx
import React from "react";
import { STRAIGHT_OPTIONS } from "./straightOptions"; // 경로는 폴더 구조에 맞게 수정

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

export default Reserve3;