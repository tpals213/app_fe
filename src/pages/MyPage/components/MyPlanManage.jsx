import React, { useState, useEffect, useCallback, useMemo } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
// import Ticket from "../../../assets/image/mypage/ticket.png";
// import TicketChoice from "../../../assets/image/mypage/ticket_choice.png";
// import AdsScroll from "../../../assets/components/AdsScroll";
import { useNavigate } from "react-router-dom";
// import { useLocation } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";
import PaymentHistory from "./MyPaymentHistory";
import MyTokenHistory from "./MyTokenHistory";
import logo from "../../../assets/image/mypage/wizlogo.svg";
import { sendToApp, addAppMessageListener } from "../../../bridges/appBridge";

function waitAppMessage(filterFn, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
        const off = addAppMessageListener((msg) => {
            try {
                if (filterFn(msg)) {
                    clearTimeout(timer);
                    off?.();
                    resolve(msg);
                }
            } catch { }
        });
        const timer = setTimeout(() => {
            off?.();
            reject(new Error(`waitAppMessage timeout ${timeoutMs}ms`));
        }, timeoutMs);
    });
}

const MyTicket = () => {
    const navigate = useNavigate();
    // const location = useLocation();
    // const store_business_number = location.state.storeBusinessNumber;
    const [tab, setTab] = useState("ticket");
    const [showBizInfo, setShowBizInfo] = useState(false);
    const [showPlanInfo, setShowPlanInfo] = useState(false);
    // const [sortOrder, setSortOrder] = useState("desc");
    const [planList, setPlanList] = useState([]);
    // const [quantities, setQuantities] = useState(planList.map(() => 1)); // 기본 수량 1
    // const [quantities] = useState(planList.map(() => 1)); // 기본 수량 1
    const [sortOrder, setSortOrder] = useState("desc");
    const [paymentList, setPaymentList] = useState([]);
    const [appMsg, setAppMsg] = useState(null);
    const [stateMsg, setStateMsg] = useState(null);
    // const [isCancelling, setIsCancelling] = useState(false);

    useEffect(() => {
        const sendReady = () => {
            window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'WEB_IAP_READY' }));
        };
        sendReady();

        // iOS에서 history 변경/visibility 전환 시도 대비
        window.addEventListener('pageshow', sendReady);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') sendReady();
        });

        return () => {
            window.removeEventListener('pageshow', sendReady);
        };
    }, []);


    const fetchPlans = async () => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/plan/list`);
            setPlanList(res.data || []);
        } catch (err) {
            console.error("목록 조회 실패", err);
        }
    };

    // 결제 내역 호출
    const fetchPaymentList = useCallback(async () => {
        try {
            const user_id = localStorage.getItem("user_id");
            const res = await axios.get(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/list`,
                {
                    params: { user_id },
                }
            );
            setPaymentList(res.data || []);
        } catch (err) {
            console.error("결제 내역 조회 실패", err);
        }
    }, []);

    useEffect(() => {
        fetchPlans();
        // setTab2("ticket_y");
        fetchPaymentList();
    }, [fetchPaymentList]);


    const plans = React.useMemo(
        () => (Array.isArray(planList) ? planList : []),
        [planList]
    );



    function mapPlanToProductId(item) {
        // item.planType: basic | standard | premium | concierge
        // item.billingCycle: "월간" | "연간" | "없음"
        if (item.type !== "regular") {
            throw new Error("정기권 이외 상품은 현재 안드로이드 결제 플로우에 미연결");
        }

        const t = String(item.planType || "").toLowerCase();
        const c = item.billingCycle;

        const table = {
            basic: { "없음": "wm_basic_n" },
            standard: { "월간": "wm_standard_m", "연간": "wm_standard_y" },
            premium: { "월간": "wm_premium_m", "연간": "wm_premium_y" },
            concierge: { "월간": "wm_concierge_m" },
        };

        const productId = table[t]?.[c];
        if (!productId) throw new Error(`매핑 누락: type=${t}, cycle=${c}`);
        return productId;
    }


    async function requestIapInfoSimple(timeoutMs = 8000) {
        sendToApp("GET_IAPINFO");
        const msg = await waitAppMessage((m) => m?.type === "IAPINFO", timeoutMs);
        return msg.payload ?? msg;
    }


    // 구독 해지 버튼
    const onCancelSubscribe = () => {
        // setIsCancelling(true);
        sendToApp("MANAGE_SUBSCRIPTION")
    }

    // 결제 내역 정렬
    const toggleSortOrder = () => {
        setSortOrder(prev => (prev === "desc" ? "asc" : "desc"));
    };

    const sortedPayments = [...paymentList].sort((a, b) => {
        const aDate = new Date(a[2]); // 결제일
        const bDate = new Date(b[2]);
        return sortOrder === "desc" ? bDate - aDate : aDate - bDate;
    });

    const navMyPage = () => {
        // navigate(`/ads/main`, { state: { storeBusinessNumber: store_business_number } });
        navigate("/ads/main", { state: { tab: "mypage" } });
    }

    const onChangePlan = () => {
        navigate("/myticket");
    }

    const parseDateSafe = (v) => {
        if (!v) return null;
        let s = String(v).trim();
        if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(s)) s = s.replace(" ", "T");
        const d = new Date(s);
        return isNaN(d) ? null : d;
    };

    // 개월 더하기 (말일 보정: 1/31 + 1개월 → 2월 말일)
    const addMonthsClamped = (date, months) => {
        const y = date.getFullYear();
        const m = date.getMonth();
        const d = date.getDate();
        const target = new Date(y, m + months, 1);
        const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
        target.setDate(Math.min(d, lastDay));
        target.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
        return target;
    };

    const fmtYYMMDD = (d) => {
        if (!d) return "-";
        const yy = String(d.getFullYear()).slice(-2);
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${yy}.${mm}.${dd}`;
    };

    const calcDDay = (endDate) => {
        if (!endDate) return null;
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        const now = new Date();
        return Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    };

    
    const fmt = (n) => (Number(n) || 0).toLocaleString();

    const mapPaymentRow = (row) => {
        const isCycle2 = [0, 1, 12].includes(Number(row?.[2]));
        const isCycle0 = [0, 1, 12].includes(Number(row?.[0]));
        let name, amount, cycle, paidAt, endAt, tokenAmount;

        if (isCycle2) {
            // [name, amount, cycle, paidAt, endAt, tokenAmount?]
            [name, amount, cycle, paidAt, endAt, tokenAmount] =
                [row[0], row[1], row[2], row[3], row[4], row[5]];
        } else if (isCycle0) {
            // [cycle, name, amount, paidAt, endAt, tokenAmount?]
            [cycle, name, amount, paidAt, endAt, tokenAmount] =
                [row[0], row[1], row[2], row[3], row[4], row[5]];
        } else {
            // 폴백(형태 불명): 기존 인덱스 가정
            [name, amount, cycle, paidAt, endAt, tokenAmount] =
                [row?.[1] ?? row?.[0], row?.[2] ?? row?.[1], row?.[0] ?? row?.[2], row?.[3], row?.[4], row?.[5]];
        }

        return {
            name: String(name ?? "-"),
            amount: Number(amount) || 0,
            cycle: Number(cycle) || 0,                 // 0|1|12
            paidAt: parseDateSafe(paidAt),
            endAt: parseDateSafe(endAt),
            tokens: tokenAmount != null ? Number(tokenAmount) : null,
        };
    };

    // 최신 구독 1건 (결제내역: [name, amount, cycle, paidAt, endAt, ...], cycle = idx 2)
    const latestSub = useMemo(() => {
        const list = Array.isArray(paymentList) ? paymentList : [];
        const rows = list
            .filter(r => [1, 12].includes(Number(r?.[2]))) // 월간/연간만
            .map(r => ({
                name: String(r?.[0] ?? "-"),
                amount: Number(r?.[1]) || 0,
                cycle: Number(r?.[2]) || 0,
                paidAt: parseDateSafe(r?.[3]),
                endAt: parseDateSafe(r?.[4]),
            }))
            .filter(r => r.paidAt)
            .sort((a, b) => b.paidAt - a.paidAt);

        return rows[0] || null;
    }, [paymentList]);

    // 해당 cycle 토큰 수량 (ticket/list 포맷: [cycle, name, amount, paidAt, endAt, token], cycle = idx 0, token = idx 5)
    const tokenAmountForCycle = useMemo(() => {
        if (!latestSub) return null;
        const list = Array.isArray(paymentList) ? paymentList : [];
        const sameCycleRows = list
            .filter(r => Number(r?.[0]) === latestSub.cycle) // idx 0 == BILLING_CYCLE
            .map(r => ({
                token: r?.[5] != null ? Number(r?.[5]) : null,
                paidAt: parseDateSafe(r?.[3]),
            }))
            .filter(x => x.paidAt && x.token != null)
            .sort((a, b) => b.paidAt - a.paidAt);

        return sameCycleRows[0]?.token ?? null;
    }, [paymentList, latestSub]);

    // plan/list 에서 같은 cycle 하나만 사용 (이름 매칭 X)
    const planForCycle = useMemo(() => {
        if (!latestSub) return null;
        const arr = Array.isArray(plans) ? plans : [];
        return arr.find(p => Number(p.BILLING_CYCLE) === latestSub.cycle) || null;
    }, [plans, latestSub]);

    // 화면 바인딩용 현재 플랜 (토큰은 ticket/list만)
    const currentPlan = useMemo(() => {
        if (!latestSub) return null;
        return {
            name: planForCycle?.TICKET_NAME ?? latestSub.name,
            amount: Number(planForCycle?.TICKET_PRICE ?? latestSub.amount) || 0,
            cycle: latestSub.cycle,             // 1 or 12
            tokens: tokenAmountForCycle,        // token/list에서만
            paidAt: latestSub.paidAt,
            endAt: latestSub.endAt,
        };
    }, [latestSub, planForCycle, tokenAmountForCycle]);

    // 다음 결제일 (주기만 사용)
    const nextBilling = useMemo(() => {
        if (!currentPlan) return null;
        const months = currentPlan.cycle === 12 ? 12 : 1;
        const nextDate = addMonthsClamped(currentPlan.paidAt, months);
        return {
            planName: currentPlan.name,
            nextDate,
            amount: currentPlan.amount,
            cycleLabel: currentPlan.cycle === 12 ? "연간" : "월간",
        };
    }, [currentPlan]);

    // 플랜 이용기간: “10/2 결제 → 11/1까지 이용” (다음 결제일 - 1일)
    const planPeriod = useMemo(() => {
        if (!currentPlan) return null;
        const start = currentPlan.paidAt;
        const months = currentPlan.cycle === 12 ? 12 : 1;
        const next = addMonthsClamped(start, months); // 다음 결제일
        const end = new Date(next.getTime());
        end.setDate(end.getDate() - 1);               // 포함 종료일 = 다음 결제일 - 1
        end.setHours(23, 59, 59, 999);
        return { start, end };
    }, [currentPlan]);

    const BulletItem = ({ children, className = "" }) => (
        <li className={`relative pl-4 ${className}`}>
            <span aria-hidden className="absolute left-0 text-black">•</span>
            {children}
        </li>
    );

    const BulletSection = ({ title, items, titleClassName = "" }) => (
        <div>
            <h3 className={`text-sm py-1 font-bold text-black ${titleClassName}`}>{title}</h3>
            <ul className="list list-disc">
                {items.map((txt, i) => (
                    <BulletItem key={`${title}-${i}`}>{txt}</BulletItem>
                ))}
            </ul>
        </div>
    );

    return (
        <div className="bg-white min-h-screen px-3 pt-6">
            <div className="flex items-center justify-start pb-6">
                <div className="px-2">
                    <button onClick={navMyPage}><FiArrowLeft className="w-6 h-6 justify-center translate-y-1" /></button>
                </div>
                <h1 className="text-xl font-bold">플랜 관리</h1>
            </div>

            <div className="flex">
                <button
                    onClick={() => {
                        setTab("ticket");
                        // setTab2("ticket_m");
                    }}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "ticket" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >구독한 플랜</button>
                <button
                    onClick={() => setTab("history")}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "history" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >결제 내역</button>
                <button
                    onClick={() => setTab("token")}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "token" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >토큰 사용 기록</button>
            </div>

            {tab === "ticket" && (
                <div className="pt-4">
                    <div className="w-full rounded-2xl bg-white shadow-[2px_2px_10px_0_rgba(0,0,0,0.04)] px-4 py-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg overflow-hidden grid place-items-center">
                            <img src={logo} className="w-full h-full object-cover border" />
                        </div>
                        <div className="min-w-0 flex-1 flex items-center">
                            <div className="text-xs leading-4 font-semibold text-black">플랜 이용기간</div>
                            <div className="text-sm leading-6 font-bold text-black ml-auto">
                                {planPeriod ? `${fmtYYMMDD(planPeriod.start)}~${fmtYYMMDD(planPeriod.end)}` : "-"}
                            </div>
                        </div>
                        <div className="flex-shrink-0">
                            <span className="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold bg-[#5950FF] text-white">
                                {planPeriod ? (() => {
                                    const d = calcDDay(planPeriod.end);
                                    return d > 0 ? `D-${d}` : d === 0 ? "D-DAY" : `D+${Math.abs(d)}`;
                                })() : "-"}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-1 py-2 mt-3">
                        <p className="text-lg text-black font-bold">사용중인 플랜</p>
                        <button
                            type="button"
                            onClick={onChangePlan}
                            className="text-m text-gray-400 hover:underline"
                        >
                            플랜 변경
                        </button>
                    </div>
                    {currentPlan ? (
                        <div className="mt-2 p-4 rounded-2xl bg-white shadow-[0_4px_15px_0_rgba(0,0,0,0.15)]">
                            <div className="text-base font-bold">{currentPlan.name}</div>

                            <div className="text-sm text-gray-600 pb-3">
                                {currentPlan?.tokens != null
                                    ? `AI토큰 월 ${currentPlan.tokens}개`
                                    : "AI토큰 정보 없음"}
                            </div>

                            <div className="flex items-center justify-between bg-[#E5E5E5]">
                                <div className="flex items-baseline gap-3">
                                    {/* 연간일 때만 원가(예시) */}
                                    {currentPlan.cycle === 12 && (
                                        <div className="text-sm line-through text-gray-400">
                                            {fmt(Math.round(currentPlan.amount / 0.7))}원
                                        </div>
                                    )}
                                    <div className="text-m font-bold text-[#0095FE]">
                                        {fmt(currentPlan.amount)}원
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        / {currentPlan.cycle === 12 ? "1년" : "월"}
                                    </div>
                                </div>
                                <span className="text-[#0095FE] font-bold">✓</span>
                            </div>

                            <hr className="my-2" />

                            {(() => {
                                const name = (currentPlan.name || "").toLowerCase();
                                let features = [];
                                if (name.includes("premium") || name.includes("프리미엄")) {
                                    features = [
                                        "년간 플랜 구매 시 30% 할인",
                                        "AI Report + 상권·입지분석 제공",
                                        "AI 사진 배경제거, 배경변경, 이미지 필터 제공",
                                    ];
                                } else if (name.includes("standard") || name.includes("스탠다드")) {
                                    features = [
                                        "년간 플랜 구매 시 20% 할인",
                                        "AI Report 제공",
                                        "AI 사진 배경제거, 배경변경",
                                    ];
                                } else {
                                    features = [
                                        "AI Report 제공",
                                        "AI 사진 배경제거, 배경변경",
                                    ];
                                }
                                return (
                                    <ul className="mt-1 list-none text-sm text-gray-800">
                                        {features.map((txt, i) => (
                                            <li
                                                key={i}
                                                className="relative pl-4 before:content-['•'] before:absolute before:left-0 before:top-0.5 before:text-base before:text-gray-500"
                                            >
                                                {txt}
                                            </li>
                                        ))}
                                    </ul>
                                );
                            })()}
                        </div>
                    ) : (
                        <div className="text-sm text-gray-500 px-1 py-2">표시할 결제 내역이 없어요.</div>
                    )}

                    <div className="pt-6">
                        <div className="flex items-center justify-between p-1 pt-3">
                            <p className="text-lg text-black font-bold">다음 결제 정보</p>
                            <button
                                type="button"
                                onClick={onCancelSubscribe}
                                className="text-m text-gray-400"
                            >
                                플랜 해지
                            </button>
                        </div>

                        <div className="mt-2 rounded-2xl bg-white shadow-[0_4px_15px_0_rgba(0,0,0,0.15)]">
                            <div className="px-4 pt-3 pb-2 text-base font-bold text-black">
                                {nextBilling ? nextBilling.planName : "구독 정보를 불러오는 중"}
                            </div>
                            <hr className="border-neutral-200 mx-3" />

                            <div className="px-4 py-3 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">결제 예정 날짜</span>
                                    <span className="text-base font-extrabold text-black">
                                        {nextBilling ? fmtYYMMDD(nextBilling.nextDate) : "-"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">결제 예정 금액</span>
                                    <span className="text-base font-extrabold text-[#0095FE]">
                                        {nextBilling ? nextBilling.amount.toLocaleString() : "-"}원
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div className="pt-10 text-sm pb-4 px-2">
                        <button className="w-full flex justify-between items-center font-semibold text-black" onClick={() => setShowPlanInfo(!showPlanInfo)}>
                            플랜 구독 유의사항 {showPlanInfo ? <FiChevronUp /> : <FiChevronDown />}
                        </button>
                        {showPlanInfo && (
                            <div className="pt-2 text-black space-y-3">
                                <BulletSection
                                    title="구매안내"
                                    items={[
                                        "결제 금액은 부가세(VAT)가 포함된 가격입니다.",
                                        "결제 실패 또는 만료 시 핵심 유료 기능이 제한될 수 있습니다. 스토어에서 결제 수단을 확인해 주세요.",
                                        "매월(혹은 매년) 정기 결제 또는 기간 연장에 의해 갱신됩니다.",
                                        "멤버십은 언제든 해지할 수 있습니다.",
                                        "구독 갱신 중단하려면, 구독 종료 하루 전까지 해지해야하며, 앱에서 정기 구독을 신청하면, 각 스토어에서 구독 처리됩니다.",
                                        "언제든 재구독이 가능하지만, 이전 가격·프로모션은 보장되지 않을 수 있습니다.",
                                        "가격·혜택은 사전 예고 후 변경될 수 있습니다. 변경 시 다음 갱신분부터 적용됩니다.",
                                    ]}
                                />

                                <div className="text-sm">
                                    <h3 className="font-semibold text-black">플랜 변경</h3>
                                    <p className="pt-1">[낮은 가격으로 변경(다운 그레이드)]</p>
                                    <ul>
                                        {[
                                            "다음 결제일부터 적용됩니다. 그 전까지는 기존 플랜 혜택 유지합니다.",
                                            "이미 지급된 토큰은 월 말일까지 사용 가능, 다음 사이클부터 하위 플랜 기준으로 지급됩니다.",
                                        ].map((txt, i) => (
                                            <BulletItem key={`down-${i}`}>{txt}</BulletItem>
                                        ))}
                                    </ul>

                                    <p className="pt-1">[높은 가격으로 변경(업그레이드)]</p>
                                    <ul>
                                        {["결제 승인 즉시 상위 플랜 혜택 사용할 수 있습니다."].map((txt, i) => (
                                            <BulletItem key={`up-${i}`}>{txt}</BulletItem>
                                        ))}
                                    </ul>
                                </div>

                                <div className="text-sm">
                                    <h3 className="font-semibold text-black">플랜 해지</h3>
                                    <p className="pt-1">[해지 방법]</p>
                                    <ul>
                                        {[
                                            "구독 해지는 각 스토어의 구독 관리 화면에서만 가능합니다. (앱의 버튼은 스토어 화면으로 이동만 지원)",
                                            "해지 효력 시점: 해지 후 다음 갱신일부터 과금이 중단됩니다. 만료일(갱신 전날)까지는 기존 혜택을 이용하실 수 있습니다.",
                                        ].map((txt, i) => (
                                            <BulletItem key={`down-${i}`}>{txt}</BulletItem>
                                        ))}
                                    </ul>
                                    <p className="pt-1">[토큰/이용권]</p>
                                    <ul>
                                        {[
                                            "매월 지급되는 구독 토큰은 구독이 끝나는 날까지 유효합니다. 해지하더라도 보유 토큰은 만료일까지 사용 가능하며, 차감은 유효기간이 빠른 토큰부터 진행됩니다.",
                                        ].map((txt, i) => (
                                            <BulletItem key={`down-${i}`}>{txt}</BulletItem>
                                        ))}
                                    </ul>
                                    <p className="pt-1">[계정/데이터]</p>
                                    <ul>
                                        {[
                                            "구독 해지는 계정 탈퇴가 아닙니다. 생성한 콘텐츠와 기록은 정책에 따라 보존되며, 계정 탈퇴 시 삭제될 수 있습니다.",
                                        ].map((txt, i) => (
                                            <BulletItem key={`down-${i}`}>{txt}</BulletItem>
                                        ))}
                                    </ul>
                                </div>

                                <BulletSection
                                    title="환불안내"
                                    items={[
                                        "환불은 이미지 생성을 하지 않은 경우 7일 이내 가능합니다.",
                                        "구독 갱신을 중단하려면, 구독 종료 하루전까지 해지해야합니다.",
                                        "환불 규정은 플랫폼(스토어) 정책을 따릅니다. 일부 국가/상품은 부분 환불이 불가할 수 있습니다.",
                                    ]}
                                />
                            </div>
                        )}
                    </div>

                    <div className="text-sm text-gray-600 pb-4 px-2">
                        <button className="w-full flex justify-between items-center font-semibold text-black" onClick={() => setShowBizInfo(!showBizInfo)}>
                            제이에스(주) 사업자 정보 보기 {showBizInfo ? <FiChevronUp /> : <FiChevronDown />}
                        </button>
                        {showBizInfo && (
                        <div className="pt-2 space-y-0.5 text-xs">
                            {appMsg ? JSON.stringify(appMsg, null, 2) : "1"}
                            {stateMsg ? JSON.stringify(appMsg, null, 2) : "2"}

                            <p> · 대표이사 : 정용관 | 사업자등록번호 : 113-86-30615</p>
                            <p> · 주소 : 서울시 영등포구 영등포동8가 92 knk 디지털타워 606호</p>
                            <p> · 상호명 : 제이에스 주식회사 | 법인번호 : 110111-4121143</p>
                            <p> · 문의전화 : 010-5756-9604 (평일 : 10:00 ~ 17:00)</p>
                        </div>
                    )}
                    </div>
                </div>
            )}


            {tab === "history" && (
                <PaymentHistory
                    payments={sortedPayments}
                    sortOrder={sortOrder}
                    toggleSortOrder={toggleSortOrder}
                />
            )}

            {tab === "token" && (
                <MyTokenHistory
                    payments={sortedPayments}
                    sortOrder={sortOrder}
                    toggleSortOrder={toggleSortOrder}
                />
            )}
        </div>
    );
};

export default MyTicket;