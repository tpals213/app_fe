import React, { useState, useEffect, useCallback } from "react";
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


    const toggleRegular = (key, which) => {
        setSelectedRegular(prev => {
            const isSame = prev[key] === which;
            // 같은 버튼을 다시 누르면 전체 해제, 아니면 해당 선택만 유지(단일 선택)
            return isSame ? {} : { [key]: which };
        });
        // (선택 전환 시 수량 초기화가 필요하면 같이 초기화)
        setQuantities({});
    };

    const parsePrice = (price) => parseInt((price + "").replace(/,/g, '')) || 0;


    const plans = React.useMemo(
        () => (Array.isArray(planList) ? planList : []),
        [planList]
    );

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


    // const changeQuantity = (key, delta) => {
    //     setQuantities(prev => {
    //         const current = prev[key] || 1;
    //         const next = Math.max(1, current + delta);
    //         return { ...prev, [key]: next };
    //     });
    // };


    const regularSelected = regularGroups.flatMap((g, i) => {
        const sel = selectedRegular[g.key]; // 'm' | 'y' | 'n'
        if (!sel) return [];
        const plan =
            sel === 'm' ? g.monthly :
                sel === 'y' ? g.yearly :
                    sel === 'n' ? g.none : null;
        if (!plan) return [];

        const planType = String(g.monthly?.TICKET_TYPE ?? g.yearly?.TICKET_TYPE ?? g.none?.TICKET_TYPE ?? "").toLowerCase();

        return [{
            key: `${sel}_${i}`,
            id: plan.TICKET_ID,
            name: plan.TICKET_NAME,
            qty: 1,
            price: parsePrice(plan.TICKET_PRICE),
            type: "regular",
            billingCycle: sel === 'm' ? '월간' : sel === 'y' ? '연간' : '없음',
            planType, // <-- 추가
        }];
    });


    const allSelectedItems = React.useMemo(() => [...regularSelected], [regularSelected]);
    const totalSelectedPrice = React.useMemo(() =>
        allSelectedItems.reduce((sum, it) => (
            sum + it.price * (quantities[it.key] ?? 1)
        ), 0),
        [allSelectedItems, quantities]);


    useEffect(() => {
        const off = addAppMessageListener(async (msg) => {
            if (!["SUBSCRIPTION_RESULT", "PURCHASE_RESULT"].includes(msg?.type)) {
                return;
            }
            setAppMsg(msg || {});

            const p = msg.payload ?? {};
            const success = !!p.success;
            const platform = p.platform ?? "android";
            const productId = p.product_id ?? "";
            const txId = p.transaction_id ?? "";

            alert(
                [
                    `구독 ${success ? "성공 ✅" : "실패/취소 ❌"}`,
                    `플랫폼: ${platform}`,
                    productId && `상품ID: ${productId}`,
                    txId && `거래ID: ${txId}`,
                ].filter(Boolean).join("\n")
            );

            // 성공 시 결제내역 새로고침 원하면 주석 해제
            // if (success) fetchPaymentList();

            // 성공 시 결제 내역 추가 및 토큰 지급

            if (!success) {
                setIsPurchasing(false);
                return;
            }

            // const now = new Date();
            // const user_id = localStorage.getItem("user_id");

            // const selectedItems = allSelectedItems.map(item => ({
            //     user_id,
            //     ticket_id: item.id,
            //     payment_method: "app",
            //     payment_date: now.toISOString(),
            //     qty: item.qty,
            //     type: item.type,
            //     billing_cycle: item.billingCycle,
            //     plan_type: item.planType
            // }));

            // try {
            //     const response = await axios.post(
            //         `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/payment`,
            //         selectedItems,
            //         { headers: { "Content-Type": "application/json" } }
            //     );

            //     if (response.status === 200 || response.status === 201) {
            //         alert("결제가 완료되었습니다!");
            //         await fetchPaymentList(); // ✅ 한 번만, await로
            //     } else {
            //         alert("결제는 처리되었지만 응답이 비정상입니다.");
            //         console.error("결제 요청 실패:", response);
            //     }
            // } catch (error) {
            //     if (error.response) {
            //         if (error.response.status === 400) {
            //             alert("이미 토큰을 구매하였습니다.");
            //         } else {
            //             alert("이용권을 선택해주세요.");
            //         }
            //     } else {
            //         alert("서버와 연결할 수 없습니다. 네트워크 상태를 확인해주세요.");
            //         console.error("요청 자체 실패:", error);
            //     }
            // } finally {
            //     setIsPurchasing(false);
            // }
        });

        return () => off?.();
    }, []);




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


    // 결제 버튼
    const onPurchase = async () => {
        if (allSelectedItems.length === 0) {
            alert("구매할 항목을 선택해주세요.");
            return;
        }

        setIsPurchasing(true);


        // 인앱 결제
        const item = allSelectedItems[0];
        const productId = mapPlanToProductId(item);

        if (item.billingCycle === "없음") {
            sendToApp("START_ONE_TIME_PURCHASE", { product_id: productId });
        } else {
            sendToApp("START_SUBSCRIPTION", { product_id: productId });
        }

        try {
            const info = await requestIapInfoSimple(10000); // 10초 타임아웃 예시
            console.log("[IAPINFO]", info);
            setStateMsg({ type: "IAPINFO", payload: info }); // 화면에 띄우고 싶으면
        } catch (e) {
            console.warn("IAPINFO timeout/error:", e);
        }
    }

    // 구독 해지 버튼
    const onCancelSubscribe = () => {
        // setIsCancelling(true);
        sendToApp("MANAGE_SUBSCRIPTION")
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
                                        {g.monthly && (
                                            <>
                                                <div className="text-sm text-gray-600 pb-3">
                                                    AI토큰 월 {g.tokens}개
                                                    {/* AI토큰 {noExpiry ? "" : "월 "}{g.tokens}개{noExpiry && " (기간제한 없음)"} */}
                                                </div>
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
                                            </>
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
                                            <>
                                                <div className="text-sm text-gray-600 pb-3">
                                                    AI토큰 {g.tokens}개 (기간 제한 없음)
                                                    {/* AI토큰 {noExpiry ? "" : "월 "}{g.tokens}개{noExpiry && " (기간제한 없음)"} */}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleRegular(g.key, "n")}
                                                    className={`pt-1 w-full flex items-center justify-between ${sel === "n" ? "bg-gray-200" : ""}`}
                                                    aria-pressed={sel === "n"}
                                                >
                                                    <div className="text-m font-bold text-[#0095FE]">{fmt(nBase)}원</div>
                                                    <span className={`${sel === "n" ? "text-[#0095FE] font-bold" : "text-gray-300"} pr-2`}>✓</span>
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    <hr />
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


                    </AdsScroll>


                    <div className="pt-10 text-xs text-gray-600 pb-4">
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
                                </li>
                            ))}
                        </ul>

                        <p className="text-sm text-black pt-2 font-semibold">
                            총 결제 금액: <span className="text-[#0095FE]">{totalSelectedPrice.toLocaleString()}원</span>
                        </p>
                    </div>

                    {/* {allSelectedItems[0] ? (mapPlanToProductId(allSelectedItems[0])) : ("")} */}

                    <div className="sticky bottom-0 left-0 right-0 bg-white px-4 py-1">
                        <div className="pb-2">
                            <button
                                onClick={onCancelSubscribe}
                                // disabled={isCancelling}
                                className={`bg-[#0095FE] text-white w-full py-3 rounded-lg text-center font-bold`}
                            // ${isCancelling ? "opacity-20 cursor-not-allowed" : ""}`}
                            >
                                {/* {isCancelling ? "처리 중" : "해지하기"} */}
                                해지하기
                            </button>
                        </div>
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