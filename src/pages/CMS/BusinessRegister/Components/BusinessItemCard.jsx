import React from "react";
import StatusBadge from "./StatusBadge";

const BusinessItemCard = ({ item, apiBase, fmtBytes, onApprove, onReject }) => {
  // DB: "app\uploads\business\96\2025\08\파일.png" → /uploads/... 로 변환
  const raw = item.saved_path || "";
  const normalized = raw.replace(/\\/g, "/");
  const webPath = normalized.replace(/^app\//i, ""); // "uploads/..."
  const fileUrl = `${apiBase}/${encodeURI(webPath)}`;
  // const downloadUrl = `${apiBase}/cms/verification/${item.id}/download`;

  const isImg = (item.content_type || "").startsWith("image/");

  // console.log(item);

  return (
    <div className="border rounded-lg p-3 flex gap-3 items-start">
      <div className="w-24 h-24 border rounded overflow-hidden flex items-center justify-center bg-gray-50">
        {isImg ? (
          <img src={fileUrl} alt={item.original_filename} className="object-contain w-full h-full" />
        ) : (
          <span className="text-xs text-gray-500">미리보기 없음</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div className="font-medium truncate" title={item.original_filename}>{item.original_filename}</div>
          <StatusBadge status={item.status} />
        </div>

        <div className="text-xs text-gray-500 mt-0.5">사업주: <b>{item.business_name}</b></div>
        <div className="text-xs text-gray-500 mt-0.5">등록번호: <b>{item.business_number}</b></div>
        <div className="text-xs text-gray-500">{item.content_type} • {fmtBytes(item.size_bytes)}</div>
        <div className="text-xs text-gray-400">
          등록: {item.created_at}{item.reviewed_at && <> • 검토: {item.reviewed_at}</>}
        </div>
        {item.notes && <div className="mt-1 text-xs text-gray-600 line-clamp-2">사유: {item.notes}</div>}

        <div className="mt-2 flex gap-2">
          <button
            onClick={() => onApprove(item.id)}
            className="text-sm px-2 py-1 rounded border text-green-700 border-green-300 hover:bg-green-600 hover:text-white transition"
          >
            승인
          </button>
          <button
            onClick={onReject}
            className="text-sm px-2 py-1 rounded border text-red-700 border-red-300 hover:bg-red-600 hover:text-white transition"
          >
            반려
          </button>
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm px-2 py-1 rounded border text-[#7864F9] border-[#7864F9] hover:bg-[#7864F9] hover:text-white transition"
          >
            보기/다운로드
          </a>
        </div>
      </div>
    </div>
  );
};

export default BusinessItemCard;
