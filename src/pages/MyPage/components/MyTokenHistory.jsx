import React, { useEffect, useRef, useState, useCallback } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import '../../../styles/scroll.css'
import axios from "axios";
import dayjs from "dayjs";
// import useTokenInfo from "../../../hooks/useTokenInfo";

const MyTokenHistory = ({ payments, sortOrder, toggleSortOrder }) => {
    const [summaryList, setSummaryList] = useState([]);
    const [visibleCount, setVisibleCount] = useState(10);
    const [showLoader, setShowLoader] = useState(false);
    const loaderRef = useRef(null);

  const handleObserver = useCallback((entries) => {
    const [entry] = entries;
    if (entry.isIntersecting) {
        setShowLoader(true);
        setTimeout(()=>{
            setVisibleCount((prev) => prev + 10);
            setShowLoader(false)
        }, 500)
    }
  }, []);

    useEffect(() => {
        const scrollContainer = document.getElementById("payment-scroll-container");

        const observer = new IntersectionObserver(handleObserver, {
            root: scrollContainer, // 내부 스크롤 영역 기준으로
            threshold: 0.5,
        });

        const target = loaderRef.current;
        if (target && scrollContainer) observer.observe(target);
        return () => {
            if (target && scrollContainer) observer.unobserve(target);
        };
    }, [handleObserver]);

    
    useEffect(() => {
        const fetchAndSummarize = async () => {
            try {
                const user_id = parseInt(localStorage.getItem("user_id"));
                const res = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/token/history`,
                    { params: { user_id } }
                );

                if (res.data.success) {
                    const raw = res.data.history;

                    // 🔹 날짜별 그룹핑
                    const summary = {};
                    raw.forEach((item) => {
                        const date = dayjs(item.grant_date).format("YYYY-MM-DD");

                        if (!summary[date]) {
                            summary[date] = {
                                total: 0,
                                granted: 0,
                                remaining_onetime: 0,
                                remaining_subscription: 0,
                            };
                        }
                        // summary[date] = (summary[date] || 0) + item.deducted;
                        summary[date].total += item.deducted;
                        summary[date].granted += item.granted;

                        // 🔁 마지막 값으로 갱신 (가장 최근 값이 밑에 오므로)
                        summary[date].remaining_onetime = item.remaining_onetime;
                        summary[date].remaining_subscription = item.remaining_subscription;
                    });

                    // 🔹 객체 → 배열 변환
                    const grouped = Object.entries(summary).map(([date, value]) => ({
                        date,
                        total: value.total,
                        granted: value.granted,
                        remaining: value.remaining_onetime + value.remaining_subscription,
                    }));

                    setSummaryList(grouped);
                }
            } catch (err) {
                console.error("차감 내역 요약 실패", err);
            }
        };

        fetchAndSummarize();
    }, []);

    const sortedSummary = [...summaryList].sort((a, b) => {
        const aDate = new Date(a.date);
        const bDate = new Date(b.date);
        return sortOrder === "desc" ? bDate - aDate : aDate - bDate;
    });
    
    // const visiblePayments = payments.slice(0, visibleCount);
    // const hasMore = visibleCount < payments.length;
    const visiblePayments = sortedSummary.slice(0, visibleCount);
    const hasMore = visibleCount < sortedSummary.length;

    return (
        <div className="pt-6 text-center">
            <div className="flex justify-end pb-2 items-center text-sm">
                <div className="flex items-center gap-1 cursor-pointer" onClick={toggleSortOrder}>
                    {sortOrder === "desc" ? (
                        <>
                            최신순 <FiChevronDown />
                        </>
                    ) : (
                        <>
                            오래된순 <FiChevronUp />
                        </>
                    )}
                </div>
            </div>

            <div 
                id="payment-scroll-container" 
                className="overflow-y-auto max-h-[50vh] custom-scrollbar border-4"
            >
                <div className="flex text-sm font-semibold text-gray-500 py-2 border-b bg-gray-200
             sticky top-0 z-10">
                    {/* <div style={{ width: "50%" }}>날짜</div>
                    <div style={{ width: "25%" }}>사용량</div>
                    <div style={{ width: "25%" }}>잔여 토큰</div> */}
                    <div style={{ width: "40%" }}>날짜</div>
                    <div style={{ width: "20%" }}>지급</div>
                    <div style={{ width: "20%" }}>사용량</div>
                    <div style={{ width: "20%" }}>잔여 토큰</div>
                </div>

                {visiblePayments.map((item, idx) => (
                    <div key={idx} className="flex text-sm py-3 border-b break-keep">
                        {/* <div style={{ width: "50%" }}>사용한 날짜 (일별)</div> */}
                        {/* <div style={{ width: "25%" }}>10개</div> */}
                        {/* <div style={{ width: "25%" }}>{item[3] || "-"}</div> */}
                        <div style={{ width: "40%" }}>{item.date}</div>
                        <div style={{ width: "20%" }}>{item.granted > 0 ? `+${item.granted}개` : "-"}</div>
                        <div style={{ width: "20%" }}>{item.total}개</div>                        
                        <div style={{ width: "20%" }}>{item.remaining}개</div>
                    </div>
                ))}

                {hasMore && (
                    <div ref={loaderRef} className="py-4 text-sm text-gray-400">
                        {showLoader && "로딩 중..."}
                    </div>
                )}
            </div>

        </div>
    );
};

export default MyTokenHistory;
