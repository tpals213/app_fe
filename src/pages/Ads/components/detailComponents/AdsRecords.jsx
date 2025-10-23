// src/components/adsRecords.jsx
import React, { useMemo, useState } from "react";
import { AiOutlineExclamationCircle } from "react-icons/ai";
import { useRecordsStore } from "../../../../stores/useReordsStore";

const FILTERS = [
  { key: "all", label: "전체" },
  { key: "1", label: "매장 홍보" },
  { key: "2", label: "상품 소개" },
  { key: "3", label: "이벤트" },
];

const AdsRecords = ({  onCreateClick = () => { } }) => {

  const records = useRecordsStore((s) => s.records);
  const [active, setActive] = useState("all");

  // --- 날짜 파싱 유틸 ---
  const parseDate = (v) => {
    if (!v) return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  };
  // image_path에 _YYYYMMDDHHmmss 패턴이 있으면 사용
  const dateFromImagePath = (path) => {
    if (!path) return null;
    const m = path.match(/_(\d{14})\./); // e.g. ..._20250925014924.jpg
    if (!m) return null;
    const s = m[1];
    const d = new Date(
      Number(s.slice(0, 4)),
      Number(s.slice(4, 6)) - 1,
      Number(s.slice(6, 8)),
      Number(s.slice(8, 10)),
      Number(s.slice(10, 12)),
      Number(s.slice(12, 14))
    );
    return Number.isNaN(d.getTime()) ? null : d;
  };
  const pickDate = (r) =>
    parseDate(r.created_at) ||
    parseDate(r.updated_at) ||
    dateFromImagePath(r.image_path) ||
    parseDate(r.end_date) ||
    parseDate(r.start_date) ||
    new Date(0);

  // 원본 → 이미지 있는 것만 → 날짜 계산 → 최신순 정렬
  const base = useMemo(() => {
    const withImg = (records || []).filter((r) => !!r?.image_path);
    return withImg
      .map((r) => ({ ...r, __date__: pickDate(r) }))
      .sort((a, b) => b.__date__ - a.__date__);
  }, [records]);

  // 필터 적용
  const filtered = useMemo(() => {
    if (active === "all") return base;
    return base.filter((r) => String(r.title) === active);
  }, [base, active]);

  // 최대 9개
  const items = filtered.slice(0, 9);

  return (
    <section className="w-full px-4">
      <h3 className="text-xl font-extrabold text-[#0F172A] mb-3">
        7일간 업로드한 이미지
      </h3>

      {/* 필터 Pills */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {FILTERS.map(({ key, label }) => {
          const selected = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              className={[
                "h-8 min-w-[60px] rounded-full border py-1 px-2",
                "text-sm font-semibold transition-colors",
                selected
                  ? "bg-[#ECF0FF] text-[#5950FF] border border-[#5950FF]"
                  : "bg-[#FFFFFF] text-[#A7B0C8] border border-[#C6CCDD]",
              ].join(" ")}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 콘텐츠 영역 */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F7F8FF] py-10">
          <AiOutlineExclamationCircle className="text-[#5B68FF] mb-4" size={48} />
          <p className="text-lg font-extrabold text-[#1F2559] mb-1">
            이미지 생성 내역이 없어요
          </p>
          <p className="text-[#60638A] mb-6">
            AI가 추천하는 이미지를 생성해보세요
          </p>
          <button
            onClick={onCreateClick}
            className="px-6 h-12 rounded-xl bg-[#635BFF] text-white font-semibold"
          >
            AI 자동 이미지 생성하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {items.map((r, idx) => (
            <figure
              key={(r.image_path || "") + idx}
              className="w-full aspect-square overflow-hidden rounded-2xl bg-[#F2F3F8]"
              title={r.title || ""}
            >
              <img
                src={r.image_path}
                alt={r.title ? `type-${r.title}` : `uploaded-${idx + 1}`}
                className="w-full h-full object-cover block"
                loading="lazy"
              />
            </figure>
          ))}
        </div>
      )}
    </section>
  );
};

export default AdsRecords;
