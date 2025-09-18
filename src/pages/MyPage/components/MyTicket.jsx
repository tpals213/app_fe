import React, { useState, useEffect } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
// import Ticket from "../../../assets/image/mypage/ticket.png";
// import TicketChoice from "../../../assets/image/mypage/ticket_choice.png";
import AdsScroll from "../../../assets/components/AdsScroll";
import { useNavigate } from "react-router-dom";
// import { useLocation } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";
import PaymentHistory from "./MyPaymentHistory";
import MyTokenHistory from "./MyTokenHistory";

const MyTicket = () => {
    const navigate = useNavigate();
    // const location = useLocation();
    // const store_business_number = location.state.storeBusinessNumber;
    const [tab, setTab] = useState("ticket");
    // const [tab2, setTab2] = useState("ticket_m");
    // const [selectedIndexT, setSelectedIndexT] = useState(new Set());
    const [selectedRegular, setSelectedRegular] = useState({});      // { [groupKey]: 'm' | 'y' }
    // const [selectedIndexM, setSelectedIndexM] = useState(new Set());
    // const [selectedIndex, setSelectedIndex] = useState(new Set());
    const [showBizInfo, setShowBizInfo] = useState(false);
    // const [sortOrder, setSortOrder] = useState("desc");
    const [planList, setPlanList] = useState([]);
    const [quantities, setQuantities] = useState(planList.map(() => 1)); // 기본 수량 1
    // const [quantities] = useState(planList.map(() => 1)); // 기본 수량 1
    const [sortOrder, setSortOrder] = useState("desc");
    const [paymentList, setPaymentList] = useState([]);
    const [isPurchasing, setIsPurchasing] = useState(false);

    const fetchPlans = async () => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_FASTAPI_ADS_URL}/plan/list`);
            setPlanList(res.data || []);
        } catch (err) {
            console.error("목록 조회 실패", err);
        }
    };

    // 결제 내역 호출
    const fetchPaymentList = async () => {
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
    }

    useEffect(() => {
        fetchPlans();
        // setTab2("ticket_y");
        fetchPaymentList();
    }, []);

    // 단건
    // const toggleSelect = (setFn, selectedSet, idx) => {
    //     const newSet = new Set(selectedSet);
    //     if (newSet.has(idx)) {
    //         newSet.delete(idx);
    //     } else {
    //         newSet.add(idx);
    //     }
    //     setFn(newSet);
    // };

    const toggleRegular = (key, which) => {
        setSelectedRegular(prev => ({ ...prev, [key]: prev[key] === which ? undefined : which }));
    };

    const parsePrice = (price) => parseInt((price + "").replace(/,/g, '')) || 0;

    // const basicPlans = planList.filter(p => p.TICKET_TYPE === "basic");
    // const monthlyPlans = planList.filter(p => p.TICKET_TYPE !== "basic" && p.BILLING_CYCLE === 1);
    // const yearlyPlans = planList.filter(p => p.TICKET_TYPE !== "basic" && p.BILLING_CYCLE === 12);
    const plans = React.useMemo(
        () => (Array.isArray(planList) ? planList : []),
        [planList]
    );
    // const basicPlans = plans.filter(p => String(p.TICKET_TYPE || "").toLowerCase() === "basic");

    // 월/연을 한 카드로 묶기: (TICKET_TYPE + TOKEN_AMOUNT) 기준
    const regularGroups = React.useMemo(() => {
        const map = new Map();
        for (const p of plans) {
            const type = String(p.TICKET_TYPE || "").toLowerCase();
            if (type === "test" || type === "start") continue;
            const key = `${p.TICKET_TYPE}|${p.TOKEN_AMOUNT}`;
            if (!map.has(key)) {
                map.set(key, {
                    key,
                    name: p.TICKET_NAME,
                    tokens: p.TOKEN_AMOUNT,
                    monthly: null,
                    yearly: null
                });
            }
            const g = map.get(key);
            const cycle = Number(p.BILLING_CYCLE);
            if (cycle === 1) g.monthly = p;
            if (cycle === 12) g.yearly = p;
            if (cycle === 0) g.none = p;
        }
        return Array.from(map.values()).sort(
        (a, b) =>
        Number(a.key.toLowerCase().startsWith('basic|')) -
        Number(b.key.toLowerCase().startsWith('basic|'))
    );
    }, [plans]);


    const changeQuantity = (key, delta) => {
        setQuantities(prev => {
            const current = prev[key] || 1;
            const next = Math.max(1, current + delta);
            return { ...prev, [key]: next };
        });
    };


    // const getQuantity = (idx) => quantities[idx] || 1;

    // const totalSelectedPrice =
    //     Array.from(selectedIndexT).reduce((sum, idx) => {
    //         const key = `t_${idx}`;
    //         return sum + parsePrice(basicPlans[idx].TICKET_PRICE) * getQuantity(key);
    //     }, 0) +
    //     Array.from(selectedIndexM).reduce((sum, idx) => {
    //         const key = `m_${idx}`;
    //         return sum + parsePrice(monthlyPlans[idx].TICKET_PRICE) * getQuantity(key);
    //     }, 0) +
    //     Array.from(selectedIndex).reduce((sum, idx) => {
    //         const key = `y_${idx}`;
    //         return sum + parsePrice(yearlyPlans[idx].TICKET_PRICE) * getQuantity(key);
    //     }, 0);


    // const allSelectedItems = [
    //     ...Array.from(selectedIndexT).map(idx => ({
    //         key: `t_${idx}`,
    //         id: basicPlans[idx].TICKET_ID,
    //         name: basicPlans[idx].TICKET_NAME,
    //         qty: getQuantity(`t_${idx}`),
    //         type: "basic"
    //     })),
    //     ...Array.from(selectedIndexM).map(idx => ({
    //         key: `m_${idx}`,
    //         id: monthlyPlans[idx].TICKET_ID,
    //         name: monthlyPlans[idx].TICKET_NAME,
    //         qty: 1,
    //         type: "regular",
    //         billingCycle: "월간",
    //     })),
    //     ...Array.from(selectedIndex).map(idx => ({
    //         key: `y_${idx}`,
    //         id: yearlyPlans[idx].TICKET_ID,
    //         name: yearlyPlans[idx].TICKET_NAME,
    //         qty: 1,
    //         type: "regular",
    //         billingCycle: "연간"
    //     })),
    // ];

    
    // 선택 아이템 계산(단건 + 정기)
    // const basicSelected = Array.from(selectedIndexT).map(idx => {
    //     const p = basicPlans[idx];
    //     const key = `t_${idx}`;
    //     return {
    //         key,
    //         id: p.TICKET_ID,
    //         name: p.TICKET_NAME,
    //         qty: getQuantity(key),
    //         price: parsePrice(p.TICKET_PRICE),
    //         type: "basic"
    //     };
    // });

    const regularSelected = regularGroups.flatMap((g, i) => {
        const sel = selectedRegular[g.key]; // 'm' | 'y'
        if (!sel) return [];
        const plan =
            sel === 'm' ? g.monthly :
            sel === 'y' ? g.yearly  :
            sel === 'n' ? g.none    :
            null;
        if (!plan) return [];
        return [{
            key: `${sel}_${i}`,
            id: plan.TICKET_ID,
            name: plan.TICKET_NAME,
            qty: 1,
            price: parsePrice(plan.TICKET_PRICE),
            type: "regular",
            billingCycle: sel === 'm' ? '월간' : sel === 'y' ? '연간' : '없음',
        }];
    });

    // const allSelectedItems = [...regularSelected];
    const allSelectedItems = React.useMemo(() => [...regularSelected], [regularSelected]);
    // const totalSelectedPrice = allSelectedItems.reduce((sum, it) => sum + it.price * it.qty, 0);
    const totalSelectedPrice = React.useMemo(() =>
        allSelectedItems.reduce((sum, it) => (
            sum + it.price * (quantities[it.key] ?? 1)
        ), 0),
    [allSelectedItems, quantities]);


    // 결제 버튼
    const onPurchase = async () => {
        if (allSelectedItems.length === 0) {
            alert("구매할 항목을 선택해주세요.");
            return;
        }

        setIsPurchasing(true);
        
        const now = new Date();
        const user_id = localStorage.getItem("user_id");

        const selectedItems = allSelectedItems.map(item => ({
            user_id,
            ticket_id: item.id,
            payment_method: "app", // 예시로 앱 결제
            payment_date: now.toISOString(),
            qty: item.qty,
            type: item.type,
            billingCycle: item.billingCycle
        }));

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/payment`,
                selectedItems,
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.status === 200 || response.status === 201) {
                alert("결제가 완료되었습니다!");
                fetchPaymentList(); // 결제 내역 업데이트
                await fetchPaymentList();
            } else {
                alert("결제는 처리되었지만 응답이 비정상입니다.");
                console.error("결제 요청 실패:", response);
            }            
        } catch (error) {
            if (error.response) {
                if (error.response.status === 400) {
                    alert("이미 토큰을 구매하였습니다.");
                }
                else {
                    alert("이용권을 선택해주세요.");
                }        
            } else {
                alert("서버와 연결할 수 없습니다. 네트워크 상태를 확인해주세요.");
                console.error("요청 자체 실패:", error);
            }
        } finally {
            setIsPurchasing(false)
        }
    }

    // const getOriginalPrice = (discounted) => Math.round(parsePrice(discounted) / 0.8);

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

    const fmt = (n) => (Number(n) || 0).toLocaleString();

    return (
        <div className="bg-white min-h-screen px-3 pt-6">
            <div className="flex items-center justify-start pb-6">
                <div className="px-2">
                    <button onClick={navMyPage}><FiArrowLeft className="w-6 h-6 justify-center translate-y-1" /></button>
                </div>
                <h1 className="text-xl font-bold">플랜 구매</h1>
            </div>

            <div className="flex">
                <button
                    onClick={() => {
                        setTab("ticket");
                        // setTab2("ticket_m");
                    }}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "ticket" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >플랜상품</button>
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
                    <p className="text-lg text-black font-semibold pb-2">wizMarket 플랜이용 방법</p>
                    <div className="text-gray-500 text-xs pb-8">
                        <p>※ 정기결제의 경우, 이용기간 30일 기준으로 자동으로 결제됩니다.</p>
                        <p>※ 문자발송시 통신사 정책에 따라 별도 과금이 청구 될 수 있습니다.</p>
                        <p>※ 중도 해지 시 할인 받은 금액 만큼 차감 후 환불 처리 됩니다.</p>
                    </div>
                    {/* 정기권(월/연 한 카드) */}
                    <AdsScroll>
                        {regularGroups.map(g => {
                            const sel = selectedRegular[g.key]; // 'm' | 'y'
                            const mPrice = g.monthly ? Number(g.monthly.TICKET_PRICE) : null;
                            const yPrice = g.yearly ? Number(g.yearly.TICKET_PRICE) : null;
                            const yBase = mPrice != null ? mPrice * 12 : null; // 연간 원가(월*12)
                            const nBase = g.none ? Number(g.none.TICKET_PRICE) : null;

                            return (
                                <div key={g.key} className="relative w-[300px] border rounded-2xl ring-1 ring-gray-200 bg-white p-4 z-0 mb-2
                                                            shadow-[0_4px_4px_rgba(0,0,0,0.25)]">
                                    <div className="flex flex-col min-h-[125px]">
                                        <div className="text-base font-bold">{g.name}</div>
                                        <div className="text-sm text-gray-600 pb-3">
                                            AI토큰 월 {g.tokens}개
                                            {/* AI토큰 {noExpiry ? "" : "월 "}{g.tokens}개{noExpiry && " (기간제한 없음)"} */}
                                        </div>

                                        {g.monthly && (
                                            <button
                                                type="button"
                                                onClick={() => toggleRegular(g.key, "m")}
                                                className={`pt-1 w-full flex items-center justify-between ${sel === "m" ? "bg-gray-200" : ""}`}
                                                aria-pressed={sel === "m"}
                                            >
                                                <div className="text-m font-bold text-[#0095FE]">{fmt(mPrice)}원</div>
                                                <div className="text-sm text-gray-500">/ 월(자동연장)</div>
                                                <span className={`${sel === "m" ? "text-[#0095FE] font-bold" : "text-gray-300"} pr-2`}>✓</span>
                                            </button>
                                        )}

                                        {g.yearly && (
                                            <button
                                                type="button"
                                                onClick={() => toggleRegular(g.key, "y")}
                                                className={`pt-1 w-full flex items-center justify-between ${sel === "y" ? "bg-gray-200" : ""}`}
                                                aria-pressed={sel === "y"}
                                            >
                                                <div className="flex items-baseline gap-3">
                                                    {yBase != null && <div className="text-sm line-through text-gray-400">{fmt(yBase)}원</div>}
                                                    <div className="text-m font-bold text-[#0095FE]">{fmt(yPrice)}원</div>
                                                    <div className="text-sm text-gray-500">/ 1년</div>
                                                </div>
                                                <span className={`${sel === "y" ? "text-[#0095FE] font-bold" : "text-gray-300"} pr-2`}>✓</span>
                                            </button>
                                        )}

                                        {g.none && (
                                            <button
                                                type="button"
                                                onClick={() => toggleRegular(g.key, "n")}
                                                className={`pt-1 w-full flex items-center justify-between ${sel === "n" ? "bg-gray-200" : ""}`}
                                                aria-pressed={sel === "n"}
                                            >
                                                <div className="text-m font-bold text-[#0095FE]">{fmt(nBase)}원</div>
                                                <div className="text-sm text-gray-500">/ 월</div>
                                                <span className={`${sel === "n" ? "text-[#0095FE] font-bold" : "text-gray-300"} pr-2`}>✓</span>
                                            </button>
                                        )}
                                    </div>
                                    
                                    <hr/>
                                    {(() => {
                                        const type = String(g.monthly?.TICKET_TYPE ?? g.yearly?.TICKET_TYPE ?? "").toLowerCase();
                                        
                                        // 타입별 문구 정의
                                        let features = [];
                                        if (type === "standard") {
                                            features = [
                                                "년간 플랜 구매 시 20% 할인",
                                                "AI Report 제공",
                                                "AI 사진 배경제거, 배경변경",
                                            ];
                                        } else if (type === "premium") {
                                            features = [
                                                "년간 플랜 구매 시 30% 할인",
                                                "AI Report + 상권·입지분석 제공",
                                                "AI 사진 배경제거, 배경변경, 이미지 필터 제공",
                                            ];
                                        } else if (type === "concierge") {
                                            features = [
                                                "프리미엄 플랜과 동일 기능 적용",
                                                "AI 마케팅 전문가가 월 40회 사용자 채널에 마케팅 콘텐츠 등록",
                                            ];
                                       } else {
                                            features = [
                                                "AI Report 제공",
                                                "AI 사진 배경제거, 배경변경",
                                            ];
                                       }
                                       return (
                                            <ul className="mt-2 list-none text-sm text-gray-800">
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
                            );
                        })}
                        {/* {basicPlans.map((p, idx) => {
                            const key = `t_${idx}`;
                            const selected = selectedIndexT.has(idx);

                            return (
                                <div
                                    key={key}
                                    className={`relative w-[300px] border rounded-2xl ring-1 ring-gray-200 bg-white p-4
                                            ${selected ? "ring-[#0095FE]" : "ring-gray-200"}`}
                                >
                                    <div className="flex flex-col min-h-[110px]">
                                        <div className="text-base font-bold">{p.TICKET_NAME}</div>
                                        <div className="text-sm text-gray-600 pb-2">
                                            AI토큰 {p.TOKEN_COUNT}개 (기간제한 없음)
                                        </div>

                                        <div className="flex items-center justify-between">                                            
                                            <button
                                                type="button"
                                                onClick={() => toggleSelect(setSelectedIndexT, selectedIndexT, idx)}
                                                className={`pt-1 w-full flex items-center justify-between ${selected ? "bg-gray-200" : ""}`}
                                                // className={`pt-1 w-full flex items-center justify-between 
                                                //     ${selected ? "bg-[#EAF5FF] border-[#0095FE] text-[#0095FE] font-bold" 
                                                //                     : "bg-white border-gray-300 text-gray-600"}`}
                                                aria-pressed={selected}
                                                // className={`px-3 py-1 rounded-lg border
                                                //         ${selected ? "bg-[#EAF5FF] border-[#0095FE] text-[#0095FE] font-bold" 
                                                //                     : "bg-white border-gray-300 text-gray-600"}`}
                                            >
                                                <div className="text-m font-bold text-[#0095FE]">{fmt(5500)}원</div>
                                                <div className="text-sm text-gray-500">/ 월</div>
                                                <span className={`${selected ? "text-[#0095FE] font-bold" : "text-gray-300"} pr-2`}>✓</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })} */}
                        {/* {basicPlans.map((item, idx) => (
                            <div key={idx} className="relative h-32 flex-shrink-0 cursor-pointer" onClick={() => toggleSelect(setSelectedIndexT, selectedIndexT, idx)}>
                                <img src={selectedIndexT.has(idx) ? TicketChoice : Ticket} className="w-full h-full object-cover" alt="token" />
                                <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                    <div className="flex justify-between items-center">
                                        <div className="text-lg font-semibold">{item.TICKET_NAME}</div>
                                        {selectedIndexT.has(idx) && <div className="text-[#0095FE] font-bold">✓</div>}
                                    </div>
                                    <div className="text-sm pb-3">AI토큰 {item.TOKEN_AMOUNT}개</div>
                                    <div className="text-lg text-[#0095FE] font-bold pt-4">{item.TICKET_PRICE.toLocaleString()}원 <span className="text-xs">(VAT 포함)</span></div>
                                </div>
                            </div>
                        ))} */}
                        {/* {basicPlans.map((item, idx) => {
                            const isDisabled = idx !== 1;
                            const isSelected = selectedIndexT.has(idx);

                            return (
                                <div
                                    key={idx}
                                    className={`relative h-32 flex-shrink-0 cursor-pointer ${isDisabled ? "opacity-50 pointer-events-none" : ""}`}
                                    onClick={() => {
                                        if (!isDisabled) toggleSelect(setSelectedIndexT, selectedIndexT, idx);
                                    }}
                                >
                                    <img
                                        src={isSelected ? TicketChoice : Ticket}
                                        className="w-full h-full object-cover"
                                        alt="token"
                                    />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{item.TICKET_NAME}</div>
                                            {isSelected && <div className="text-[#0095FE] font-bold">✓</div>}
                                        </div>
                                        <div className="text-sm pb-3">AI토큰 {item.TOKEN_AMOUNT}개</div>
                                        <div className="text-lg text-[#0095FE] font-bold pt-4">
                                            {item.TICKET_PRICE.toLocaleString()}원 <span className="text-xs">(VAT 포함)</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })} */}

                    </AdsScroll>

                    {/* <p className="pt-6 text-lg font-semibold">wizAD 정기 이용권</p>
                    <div className="text-gray-500 text-xs pb-4">
                        <p>※ 정기결제의 경우, 선택하신 이용 기간 기준으로 자동으로 결제됩니다.</p>
                        <p>※ 중도 해지 시 할인 받은 금액 만큼 차감 후 환불 처리 됩니다.</p>
                    </div>
                    <div className="flex pb-4">
                        <button onClick={() => setTab2("ticket_m")} className={`flex-1 pb-1 text-center font-semibold ${tab2 === "ticket_m" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}>월</button>
                        <button onClick={() => setTab2("ticket_y")} className={`flex-1 pb-1 text-center font-semibold ${tab2 === "ticket_y" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}>년</button>
                    </div> */}

                    {/* {tab2 === "ticket_m" && (
                        <AdsScroll>
                            {monthlyPlans.map((item, idx) => (
                                <div key={idx} className="relative h-32 flex-shrink-0 cursor-pointer" onClick={() => toggleSelect(setSelectedIndexM, selectedIndexM, idx)}>
                                    <img src={selectedIndexM.has(idx) ? TicketChoice : Ticket} className="w-full h-full object-cover" alt="ticket" />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{item.TICKET_NAME}</div>
                                            {selectedIndexM.has(idx) && <div className="text-[#0095FE] font-bold">✓</div>}
                                        </div>
                                        <div className="text-sm pb-6">AI토큰 월 {item.TOKEN_AMOUNT}개</div>
                                        <div className="text-lg text-[#0095FE] font-bold">{item.TICKET_PRICE.toLocaleString()}원 <span className="text-xs">(VAT 포함)</span></div>
                                    </div>
                                </div>
                            ))}
                        </AdsScroll>
                    )}

                    {tab2 === "ticket_y" && (
                        <AdsScroll>
                            {yearlyPlans.map((item, idx) => (
                                <div key={idx} className="relative h-32 flex-shrink-0 cursor-pointer" onClick={() => toggleSelect(setSelectedIndex, selectedIndex, idx)}>
                                    <img src={selectedIndex.has(idx) ? TicketChoice : Ticket} className="w-full h-full object-cover" alt="ticket" />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{item.TICKET_NAME}</div>
                                            {selectedIndex.has(idx) && <div className="text-[#0095FE] font-bold">✓</div>}
                                        </div>
                                        <div className="text-sm pb-6">AI토큰 월 {item.TOKEN_AMOUNT}개</div>
                                        <div className="text-sm text-gray-500 line-through">
                                            {getOriginalPrice(item.TICKET_PRICE).toLocaleString()}원
                                        </div>
                                        <div className="text-lg text-[#0095FE] font-bold">
                                            {item.TICKET_PRICE.toLocaleString()}원 <span className="text-xs">(VAT 포함)</span>
                                        </div>

                                    </div>
                                </div>
                            ))}
                        </AdsScroll>
                    )}
                    {tab2 === "ticket_m" && (
                        <AdsScroll>
                            {monthlyPlans.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="relative h-32 flex-shrink-0 cursor-not-allowed opacity-50 pointer-events-none"
                                >
                                    <img
                                        src={selectedIndexM.has(idx) ? TicketChoice : Ticket}
                                        className="w-full h-full object-cover"
                                        alt="ticket"
                                    />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{item.TICKET_NAME}</div>
                                            {selectedIndexM.has(idx) && (
                                                <div className="text-[#0095FE] font-bold">✓</div>
                                            )}
                                        </div>
                                        <div className="text-sm pb-6">AI토큰 월 {item.TOKEN_AMOUNT}개</div>
                                        <div className="text-lg text-[#0095FE] font-bold">
                                            {item.TICKET_PRICE.toLocaleString()}원{" "}
                                            <span className="text-xs">(VAT 포함)</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </AdsScroll>
                    )}

                    {tab2 === "ticket_y" && (
                        <AdsScroll>
                            {yearlyPlans.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="relative h-32 flex-shrink-0 cursor-not-allowed opacity-50 pointer-events-none"
                                >
                                    <img
                                        src={selectedIndex.has(idx) ? TicketChoice : Ticket}
                                        className="w-full h-full object-cover"
                                        alt="ticket"
                                    />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{item.TICKET_NAME}</div>
                                            {selectedIndex.has(idx) && (
                                                <div className="text-[#0095FE] font-bold">✓</div>
                                            )}
                                        </div>
                                        <div className="text-sm pb-6">AI토큰 월 {item.TOKEN_AMOUNT}개</div>
                                        <div className="text-sm text-gray-500 line-through">
                                            {getOriginalPrice(item.TICKET_PRICE).toLocaleString()}원
                                        </div>
                                        <div className="text-lg text-[#0095FE] font-bold">
                                            {item.TICKET_PRICE.toLocaleString()}원{" "}
                                            <span className="text-xs">(VAT 포함)</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </AdsScroll>
                    )} */}


                    <div className="pt-10 text-xs text-gray-600 pb-4">
                        <button className="w-full flex justify-between items-center font-semibold text-black" onClick={() => setShowBizInfo(!showBizInfo)}>
                            제이에스(주) 사업자 정보 보기 {showBizInfo ? <FiChevronUp /> : <FiChevronDown />}
                        </button>
                        {showBizInfo && (
                            <div className="pt-2 space-y-0.5 text-xs">
                                <p> · 대표이사 : 정용관 | 사업자등록번호 : 113-86-30615</p>
                                <p> · 주소 : 서울시 영등포구 영등포동8가 92 knk 디지털타워 606호</p>
                                <p> · 상호명 : 제이에스 주식회사 | 법인번호 : 110111-4121143</p>
                                <p> · 문의전화 : 010-5756-9604 (평일 : 10:00 ~ 17:00)</p>
                            </div>
                        )}
                    </div>

                    <div className="pt-6 text-xs text-gray-600 pb-4">
                        <p className="font-semibold">선택하신 항목</p>
                        <ul className="list-disc pl-5 pt-2 text-sm text-black space-y-1">
                            {allSelectedItems.map((item, idx) => (
                                <li key={idx} className="flex items-center justify-between">
                                    <span>
                                        {item.name}
                                        {item.billingCycle && (
                                            <span className="text-xs text-gray-500 ml-1">({item.billingCycle})</span>
                                        )}
                                    </span>
                                    <div className="flex items-center gap-2 pr-4">
                                        {item.billingCycle === "없음" ? (
                                            <>
                                                <button
                                                    onClick={() => changeQuantity(item.key, -1)}
                                                    className="px-2 py-0.5 text-sm border rounded text-[#0095FE] border-[#0095FE]"
                                                >–</button>
                                                <span className="min-w-[16px] text-center">{quantities[item.key] || 1} 개</span>
                                                <button
                                                    onClick={() => changeQuantity(item.key, +1)}
                                                    className="px-2 py-0.5 text-sm border rounded text-[#0095FE] border-[#0095FE]"
                                                >+</button>
                                            </>
                                        ) : ( 
                                            <>
                                                <span className="min-w-[16px] text-center pr-0.5">1 개</span>
                                                <div className="px-3 py-0.5 text-sm" /> {/* 가짜 자리 + 버튼 위치 */}
                                            </>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <p className="text-sm text-black pt-2 font-semibold">
                            총 결제 금액: <span className="text-[#0095FE]">{totalSelectedPrice.toLocaleString()}원</span>
                        </p>
                    </div>



                    <div className="sticky bottom-0 left-0 right-0 bg-white p-4">
                        <button
                            onClick={onPurchase}
                            disabled={isPurchasing || allSelectedItems.length === 0}
                            className={`bg-[#0095FE] text-white w-full py-3 rounded-lg text-center font-bold
                            ${isPurchasing || allSelectedItems.length === 0 ? "opacity-20 cursor-not-allowed" : ""}`}
                        >
                            {/* 구매하기 */}
                            {isPurchasing ? "처리 중" : "구매하기"}
                        </button>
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