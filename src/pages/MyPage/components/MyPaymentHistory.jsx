import React, { useEffect, useRef, useState, useCallback } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import '../../../styles/scroll.css'

const PaymentHistory = ({ payments, sortOrder, toggleSortOrder }) => {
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

    const visiblePayments = payments.slice(0, visibleCount);
    const hasMore = visibleCount < payments.length;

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
                    <div style={{ width: "30%" }}>상품명</div>
                    <div style={{ width: "18%" }}>결제 금액</div>
                    <div style={{ width: "25%" }}>결제 일시</div>
                    <div style={{ width: "25%" }}>다음 결제일</div>
                </div>

                {visiblePayments.map((item, idx) => (
                    <div key={idx} className="flex text-sm py-3 border-b break-keep">
                        <div style={{ width: "30%" }}>{item[0]}</div>
                        <div style={{ width: "18%" }}>{item[1].toLocaleString()}원</div>
                        <div style={{ width: "25%" }}>{item[3]}</div>
                        <div style={{ width: "25%" }}>{item[4] || "-"}</div>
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

export default PaymentHistory;
