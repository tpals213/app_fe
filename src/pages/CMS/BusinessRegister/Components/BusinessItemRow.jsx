// Components/BusinessItemRow.jsx
import React from "react";
// import StatusBadge from "./StatusBadge"; // ← 사용 안함

const fmtYMD = (v) => {
  if (!v) return "-";
  if (typeof v === "string") return v.slice(0, 10).replace(/-/g, ".");
  const d = new Date(v); if (isNaN(d)) return "-";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}.${mm}.${dd}`;
};

// ✅ 요구 색상으로 상태 Pill
const StatusPill = ({ status }) => {
  const map = {
    pending: { label: "대기", bg: "#7864F91A", color: "#7864F9" },
    approved: { label: "승인", bg: "#F6F6F6", color: "#0000004D" },
    rejected: { label: "반려", bg: "#F964661A", color: "#F96466" },
  };
  const s = map[status] || { label: status, bg: "#EEE", color: "#666" };
  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      {s.label}
    </span>
  );
};

const BusinessItemRow = ({
  variant = "body",
  item,
  apiBase,
  onApprove,
  onReject,
  disabled = false,
  loading = false,
}) => {
  if (variant === "head") {
    return (
      <div className="contents bg-gray-50/60 text-gray-600 text-sm font-medium rounded-t-xl">
        <div className="px-3 py-3">제출 상태</div>
        <div className="px-3 py-3">사업주</div>
        <div className="px-6 py-3">사업자 등록번호</div>
        <div className="px-3 py-3">등록 일자</div>
        <div className="px-3 py-3">확인 일자</div>
        <div className="px-3 py-3">이미지첨부</div>
        <div className="px-3 py-3">상태 이유</div>
        <div className="px-3 py-3 text-right">-</div>
      </div>
    );
  }

  const raw = item?.saved_path || "";
  const normalized = raw.replace(/\\/g, "/");
  const webPath = normalized.replace(/^app\//i, "");
  const fileUrl = apiBase ? `${apiBase}/${encodeURI(webPath)}` : "";

  const cell = "px-3 py-3 text-sm text-gray-700 truncate border-t";
  const pill = "inline-flex items-center px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-600 border border-gray-200";
  const isPending = item.status === "pending";

  return (
    <div className="contents">
      {/* 제출 상태: 커스텀 색상 */}
      <div className={cell}><StatusPill status={item.status} /></div>

      <div className={cell}>{item.business_name || "-"}</div>
      <div className="px-6 py-3 text-sm text-gray-700 truncate border-t">{item.business_number || "-"}</div>
      <div className={cell}>{fmtYMD(item.created_at)}</div>
      <div className={cell}>{fmtYMD(item.reviewed_at)}</div>

      <div className={cell}>
        {fileUrl
          ? <a href={fileUrl} target="_blank" rel="noreferrer" className={pill}>이미지 확인</a>
          : <span className={pill}>없음</span>}
      </div>

      <div className={`${cell} text-gray-600`}>{item.notes || "-"}</div>

      {/* 액션: ✅ 대기일 때만 버튼 노출 */}
      {isPending ? (
        <div className="px-3 py-3 flex gap-2 justify-end border-t">
          <button
            onClick={() => !disabled && onApprove?.(item.id)}
            disabled={disabled}
            className="text-xs px-3 py-1 rounded border text-green-700 border-green-300 hover:bg-green-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "처리중..." : "승인"}
          </button>
          <button
            onClick={() => !disabled && onReject?.(item)}
            disabled={disabled}
            className="text-xs px-3 py-1 rounded border text-red-700 border-red-300 hover:bg-red-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            반려
          </button>
        </div>
      ) : (
        // 대기가 아니면 공란(레이아웃 유지)
        <div className="px-3 py-3 border-t text-right text-xs text-gray-400">-</div>
      )}
    </div>
  );
};

export default BusinessItemRow;
