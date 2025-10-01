// src/pages/CmsUsers.jsx
import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import SortableTable from "../CommonComponents/SortableTable";

const CmsUsers = () => {
  const navigate = useNavigate();

  // 🔎 검색/필터 상태
  const [searchField, setSearchField] = useState("all");
  const [keyword, setKeyword] = useState("");   // user_id 입력(숫자) 기준
  const [channel, setChannel] = useState("all"); // all | kakao | google
  // const [product, setProduct] = useState("all"); // all | standard | premium | concierge | basic
  const [users, setUsers] = useState([]);
  const [ticketName, setTicketName] = useState("전체");
  const [joinDate, setJoinDate] = useState("");
  const [loading, setLoading] = useState(false);

  const PAGE_SIZE = 10;
  const BLOCK_SIZE = 10;
  const [page, setPage] = useState(1);

  const [applied, setApplied] = useState({
    searchField: "all",
    keyword: "",
    channel: "all",
    ticketName: "전체",
    joinDate: "",
  });
  
  const CHANNEL_LABELS = useRef({
    kakao: "카카오톡",
    google: "구글",
    naver: "네이버",
    apple: "애플",
    local: "로컬",
  });

  const TICKET_NAME_MAP = [
    "전체",
    "스탠다드 플랜",
    "프리미엄 플랜",
    "컨시어지 플랜(마케팅 대행)",
    "베이직 단품 플랜",
  ];

  const formatDate = useCallback((dateString) => {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  }, []);

  const withDateTooltip = useCallback((v) => {
    if (!v) return "-";
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return "-";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    const tip = `${y}.${m}.${dd} ${hh}:${mm}:${ss}`;
    return <time dateTime={d.toISOString()} title={tip}>{`${y}-${m}-${dd}`}</time>;
  }, [formatDate]);
  
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const url = `${process.env.REACT_APP_FASTAPI_ADS_URL}/cms/get/user/list`;
      const { data } = await axios.get(url);
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("회원 정보를 불러오지 못했습니다", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredUsers = useMemo(() => {
    const byId = new Map();
    for (const u of (users || [])) {
      const prev = byId.get(u.user_id);
      if (!prev) {
        byId.set(u.user_id, u);
        continue;
      }
      const prevTime = new Date(prev.last_seen || prev.created_at || 0).getTime();
      const currTime = new Date(u.last_seen  || u.created_at  || 0).getTime();
      if (currTime > prevTime) byId.set(u.user_id, u);
    }
    const list = Array.from(byId.values());
    const q = (applied.keyword || "").trim().toLowerCase();

    return list.filter((u) => {
      if (applied.channel !== "all") {
        const lp = String(u.login_provider || "").toLowerCase();
        if (lp !== applied.channel) return false;
      }

      // 상품명 필터
      if (applied.ticketName !== "all" && applied.ticketName !== "전체") {
        const name = (u.ticket_name || "").trim();
        if (name !== applied.ticketName) return false;
      }

      // 가입일(단일 동일 일자 매칭)
      if (applied.joinDate) {
        // created_at이 "2025-09-25T06:47:20" 같은 포맷일 때 앞 10자만 비교
        const createdDate = String(u.created_at || "")
          .replace(/\s+/g, " ")
          .replace(" T", "T")
          .replace(" :", ":")
          .slice(0, 10); // YYYY-MM-DD
        if (createdDate !== applied.joinDate) return false;
      }

      // 검색 필드 필터
      if (!q || applied.searchField === "all") return true;
      if (applied.searchField === "user_id") return String(u.user_id).includes(q);
      if (applied.searchField === "ticket_name") return String(u.ticket_name || "").toLowerCase().includes(q);
      if (applied.searchField === "nickname") return String(u.nickname || "").toLowerCase().includes(q);
      return true;
    });
  }, [users, applied]);

  const isDirty = useMemo(() => {
    return !(
      searchField === applied.searchField &&
      (keyword || "") === (applied.keyword || "") &&
      channel === applied.channel &&
      ticketName === applied.ticketName &&
      (joinDate || "") === (applied.joinDate || "")
    );
  }, [searchField, keyword, channel, ticketName, joinDate, applied]);

  const maskEmail = (email) => {
    if (typeof email !== "string" || email.length === 0) return "";
    const [local, domain] = email.split("@");
    if (!domain) {
      return local.length <= 1 ? local : local[0] + "*".repeat(local.length - 1);
    }
    if (local.length <= 1) return `${local}@${domain}`;
    return `${local[0]}${"*".repeat(local.length - 1)}@${domain}`;
  };

  
  // 컬럼 정의
  const columns = useMemo(() => ([
    // { key: "_rownum", header: "번호", type: "number", sortable: true, render: (_v, _r, index) => index + 1 },
    { key: "user_id", header: "회원번호", type: "number", sortable: true },
    { key: "login_provider", header: "채널", type: "string", sortable: true, render: (v) => <span>{CHANNEL_LABELS.current[v] ?? "-"}</span> },
    { key: "email", header: "소셜 계정", type: "string", sortable: true, render: (v) => <span className="line-clamp-1">{maskEmail(v)}</span> },
    { key: "nickname", header: "표시 이름(닉네임)", type: "string", sortable: true, render: (v) => <span className="line-clamp-1">{v}</span> },
    { key: "user_state", header: "회원상태", type: "string", sortable: false, render: () => "일반 회원" },
    { key: "ticket_name", header: "상품명", type: "string", sortable: true, render: (v) => <span className="line-clamp-1">{v}</span> },
    { key: "created_at", header: "가입일", type: "date", sortable: true, render: withDateTooltip },
    { key: "last_seen", header: "최근 로그인", type: "date", sortable: true, render: withDateTooltip},
  ]), [formatDate, withDateTooltip]);

  const total = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const blockIndex = Math.floor((page - 1) / BLOCK_SIZE);     // 현재 블록(0-based)
  const blockStart = blockIndex * BLOCK_SIZE + 1;             // 블록 시작 페이지
  const blockEnd = Math.min(blockStart + BLOCK_SIZE - 1, totalPages); // 블록 끝 페이지

  const showPager = total > PAGE_SIZE;                        // 총 데이터가 한 페이지 초과일 때만 노출

  const pagedUsers = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return filteredUsers.slice(start, end);
  }, [filteredUsers, page]);

  // 필터/검색/데이터 바뀔 때 페이지 1로 리셋 + 범위 보정
  useEffect(() => {
    setPage(1);
  }, [applied]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // 🔎 검색 / 초기화
  const handleSearch = () => {
    setApplied({
      searchField,
      keyword,
      channel,
      ticketName,
      joinDate,
    });
  };
  
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const APPLIED_DEFAULT = {
    searchField: "all",
    keyword: "",
    channel: "all",
    joinDate: "",
    ticketName: "전체",   // ✅ 상품명 필터 기본값
  };

  const handleReset = () => {
    setSearchField("all");   // all | user_id | nickname
    setKeyword("");
    setChannel("all");       // all | kakao | naver | google | apple
    setTicketName("전체");
    setJoinDate("");    
    setApplied(APPLIED_DEFAULT);
    fetchUsers();         // ← 전체 다시 가져오기
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden">
        <div className="flex">
          <LeftNav activeKey="/admin/users" />
          <div className="flex-1 min-w-0 bg-neutral-50/70">
            <main className="pt-12 flex flex-col p-4 overflow-x-hidden w-full">
              <section className="p-4 w-full overflow-x-hidden">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-xl font-semibold mb-4">회원정보</h2>
                </div>

                {/* 검색바: user_id 입력 */}
                <div className="rounded-lg bg-white p-3">
                  <div className="grid grid-cols-1 gap-3 mb-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-sm text-neutral-500">검색</label>                      
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={searchField}
                          onChange={(e) => setSearchField(e.target.value)}
                          className="h-9 w-36 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                        >
                          <option value="all">전체</option>
                          <option value="user_id">회원 번호</option>
                          <option value="nickname">표시 이름</option>
                        </select>
                        <input
                          value={keyword}
                          onChange={(e) => setKeyword(e.target.value)}
                          type="text"
                          placeholder={
                            searchField === "user_id" ? "회원 번호 입력" :
                            searchField === "nickname" ? "표시 이름(닉네임) 입력" : "검색어 입력"
                          }
                          className="h-9 w-56 rounded-md border border-neutral-300 bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                    
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-sm text-neutral-500">채널</label>
                      <select
                        value={channel}
                        onChange={(e) => setChannel(e.target.value)}
                        className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                      >
                        <option value="all">전체</option>
                        <option value="kakao">카카오톡</option>
                        <option value="google">구글</option>
                        <option value="local">로컬</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-sm text-neutral-500">상품명</label>
                        <select
                          className="h-9 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                          value={ticketName}
                          onChange={(e) => setTicketName(e.target.value)}
                        >
                          {TICKET_NAME_MAP.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-sm text-neutral-500">가입일</label>
                        <input
                          type="date"
                          value={joinDate}
                          onChange={(e) => setJoinDate(e.target.value)}
                          className={`h-9 w-44 rounded-md border border-neutral-300 bg-white px-2 text-sm
                            ${!joinDate ? "text-transparent caret-transparent" : ""}`}
                        />
                        {!joinDate && (
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">
                            -
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="flex justify-center gap-2 py-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="h-9 px-6 rounded-md border border-neutral-300 text-white bg-neutral-500 hover:bg-neutral-400"
                    >
                      초기화
                    </button>
                    <button
                      type="button"
                      onClick={handleSearch}
                      disabled={!isDirty}
                      className={`h-9 px-9 rounded-md text-white shadow-sm  ${isDirty ? "bg-[#7864F9] hover:bg-violet-600" : "bg-violet-400/40 cursor-not-allowed"}`}
                    >
                      검색
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 py-3">
                  <div className="text-sm text-neutral-600">
                    총 <span className="text-violet-500">{filteredUsers.length} 건</span>
                  </div>
                </div>

                <div className="rounded-xl border bg-white text-sm flex flex-col h-[45vh]">
                  {loading ? (
                    <div className="p-10 text-center text-gray-500">불러오는 중…</div>
                  ) : users.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">회원정보가 없습니다.</div>
                  ) : (
                    <SortableTable
                      data={pagedUsers}
                      columns={columns}
                      defaultSort={{ key: "created_at", dir: "desc" }}
                      rowKey={(row, i) => `${row.user_id}-${i}`}
                      rowClassName={(row) => "border-t border-gray-100 " + (row.__ghost ? "bg-neutral-50 text-neutral-500" : "")}
                      onRowClick={(row) => navigate(`/admin/users/${row.user_id}`)}
                    />
                  )}
                </div>

                {showPager && (
                  <div className="flex px-3 py-3 border-t">
                    <div className="flex justify-center items-center gap-1 mx-auto">
                      {totalPages > BLOCK_SIZE && (
                        <button
                          className="h-8 px-3 rounded-md border text-sm disabled:opacity-50"
                          disabled={page === 1}
                          onClick={() => setPage(p => Math.max(1, p - 1))}
                        >
                          이전
                        </button>
                      )}

                      {Array.from({ length: blockEnd - blockStart + 1 }, (_, i) => blockStart + i).map((n) => (
                        <button
                          key={n}
                          className={`h-8 px-3 rounded-md border text-sm ${n === page ? "bg-violet-600 text-white border-violet-600" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      ))}

                      {totalPages > BLOCK_SIZE && (
                        <button
                          className="h-8 px-3 rounded-md border text-sm disabled:opacity-50"
                          disabled={page === totalPages}
                          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        >
                          다음
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CmsUsers;
