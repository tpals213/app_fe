// src/components/adsRecords.jsx
import React, { useMemo, useLayoutEffect, useRef, useState, useEffect } from "react";
import { AiOutlineExclamationCircle } from "react-icons/ai";
import { useRecordsStore } from "../../../../stores/useReordsStore";
import kakao_mini from "../../../../assets/icons/Channel/kakao_mini.svg";
import feed_mini from "../../../../assets/icons/Channel/feed_mini.svg";
import story_mini from "../../../../assets/icons/Channel/story_mini.svg";
import { sendTextZoom } from "../../../../utils/textZoomBridge"; // ✅ 추가

const titleMap = { 1: "매장 홍보", 2: "상품 소개", 3: "이벤트" };
const channelBadge = {
  1: { label: "카카오톡", icon: kakao_mini },
  2: { label: "인스타 스토리", icon: story_mini },
  3: { label: "인스타 피드", icon: feed_mini },
  4: { label: "블로그", icon: null },
  5: { label: "밴드", icon: null },
};

// 날짜 유틸 (동일)
const parseDate = (v) => { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d; };
const dateFromImagePath = (path) => {
  if (!path) return null;
  const m = path.match(/_(\d{14})\./);
  if (!m) return null;
  const s = m[1];
  const d = new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12), +s.slice(12, 14));
  return Number.isNaN(d.getTime()) ? null : d;
};
const pickDate = (r) =>
  parseDate(r.created_at) ||
  parseDate(r.updated_at) ||
  dateFromImagePath(r.image_path) ||
  parseDate(r.end_date) ||
  parseDate(r.start_date) ||
  new Date(0);

const AdsRecords = ({ onCreateClick = () => { } }) => {
  const records = useRecordsStore((s) => s.records);

  // ✅ 이 섹션은 "가변" → 마운트 동안만 system, 언마운트 시 fixed
  useEffect(() => {
    sendTextZoom('system', 'ads-records-enter');
    return () => sendTextZoom('fixed', 'ads-records-exit');
  }, []);

  // 이미지 있는 것만 → 최신순
  const base = useMemo(() => {
    const withImg = (records || []).filter((r) => !!r?.image_path);
    return withImg.map((r) => ({ ...r, __date__: pickDate(r) })).sort((a, b) => b.__date__ - a.__date__);
  }, [records]);

  const items = base.slice(0, 9);

  // ✅ 글자 커짐 감지 → 세로 배치로 전환하는 스위치
  const rootRef = useRef(null);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    const root = rootRef.current;
    const ON_FONT = 16;  // px 기준(이상) 이면 세로 전환
    const OFF_FONT = 14; // px 기준(이하) 이면 가로 복귀 (히스테리시스)
    let raf = 0;

    const measure = () => {
      raf = 0;
      // 대표 텍스트 하나만 측정(모두 같은 스타일이므로)
      const t = root.querySelector('.js-badge-text');
      if (!t) return;
      const fs = parseFloat(getComputedStyle(t).fontSize || '14');
      if (!stacked && fs >= ON_FONT) setStacked(true);
      else if (stacked && fs <= OFF_FONT) setStacked(false);
    };

    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(maybeMeasureSoon);
    });

    const maybeMeasureSoon = () => measure();

    ro.observe(root);
    window.addEventListener('resize', maybeMeasureSoon);
    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', maybeMeasureSoon);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [stacked]);

  return (
    <section className="w-full px-4" ref={rootRef}>
      <h3 className="text-xl font-extrabold text-[#0F172A] pb-4">7일간 업로드한 이미지</h3>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F7F8FF] py-10">
          <AiOutlineExclamationCircle className="text-[#5B68FF] mb-4" size={48} />
          <p className="text-lg font-extrabold text-[#1F2559] mb-1">이미지 생성 내역이 없어요</p>
          <p className="text-[#60638A] mb-6">AI가 추천하는 이미지를 생성해보세요</p>
          <button onClick={onCreateClick} className="px-6 h-12 rounded-xl bg-[#635BFF] text-white font-semibold">
            AI 자동 이미지 생성하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {items.map((rec, idx) => {
            const ch = Number(rec.channel);
            const badge = channelBadge[ch] || { label: "", icon: null };
            const titleText = titleMap[Number(rec.title)] || "";

            return (
              <figure
                key={(rec.image_path || "") + idx}
                className="relative w-full aspect-square overflow-hidden rounded-2xl bg-[#F2F3F8]"
                title={titleText}
              >
                <img
                  src={rec.image_path}
                  alt={titleText ? `${badge.label} - ${titleText}` : `uploaded-${idx + 1}`}
                  className="w-full h-full object-cover block"
                  loading="lazy"
                />

                {/* ✅ 오버레이: 아이콘 + 타이틀 (가로↔세로 전환) */}
                <div
                  className={[
                    "absolute bottom-2 left-2",
                    "flex gap-1",
                    stacked ? "flex-col items-start gap-[2px]" : "flex-row items-center",
                  ].join(" ")}
                >
                  {badge.icon && (
                    <img
                      src={badge.icon}
                      alt={badge.label}
                      className="w-4 h-4 object-contain shrink-0"
                      draggable={false}
                    />
                  )}

                  {/* 🔒 1줄 고정 + 말줄임표 (절대 2줄 금지) */}
                  <span
                    className={[
                      "js-badge-text",
                      "text-white text-sm font-semibold text-glow",
                      "whitespace-nowrap overflow-hidden text-ellipsis",
                      stacked ? "max-w-[5rem]" : "max-w-[6.5rem]",
                    ].join(" ")}
                    title={titleText}
                  >
                    {titleText}
                  </span>
                </div>
              </figure>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AdsRecords;
