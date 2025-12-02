import React, { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ChevronDown from "../../../assets/icons/Chevron/down_black.svg";
import "../../../styles/scroll.css";
import error from "../../../assets/icons/warning/error_gray.svg";
import { ThinButton } from "../../../assets/components/ButtonGroup";

const PERIOD_OPTIONS = ["1개월", "3개월", "6개월"];

const PaymentHistory = ({ payments, sortOrder, toggleSortOrder, onClickBuyToken }) => {
    const navigate = useNavigate();
    const [visibleCount, setVisibleCount] = useState(10);
    const [showLoader, setShowLoader] = useState(false);
    const loaderRef = useRef(null);

    const [period, setPeriod] = useState("1개월");
    const [openPeriodSheet, setOpenPeriodSheet] = useState(false);
    // const [openStatusSheet, setOpenStatusSheet] = useState(false);

    const handleObserver = useCallback((entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
            setShowLoader(true);
            setTimeout(() => {
                setVisibleCount((prev) => prev + 10);
                setShowLoader(false);
            }, 500);
        }
    }, []);

    useEffect(() => {
        const scrollContainer = document.getElementById(
            "payment-scroll-container"
        );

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

    // 최신순(내림차순) 정렬
    const sorted = [...payments].sort((a, b) => {
        const da = new Date(a[4]); // a[4] = "2025-08-25"
        const db = new Date(b[4]);
        return db - da; // 최신순
    });

    // 2) 기간 필터 (1/3/6개월)
    const monthsMap = { "1개월": 1, "3개월": 3, "6개월": 6 };
    const months = monthsMap[period] ?? 1; // 기본 1개월

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const filtered = sorted.filter((item) => {
        const dateStr = item[4]; // "2025-08-25"
        if (!dateStr) return true; // 값 없으면 그냥 포함
        const d = new Date(dateStr); // 로컬 타임 기준
        return d >= startDate;
    });

    // 3) 상태 필터 (item[6]에 "결제 완료"/"결제 실패" 들어 있다고 가정)
    // const filtered = filteredByPeriod.filter((item) => {
    //     const statusText = item[6] || "결제 완료";
    //     if (status === "전체") return true;
    //     return statusText === status;
    // });

    // 4) 반드시 filtered 기준으로!
    const visiblePayments = filtered.slice(0, visibleCount);
    const hasMore = visibleCount < filtered.length;

    // const visiblePayments = payments.slice(0, visibleCount);
    // const hasMore = visibleCount < payments.length;

    // ----------------- 결제 내역 없을 때 -----------------
    if (!payments || payments.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-[24px]">
                <img
                    src={error}
                    alt=""
                    className="flex items-center justify-center"
                />
                <div className="text-t4 text-text-default pt-[20px]">
                    결제 내역이 없어요
                </div>
                <div className="text-b2 text-text-subtle pt-[4px] pb-[16px]">
                    토큰 구매 후 이용해주세요.
                </div>
                <div className="text-b2 text-text-inverse w-[239px]">                    
                    <ThinButton onClick={onClickBuyToken} >토큰 구매하기</ThinButton>
                </div>
            </div>
        );
    }

    return (
        <div className="px-[16px] text-center">
            <div className="pt-[24px] pb-[20px] flex justify-between items-center">
                <div className="text-t3 text-text-default">
                    전체 {filtered.length}
                </div>
                <div className="flex items-center gap-[8px] text-b2">
                    {/* 기간 필터 버튼 */}
                    <button
                        type="button"
                        onClick={() => setOpenPeriodSheet(true)}
                        className="flex items-center gap-[4px]"
                    >
                        <span>{period}</span>
                        <img src={ChevronDown} alt="기간 선택" />
                    </button>
                </div>
            </div>

            <div
                id="payment-scroll-container"
                // className="overflow-y-auto max-h-[50vh] custom-scrollbar border-4"
            >
                {/* <div className="flex text-sm font-semibold text-gray-500 py-2 border-b bg-gray-200
             sticky top-0 z-10">
                    <div style={{ width: "30%" }}>상품명</div>
                    <div style={{ width: "18%" }}>결제 금액</div>
                    <div style={{ width: "25%" }}>결제 일시</div>
                    <div style={{ width: "25%" }}>다음 결제일</div>
                </div> */}
                {/* {visiblePayments.map((item, idx) => (
                    <div key={idx} className="flex text-sm py-3 border-b break-keep">
                        <div style={{ width: "30%" }}>{item[0]}</div>
                        <div style={{ width: "18%" }}>{item[1].toLocaleString()}원</div>
                        <div style={{ width: "25%" }}>{item[4]}</div>
                        <div style={{ width: "25%" }}>{item[5] || "-"}</div>
                    </div>
                ))} */}
                {filtered.length === 0 ? (
                    // 기간 내 결제 내역 없음 (버튼 X, 하지만 헤더/필터는 살아 있음)
                    <div className="flex flex-col items-center justify-center min-h-[50vh] px-[24px]">
                        <img
                            src={error}
                            alt=""
                            className="flex items-center justify-center"
                        />
                        <div className="text-t4 text-text-default pt-[20px]">
                            결제 내역이 없어요
                        </div>
                        <div className="text-b2 text-text-subtle pt-[4px]">
                            토큰 구매 후 이용해주세요.
                        </div>
                    </div>
                ) : (
                    <>
                        {visiblePayments.map((item, idx) => (
                            <div
                                key={idx}
                                className="rounded-[16px] bg-surface-light-subtle px-[16px] py-[12px]"
                            >
                                <div className="flex items-center">
                                    <div className="text-c1 text-text-primary">
                                        결제완료
                                    </div>
                                    <div className="text-c2 text-text-disabled">
                                        {" "}
                                        ・ {item[4]}
                                    </div>
                                </div>
                                <div className="text-t3 text-left text-text-default pt-[8px]">
                                    토큰 {item[3]}개
                                </div>
                                <div className="text-b1 text-left text-text-subtle pt-[8px]">
                                    {item[1].toLocaleString()}원
                                </div>
                            </div>
                        ))}

                        {hasMore && (
                            <div
                                ref={loaderRef}
                                className="py-4 text-sm text-gray-400"
                            >
                                {showLoader && "로딩 중..."}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* 기간 바텀시트 (사진3 왼쪽) */}
            {openPeriodSheet && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
                    onClick={() => setOpenPeriodSheet(false)}
                >
                    <div
                        className="w-full max-w-[480px] bg-white rounded-t-[16px] px-[20px] py-[20px]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="text-t3 text-text-default mb-[12px]">
                            기간
                        </div>
                        <div className="space-y-[12px]">
                            {PERIOD_OPTIONS.map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={
                                        "w-full text-left text-b1 py-[4px] " +
                                        (period === label
                                            ? "text-primary-main"
                                            : "text-text-default")
                                    }
                                    onClick={() => {
                                        setPeriod(label);
                                        setOpenPeriodSheet(false);
                                    }}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentHistory;
