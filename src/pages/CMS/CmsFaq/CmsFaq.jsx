import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import SortableTable from "../CommonComponents/SortableTable";
import { SlMagnifier } from "react-icons/sl";

const PAGE_SIZE = 10;

const CmsFaq = () => {
  const navigate = useNavigate();

  const [faqList, setFaqList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // 데이터 로드
  useEffect(() => {
    const fetchFaq = async () => {
      try {
        setLoading(true);
        const url = `${process.env.REACT_APP_FASTAPI_ADS_URL}/faq`;
        const { data } = await axios.get(url);
        setFaqList(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("FAQ 불러오기 실패:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFaq();
  }, []);

  // 카테고리 목록
  const categories = useMemo(() => {
    const names = new Set(
      faqList
        .map((f) => f.category_name)
        .filter((v) => v !== undefined && v !== null && `${v}`.trim() !== "")
    );
    return ["All", ...Array.from(names)];
  }, [faqList]);

  // 필터 + 검색
  const filteredFaqs = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = faqList.filter((f) =>
      selectedCategory === "All" ? true : f.category_name === selectedCategory
    );
    if (!q) return list;

    return list.filter((f) => {
      const hay =
        `${f.category_name ?? ""} ${f.question ?? ""} ${f.answer ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [faqList, selectedCategory, searchText]);

  // 페이지네이션 계산
  const totalPages = Math.max(1, Math.ceil(filteredFaqs.length / PAGE_SIZE));
  const pagedFaqs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredFaqs.slice(start, start + PAGE_SIZE);
  }, [filteredFaqs, page]);

  // 페이지 이동
  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));

  // 카테고리/검색 변경 시 1페이지로
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchText]);

  // 글쓰기 이동
  const handleCreateFaq = () => {
    navigate("/cms/faq/create");
  };

  // 수정 이동
  const handleEdit = (faq) => {
    navigate("/cms/faq/create", { state: { faq } });
  };



  // 날짜 포맷
  const formatDate = (d) => {
    if (!d) return "-";
    const dt = typeof d === "string" ? new Date(d) : d;
    if (Number.isNaN(dt.getTime())) return "-";
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const day = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  
  // const totalCount = filteredFaqs.length;
  // const post = (v) => (v === true || v === 1 || v === "Y" || v === "y") ? "Y" : "N";
  const post = (v) => "Y";

  const columns = useMemo(() => ([
    { key: "_rownum", header: "번호", type: "number" },
    { key: "is_active", header: "노출여부", type: "string",
      sortBy: (row) => (post(row.is_active) === "Y" ? 1 : 0),
      render: (v, row) => post(row.is_active),
    },
    { key: "category_name", header: "카테고리 종류", type: "string" , render: (v) => v || "미분류", },
    { key: "question", header: "제목", type: "string", render: (v, row) => (
      <div
        className="font-semibold text-sky-500 underline text-left line-clamp-1"
        title={row.question}
      >
        {row.question}
      </div>
      ),
    },
    { key: "create_user", header: "등록(수정)자", type: "string", render: (_v, row) => row.create_user ?? row.writer ?? "admin", },
    { key: "created_at", header: "등록(수정)일", type: "date", render: (v) => formatDate(v) },
    ]), []);

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
        <div className="flex">
          {/* Left Nav */}
          <LeftNav activeKey="faq" />

          {/* Right content */}
          <div className="flex-1 min-w-0 bg-neutral-50/70">

            <main className="pt-12 flex flex-col gap-4 p-4 overflow-x-hidden w-full">
              <section className="p-4">
                <div className="flex justify-between items-center pb-4">
                  <h2 className="text-xl font-semibold mb-3">FAQ</h2>

                </div>

                {/* 상단: 검색 + 등록 버튼 */}
                <div className="flex items-center justify-between mb-4">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="검색어를 입력하세요 (카테고리, 제목, 내용)"
                      className="w-[25vw] h-10 px-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none text-xl">
                      <SlMagnifier />
                    </span>
                  </div>

                  <button
                    onClick={handleCreateFaq}
                    className="h-10 px-4 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                  >
                    새 FAQ 등록 +
                  </button>
                </div>

                {/* 카테고리 필터 */}
                <div className="flex flex-wrap gap-2 pb-4">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full border text-sm transition ${selectedCategory === cat
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200"
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* 테이블 */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                  {loading ? (
                        <div className="px-4 py-10 text-center text-gray-500">불러오는 중…</div>
                      ) : pagedFaqs.length === 0 ? (
                        <div className="px-4 py-10 text-center text-gray-500">FAQ가 없습니다.</div>
                        
                      ) : (               
                      <SortableTable
                        data={pagedFaqs}
                        columns={columns}
                        defaultSort={{ key: "created_at", dir: "desc" }}
                        rowKey="id"
                        onRowClick={(row) => handleEdit(row)}            // 행 클릭 시 수정 이동
                        rowClassName={() => "border-t border-gray-100"}
                        tableClassName="w-full table-fixed"
                        headClassName="bg-gray-50 text-gray-600 text-sm"
                        bodyClassName="text-sm text-gray-700"
                        columnWidths={["80px","120px","12vw","auto","120px","120px"]} // 번호/노출/카테고리/제목/작성자/등록일
                    />
                      )}
                    </div>
                  {/* <table className="w-full table-fixed">
                    <colgroup>
                      <col className="w-[50px]" />
                      <col className="w-[70px]" />
                      <col className="w-[12vw]" />
                      <col />
                      {/* <col className="w-[10vw]" />                       */}
                      {/* <col className="w-[6vw]" /> */}
                      {/* <col className="w-[120px]" />
                      <col className="w-[120px]" />
                    </colgroup>

                    <thead className="bg-gray-50 text-gray-600 text-sm">
                      <tr>
                        <th className="text-center font-medium px-2 py-3">번호</th>
                        <th className="text-center font-medium px-2 py-3">노출여부</th>
                        <th className="text-left font-medium px-2 py-3">카테고리</th>
                        <th className="text-left font-medium px-2 py-3">제목</th> */}
                        {/* <th className="text-center font-medium px-4 py-3">내용</th> */}
                        {/* <th className="text-center font-medium px-2 py-3">조회수</th> */}
                        {/* <th className="text-left font-medium px-2 py-3">등록(수정)자</th>
                        <th className="text-left font-medium px-2 py-3">등록(수정)일</th>

                      </tr>
                    </thead>

                    <tbody className="text-sm text-gray-700">
                      {loading ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-10 text-center text-gray-500">불러오는 중…</td>
                        </tr>
                      ) : pagedFaqs.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-10 text-center text-gray-500">FAQ가 없습니다.</td>
                        </tr>
                      ) : (
                        pagedFaqs.map((faq, idx) => (
                          <tr
                            key={faq.faq_id}
                            className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                            onClick={() => handleEdit(faq)} 
                            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleEdit(faq)}
                            tabIndex={0}
                            role="button"
                          >
                            <td className="px-2 py-3 text-center align-top text-gray-500">
                              {totalCount - ((page - 1) * PAGE_SIZE) - idx}
                            </td>
                            <td className="px-2 py-2 text-center">{post(faq.is_active === "Y") ? "Y" : "N"}</td>
                            <td className="px-2 py-3 align-top text-left">
                              <span className="inline-flex items-center text-gray-700">
                                {faq.category_name || "미분류"}
                              </span>
                            </td>

                            <td className="px-2 py-3 align-top">
                              <div className="font-semibold text-sky-500 underline text-left line-clamp-1" title={faq.question}>
                                {faq.question}
                              </div>
                            </td> */}

                            {/* <td className="px-4 py-3 align-top">
                              <p className="text-gray-600 line-clamp-2 whitespace-pre-line">
                                {faq.answer}
                              </p>
                            </td> */}
                            {/* <td className="px-2 py-2 text-center">{faq.readcount ?? faq.view_cnt ?? 0}</td> */}
                            {/* <td className="px-2 py-2 text-left">{faq.create_user ?? faq.writer ?? "admin"}</td>
                            <td className="px-2 py-3 text-left align-top text-gray-500">
                              {formatDate(faq.created_at)} */}
                            {/* </td>
                          </tr>
                        ))
                      )}
                    </tbody>

                  </table> */}
                </div>

                {/* 페이지네이션 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <button
                      className="px-2 py-1 text-sm rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50"
                      onClick={goPrev}
                      disabled={page === 1}
                    >
                      이전
                    </button>

                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        className={`w-8 h-8 rounded-lg text-sm border transition ${page === i + 1
                          ? "bg-blue-600 text-white border-blue-600"
                          : "border-gray-200 hover:bg-gray-100"
                          }`}
                        onClick={() => setPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      className="px-2 py-1 text-sm rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50"
                      onClick={goNext}
                      disabled={page === totalPages}
                    >
                      다음
                    </button>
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

export default CmsFaq;
