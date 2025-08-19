import React, { useState, useEffect } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import Ticket from "../../../assets/mypage/ticket.png";
import TicketChoice from "../../../assets/mypage/ticket_choice.png";
import AdsScroll from "../../../assets/components/AdsScroll";
import { useNavigate } from "react-router-dom";
// import { useLocation } from "react-router-dom";
import axios from "axios";
import PaymentHistory from "./MyPaymentHistory";
import MyTokenHistory from "./MyTokenHistory";

const MyTicket = () => {
    const navigate = useNavigate();
    // const location = useLocation();
    // const store_business_number = location.state.storeBusinessNumber;
    const [tab, setTab] = useState("ticket");
    const [tab2, setTab2] = useState("ticket_m");
    const [selectedIndexT, setSelectedIndexT] = useState(new Set());
    const [selectedIndexM, setSelectedIndexM] = useState(new Set());
    const [selectedIndex, setSelectedIndex] = useState(new Set());
    const [showBizInfo, setShowBizInfo] = useState(false);
    // const [sortOrder, setSortOrder] = useState("desc");
    const [planList, setPlanList] = useState([]);
    // const [quantities, setQuantities] = useState(planList.map(() => 1)); // 기본 수량 1
    const [quantities] = useState(planList.map(() => 1)); // 기본 수량 1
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
        setTab2("ticket_y");
        fetchPaymentList();
    }, []);

    const toggleSelect = (setFn, selectedSet, idx) => {
        const newSet = new Set(selectedSet);
        if (newSet.has(idx)) {
            newSet.delete(idx);
        } else {
            newSet.add(idx);
        }
        setFn(newSet);
    };

    const parsePrice = (price) => parseInt((price + "").replace(/,/g, '')) || 0;

    const basicPlans = planList.filter(p => p.TICKET_TYPE === "basic");
    const monthlyPlans = planList.filter(p => p.TICKET_TYPE !== "basic" && p.BILLING_CYCLE === 1);
    const yearlyPlans = planList.filter(p => p.TICKET_TYPE !== "basic" && p.BILLING_CYCLE === 12);


    // const changeQuantity = (key, delta) => {
    //     setQuantities(prev => {
    //         const current = prev[key] || 1;
    //         const next = Math.max(1, current + delta);
    //         return { ...prev, [key]: next };
    //     });
    // };


    const getQuantity = (idx) => quantities[idx] || 1;

    const totalSelectedPrice =
        Array.from(selectedIndexT).reduce((sum, idx) => {
            const key = `t_${idx}`;
            return sum + parsePrice(basicPlans[idx].TICKET_PRICE) * getQuantity(key);
        }, 0) +
        Array.from(selectedIndexM).reduce((sum, idx) => {
            const key = `m_${idx}`;
            return sum + parsePrice(monthlyPlans[idx].TICKET_PRICE) * getQuantity(key);
        }, 0) +
        Array.from(selectedIndex).reduce((sum, idx) => {
            const key = `y_${idx}`;
            return sum + parsePrice(yearlyPlans[idx].TICKET_PRICE) * getQuantity(key);
        }, 0);


    const allSelectedItems = [
        ...Array.from(selectedIndexT).map(idx => ({
            key: `t_${idx}`,
            id: basicPlans[idx].TICKET_ID,
            name: basicPlans[idx].TICKET_NAME,
            qty: getQuantity(`t_${idx}`),
            type: "basic"
        })),
        ...Array.from(selectedIndexM).map(idx => ({
            key: `m_${idx}`,
            id: monthlyPlans[idx].TICKET_ID,
            name: monthlyPlans[idx].TICKET_NAME,
            qty: 1,
            type: "regular",
            billingCycle: "월간",
        })),
        ...Array.from(selectedIndex).map(idx => ({
            key: `y_${idx}`,
            id: yearlyPlans[idx].TICKET_ID,
            name: yearlyPlans[idx].TICKET_NAME,
            qty: 1,
            type: "regular",
            billingCycle: "연간"
        })),
    ];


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
            type: item.type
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
                // alert("결제가 완료되었습니다!");
                const { message, bonus_granted } = response.data;
                const baseMsg = message || "결제가 완료되었습니다!";
                const bonusMsg = bonus_granted
                    ? "첫 구매 결제 혜택으로 토큰 5개를 추가 지급해드립니다!"
                    : null;
                alert(bonusMsg ? `${baseMsg}\n\n🎁 ${bonusMsg}` : baseMsg);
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

    const getOriginalPrice = (discounted) => Math.round(parsePrice(discounted) / 0.8);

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

    return (
        <div className="bg-white min-h-screen px-3 pt-6">
            <div className="flex items-center justify-start pb-6">
                <div className="pl-2 pr-4">
                    <button onClick={navMyPage}>✕</button>
                </div>
                <h1 className="text-xl font-bold">이용권 관리</h1>
            </div>

            <div className="flex">
                <button
                    onClick={() => {
                        setTab("ticket");
                        setTab2("ticket_m");
                    }}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "ticket" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >이용권</button>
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
                    <p className="text-lg text-black font-semibold pb-2">wizAD 토큰</p>
                    <div className="text-gray-500 text-xs pb-4">
                        <p>※ 단순결제의 경우, 토큰의 유효기간은 존재하지 않습니다.</p>
                        <p>※ 단순결제의 경우, 중도 해지 시 사용한 토큰 수 만큼 차감 후 환불 됩니다.</p>
                        <p>※ 문자 발송의 경우 통신사 정책에 따라 별도 과금이 청구 될 수 있습니다.</p>

                    </div>
                    <AdsScroll>
                        {basicPlans.map((item, idx) => (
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
                        ))}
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

                    {tab2 === "ticket_m" && (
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
                    )}


                    <div className="pt-6 text-xs text-gray-600 pb-4">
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
                                        {item.type === "basic" ? (
                                            <>
                                                {/* <button
                                                    onClick={() => changeQuantity(item.key, -1)}
                                                    className="px-2 py-0.5 text-sm border rounded text-[#0095FE] border-[#0095FE]"
                                                >–</button> */}
                                                <span className="min-w-[16px] text-center">{quantities[item.key] || 1} 개</span>
                                                {/* <button
                                                    onClick={() => changeQuantity(item.key, +1)}
                                                    className="px-2 py-0.5 text-sm border rounded text-[#0095FE] border-[#0095FE]"
                                                >+</button> */}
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
                            {/* 선택했을 때만 가능하게 */}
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