import React from "react";

const StatusBadge = ({ status }) => {
  const cls = {
    pending: "bg-yellow-50 text-yellow-800 border-yellow-200",
    approved: "bg-green-50 text-green-800 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  }[status] || "bg-gray-50 text-gray-700 border-gray-200";
  const label = { pending: "승인 대기", approved: "승인됨", rejected: "반려" }[status] || status;
  return <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium ${cls}`}>{label}</span>;
};

export default StatusBadge;
