import React from "react";

const BusinessFilters = ({
  userId, setUserId,
  status, setStatus,
  dateFrom, setDateFrom,
  dateTo, setDateTo,
  pageSize, setPageSize, setPage,
  onSearch, onReset,
  total
}) => {
  return (
    <>
      <form onSubmit={onSearch} className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">유저 ID</label>
          <input type="text" value={userId} onChange={(e) => setUserId(e.target.value)}
                 className="border rounded-lg px-3 py-2 text-sm" placeholder="예: 123" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">상태</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm">
            <option value="">전체</option>
            <option value="pending">대기</option>
            <option value="approved">승인</option>
            <option value="rejected">반려</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">시작일</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                 className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">종료일</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                 className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="flex items-end gap-2">
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7864F9] text-white text-sm font-semibold">검색</button>
          <button type="button" onClick={onReset} className="px-4 py-2 rounded-lg border text-sm font-semibold">초기화</button>
        </div>
      </form>

      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-gray-600">총 <b>{total}</b>건</div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">페이지 크기</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="border rounded-lg px-2 py-1 text-sm"
          >
            {[10, 20, 30, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
    </>
  );
};

export default BusinessFilters;
