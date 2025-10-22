// src/components/adsRecords.jsx
import React, { useMemo } from "react";
import { AiOutlineExclamationCircle } from "react-icons/ai";

/**
 * props:
 * - records: Array<Record>
 *   각 record 예시: { image_path?: string, created_at?, updated_at?, start_date?, end_date? ... }
 * - onCreateClick?: () => void   // 빈 상태 CTA 버튼 클릭
 */
const AdsRecords = ({ records = [], onCreateClick = () => {} }) => {
  // 날짜 파싱 유틸
  const parseDate = (v) => {
    if (!v) return null;
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  };

  // image_path에서 _YYYYMMDDHHmmss 추출
  const dateFromImagePath = (path) => {
    if (!path) return null;
    const m = path.match(/_(\d{14})\./); // e.g. ..._20250707151509.png
    if (!m) return null;
    const s = m[1];
    const yyyy = Number(s.slice(0, 4));
    const MM = Number(s.slice(4, 6)) - 1;
    const dd = Number(s.slice(6, 8));
    const hh = Number(s.slice(8, 10));
    const mm = Number(s.slice(10, 12));
    const ss = Number(s.slice(12, 14));
    const d = new Date(yyyy, MM, dd, hh, mm, ss);
    return isNaN(d.getTime()) ? null : d;
  };

  const pickRecordDate = (r) =>
    parseDate(r.created_at) ||
    parseDate(r.updated_at) ||
    dateFromImagePath(r.image_path) ||
    parseDate(r.end_date) ||
    parseDate(r.start_date) ||
    new Date(0); // 최후의 수단: 가장 오래된 값

  // 1) 이미지 있는 것만  2) 날짜 계산  3) 최신순 정렬  4) 최대 9개
  const items = useMemo(() => {
    const withImg = (records || []).filter((r) => !!r?.image_path);
    const sorted = withImg
      .map((r) => ({ ...r, __date__: pickRecordDate(r) }))
      .sort((a, b) => b.__date__ - a.__date__);
    return sorted.slice(0, 9);
  }, [records]);

  // 0개 → 빈 상태
  if (!items.length) {
    return (
      <section className="w-full px-4">
        <h3 className="text-xl font-extrabold text-[#0F172A] mb-3">
          7일간 업로드한 이미지
        </h3>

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
      </section>
    );
  }

  // 1~9개 → 3×3 그리드 (좌상단 최신)
  return (
    <section className="w-full px-4">
      <h3 className="text-xl font-extrabold text-[#0F172A] mb-3">
        7일간 업로드한 이미지
      </h3>

      <div className="grid grid-cols-3 gap-3">
        {items.map((r, idx) => (
          <figure
            key={r.image_path + idx}
            className="w-full aspect-square overflow-hidden rounded-2xl bg-[#F2F3F8]"
            title={r.title || ""}
          >
            <img
              src={r.image_path}
              alt={r.title || `uploaded-${idx + 1}`}
              className="w-full h-full object-cover block"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </section>
  );
};

export default AdsRecords;
