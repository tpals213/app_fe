// src/pages/MyPage/MyTicket.jsx (예시 경로)

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import { sendToApp, addAppMessageListener } from "../../../bridges/appBridge";
import useAuth from "../../../hooks/Regist/useAuth";
import AuthDebugPanelInline from "../../AdsLogin/components/detailComponents/AuthDebugPanelInline";
import check from "../../../assets/icons/Select/check_checked.svg";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import home from "../../../assets/icons/Arrow/left.svg";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import radioOn from "../../../assets/icons/Select/radio_checked_color.svg"
import radioOff from "../../../assets/icons/Select/radio_unchecked.svg"
import PaymentHistory from "./MyPaymentHistory";
// import chevronUp from "../../../assets/icons/Chevron/up_black.svg";
// import chevronDown from "../../../assets/icons/Chevron/down_black.svg";
import TokenBizInfoPage from "../../../assets/components/TokenBizInfoPage";

const API = process.env.REACT_APP_FASTAPI_ADS_URL;

// 앱 메시지 기다리는 헬퍼
function waitAppMessage(filterFn, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
        const off = addAppMessageListener((msg) => {
            try {
                if (filterFn(msg)) {
                    clearTimeout(timer);
                    off?.();
                    resolve(msg);
                }
            } catch {
                // 무시
            }
        });

        const timer = setTimeout(() => {
            off?.();
            reject(new Error(`waitAppMessage timeout ${timeoutMs}ms`));
        }, timeoutMs);
    });
}

// 숫자 → "5,500" 포맷
const fmt = (n) => (Number(n) || 0).toLocaleString("ko-KR");

const MyTicket = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const initialTab = location.state?.tab || "token";
    const [activeTab, setActiveTab] = useState(initialTab);
    const { headerRef, headerSpace } = useFixedLayout();

    const [planList, setPlanList] = useState([]);
    const [paymentList, setPaymentList] = useState([]);
    const [selectedTicketId, setSelectedTicketId] = useState(null);

    const [isPurchasing, setIsPurchasing] = useState(false);

    // const [showBizInfo, setShowBizInfo] = useState(false);
    const [, setAppMsg] = useState(null);
    const [, setStateMsg] = useState(null);

    const { session, isAuthed, loading, error } = useAuth();

    // 서버로 보낼 마지막 결제 payload
    const lastPurchasePayloadRef = useRef(null);

    // 상단 state들 아래에 추가
    const [sortOrder, setSortOrder] = useState("desc"); // "asc" | "desc"

    // 결제 내역 정렬
    const sortedPayments = useMemo(() => {
        if (!Array.isArray(paymentList)) return [];
        const arr = [...paymentList];

        // 예시: created_at 이나 payment_date 기준 정렬
        // 백엔드에서 어떤 필드 주는지에 맞추면 됨
        return arr.sort((a, b) => {
            const aTime = new Date(a.payment_date || a.created_at || 0).getTime();
            const bTime = new Date(b.payment_date || b.created_at || 0).getTime();
            return sortOrder === "desc" ? bTime - aTime : aTime - bTime;
        });
    }, [paymentList, sortOrder]);

    const toggleSortOrder = () => {
        setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    };

    // ===== 웹뷰 쪽에 "IAP 준비됨" 알림 =====
    useEffect(() => {
        const sendReady = () => {
            window.ReactNativeWebView?.postMessage(
                JSON.stringify({ type: "WEB_IAP_READY" })
            );
        };
        sendReady();

        window.addEventListener("pageshow", sendReady);
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") sendReady();
        });

        return () => {
            window.removeEventListener("pageshow", sendReady);
        };
    }, []);

    // ===== 상품 목록 조회 (/plan/list) =====
    const fetchPlans = async () => {
        try {
            const res = await axios.get(`${API}/plan/list`);
            setPlanList(res.data || []);
        } catch (err) {
            console.error("이용권 목록 조회 실패", err);
        }
    };

    // ===== 결제 내역 조회 (/ticket/list) =====
    const fetchPaymentList = async () => {
        try {
            const user_id = localStorage.getItem("user_id");
            if (!user_id) return;

            const res = await axios.get(`${API}/ticket/list`, {
                params: { user_id },
            });

            const payload = res.data ?? [];
            const all = Array.isArray(payload)
                ? payload
                : (Array.isArray(payload.all) ? payload.all : []);

            setPaymentList(all);
        } catch (err) {
            console.error("결제 내역 조회 실패", err);
            setPaymentList([]);
        }
    };

    useEffect(() => {
        fetchPlans();
        fetchPaymentList();
    }, []);

    // ===== 토큰(단건) 전용 플랜만 추리기 =====
    const tokenPlans = useMemo(
        () =>
            (Array.isArray(planList) ? planList : []).filter((p) => {
                const cycle = Number(p.BILLING_CYCLE);
                const type = String(p.TICKET_TYPE || "").toLowerCase();
                // BILLING_CYCLE = 0 이고, 테스트/컨시어지 등은 제외
                if (cycle !== 0) return false;
                if (["test", "start", "concierge"].includes(type)) return false;
                return true;
            }),
        [planList]
    );

    // 현재 선택된 플랜(단건 1개)
    const selectedPlan = useMemo(
        () => tokenPlans.find((p) => p.TICKET_ID === selectedTicketId) || null,
        [tokenPlans, selectedTicketId]
    );

    // 앱 쪽에 IAP 정보 요청
    async function requestIapInfoSimple(timeoutMs = 8000) {
        sendToApp("GET_IAPINFO");
        const msg = await waitAppMessage(
            (m) => m?.type === "IAPINFO",
            timeoutMs
        );
        return msg.payload ?? msg;
    }

    // 상품 → 인앱 productId 매핑 (필요하면 여기만 수정)
    function mapPlanToProductId(plan) {
        const t = String(plan.planType || "").toLowerCase();
        const c = plan.ticket_id;

        const table = {
            basic: { 18: "wm_basic_n", 19: "wm_standard_n", 20: "wm_premium_n" },
        };

        const productId = table[t]?.[c];
        if (!productId) throw new Error(`매핑 누락: type=${t}, cycle=${c}`);
        return productId;
    }

    // ===== 앱에서 결제 결과 받기 =====
    useEffect(() => {
        const off = addAppMessageListener(async (msg) => {
            console.log("[APP_MSG]", msg);
            setAppMsg(msg);

            if (
                msg?.type !== "PURCHASE_RESULT" &&
                msg?.type !== "SUBSCRIPTION_RESULT"
            ) {
                return;
            }

            const p = msg.payload ?? msg;

            if (!p.success) {
                alert("결제가 실패했습니다.");
                setIsPurchasing(false);
                lastPurchasePayloadRef.current = null;
                return;
            }

            const base = lastPurchasePayloadRef.current;
            if (!base) {
                console.error("구매 컨텍스트가 없습니다.");
                alert("결제 정보 매핑에 실패했습니다. 다시 시도해주세요.");
                setIsPurchasing(false);
                return;
            }

            const body = {
                ...base,
                platform: p.platform || "android",
                product_id: p.product_id || base.product_id,
                purchase_token: p.purchase_token,
                transaction_id: p.transaction_id || null,
            };

            try {
                const res = await axios.post(`${API}/token/purchase`, body, {
                    headers: { "Content-Type": "application/json" },
                });

                if (res.data?.success) {
                    alert("토큰 지급 완료!");
                    await fetchPaymentList();
                } else {
                    alert(
                        "서버 검증 실패: " +
                        (res.data?.message || "알 수 없는 오류입니다.")
                    );
                }
            } catch (err) {
                console.error("결제 서버 오류:", err);
                alert("서버 오류로 인해 결제가 완료되지 않았습니다.");
            } finally {
                setIsPurchasing(false);
                lastPurchasePayloadRef.current = null;
            }
        });

        return () => off?.();
    }, []);

    // ===== 결제 버튼 클릭 =====
    const onPurchase = async () => {
        if (!selectedPlan) {
            alert("구매할 토큰 상품을 선택해주세요.");
            return;
        }

        const user_id = localStorage.getItem("user_id");
        if (!user_id) {
            alert("로그인 후 이용해주세요.");
            return;
        }

        const now = new Date();

        const planType = String(selectedPlan.TICKET_TYPE || "").toLowerCase();
        const ticket_id = selectedPlan.TICKET_ID;

        let productId;
        try {
            productId = mapPlanToProductId({ planType, ticket_id });
        } catch (e) {
            console.error(e);
            alert("인앱 상품 ID 매핑에 실패했습니다. (관리자에게 문의)");
            return;
        }

        // 서버에 보낼 원본 payload 저장
        lastPurchasePayloadRef.current = {
            user_id,
            ticket_id,
            payment_method: "app",
            payment_date: now.toISOString(),
            qty: 1,
            type: "one_time",
            billing_cycle: "없음",
            plan_type: planType,
            product_id: productId,
        };

        console.log("[PURCHASE_PAYLOAD]", lastPurchasePayloadRef.current);

        setIsPurchasing(true);

        // 앱 쪽 인앱 결제 시작
        sendToApp("START_ONE_TIME_PURCHASE", { product_id: productId });
        setStateMsg({
            type: "START_ONE_TIME_PURCHASE",
            payload: { product_id: productId },
        });

        try {
            const info = await requestIapInfoSimple(10000);
            console.log("[IAPINFO]", info);
        } catch (e) {
            console.warn("IAPINFO timeout/error:", e);
        }
    };

    const navMyPage = () => {
        navigate("/ads/main", { state: { tab: "mypage" } });
    };

    const onClickBuyToken = () => {
        navigate("/myticket", { state: { tab: "token" } });
    };

    return (
        <div className="mx-auto h-dvh flex-col bg-white">
            <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
                <HeaderIconL
                    className=""
                    title="토큰 구매"
                    icon={home}
                    onIconClick={navMyPage}
                />

                <div className="flex border-b border-border-subtle bg-surface-light-white">
                    <button
                        type="button"
                        onClick={() => setActiveTab("token")}
                        className={`
                            relative flex-1 pb-[10px] text-t4 text-center
                        ${activeTab === "token"
                                ? "text-text-primary"
                                : "text-text-subtle"
                            }
                        `}
                    >
                        토큰 구매
                        {activeTab === "token" && (
                            <span className="absolute bottom-0 left-0 w-full border-[1px] border-border-primary" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("history")}
                        className={`
                            relative flex-1 pb-[10px] text-t4 text-center
                        ${activeTab === "history"
                                ? "text-text-primary"
                                : "text-text-subtle"
                            }
                        `}
                    >
                        결제 내역
                        {activeTab === "history" && (
                            <span className="absolute bottom-0 left-0 w-full border-[1px] border-border-primary" />
                        )}
                    </button>
                </div>
            </div>

            {/* ✅ 헤더+탭 높이만큼 내려온 실제 컨텐츠 영역 */}
            <div
                className="flex-1 flex flex-col"
                style={{ paddingTop: headerSpace }}
            >
                {activeTab === "token" && (
                    <>
                        <main
                            className="flex-1 overflow-y-auto"
                        >
                            {/* 상단 카피 + 기능 리스트 */}
                            <section>
                                <p className="text-t2 text-text-default pt-[16px] pl-[16px]">
                                    토큰을 구매하고
                                    <br />더 많은 마케팅을 시작해보세요
                                </p>

                                <ul className="pt-[40px] text-b1 text-text-default px-[8px]">
                                    <li className="flex items-start gap-[4px] p-[8px]">
                                        <img src={check} alt="" />
                                        <span>가게 분석 AI Report 제공</span>
                                    </li>
                                    <li className="flex items-start gap-[4px] p-[8px]">
                                        <img src={check} alt="" />
                                        <span>50여 종의 디자인 스타일</span>
                                    </li>
                                    <li className="flex items-start gap-[4px] p-[8px]">
                                        <img src={check} alt="" />
                                        <span>20여 종의 디자인 템플릿</span>
                                    </li>
                                    <li className="flex items-start gap-[4px] p-[8px]">
                                        <img src={check} alt="" />
                                        <span>SNS 마케팅 효과</span>
                                    </li>
                                </ul>
                            </section>

                            {/* 토큰 상품 리스트 */}
                            <section className="pt-[24px]">
                                {tokenPlans.map((plan) => {
                                    const selected = plan.TICKET_ID === selectedTicketId;
                                    return (
                                        <div key={plan.TICKET_ID} className="w-full px-[16px] pb-[16px]">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedTicketId(
                                                        plan.TICKET_ID
                                                    )
                                                }
                                                // onClick={() => {
                                                //     const planType = String(plan.TICKET_TYPE || "").toLowerCase();
                                                //     console.log("[MyTicket] 선택한 요금제:", plan);
                                                //     console.log("[MyTicket] planType =", planType);
                                                //     setSelectedTicketId(plan.TICKET_ID);
                                                // }}
                                                className={`flex w-full justify-between p-[16px] border rounded-[16px]  ${selected ? "border-border-primary" : "border-border-subtle"}`}
                                            >
                                                <div className="flex items-center gap-[8px]">
                                                    <span className="flex items-center justify-center">
                                                        <img
                                                            src={selected ? radioOn : radioOff}
                                                            alt={selected ? "선택됨" : "미선택"}
                                                        />
                                                    </span>

                                                    <span className="pl-[16px] text-b1 text-text-subtle whitespace-nowrap">
                                                        토큰 {plan.TOKEN_AMOUNT}개
                                                    </span>
                                                </div>
                                                <span className="text-t4 text-text-subtle text-right">
                                                    {fmt(plan.TICKET_PRICE)}원
                                                </span>
                                            </button>
                                        </div>
                                    );
                                })}

                                {tokenPlans.length === 0 && (
                                    <p className="py-6 text-center text-xs text-[#8C96A8]">
                                        구매 가능한 토큰 상품이 없습니다.
                                    </p>
                                )}
                            </section>

                            <div className="mx-[16px] border-[1px] border-border-subtle"></div>

                            {/* 사업자 정보 토글 (하단) */}
                            {/* <section className="mt-8 text-[11px] text-[#626F86]">
                                <button
                                    className="flex w-full items-center justify-between font-semibold text-black"
                                    type="button"
                                    onClick={() => setShowBizInfo((v) => !v)}
                                >
                                    제이에스(주) 사업자 정보 보기{" "}
                                    {showBizInfo ? (
                                        <img src={chevronUp} alt="접기" />
                                    ) : (
                                        <chevronDown />
                                    )}
                                </button>

                                {showBizInfo && (
                                    <div className="mt-2 space-y-0.5">
                                        <p>
                                            {appMsg
                                                ? JSON.stringify(
                                                    appMsg,
                                                    null,
                                                    2
                                                )
                                                : "appMsg 없음"}
                                        </p>
                                        {stateMsg && (
                                            <p>
                                                {JSON.stringify(
                                                    stateMsg,
                                                    null,
                                                    2
                                                )}
                                            </p>
                                        )}
                                        <p>
                                            · 대표이사 : 정용관 | 사업자등록번호
                                            : 113-86-30615
                                        </p>
                                        <p>
                                            · 주소 : 서울시 영등포구 영등포동8가
                                            92 knk 디지털타워 606호
                                        </p>
                                        <p>
                                            · 상호명 : 제이에스 주식회사 |
                                            법인번호 : 110111-4121143
                                        </p>
                                        <p>
                                            · 문의전화 : 010-5756-9604 (평일 :
                                            10:00 ~ 17:00)
                                        </p>
                                    </div>
                                )}
                            </section> */}

                            <div>
                                <TokenBizInfoPage />
                            </div>

                            <div className="mt-6">
                                <AuthDebugPanelInline
                                    session={session}
                                    isAuthed={isAuthed}
                                    loading={loading}
                                    error={error}
                                />
                            </div>
                        </main>

                        {/* 하단 고정 버튼 */}
                        <div className="sticky bottom-0 left-0 right-0 border-t border-[#E5E8F0] bg-white px-4 pb-4 pt-2">
                            <button
                                onClick={onPurchase}
                                disabled={isPurchasing || !selectedPlan}
                                className={`h-12 w-full rounded-xl text-sm font-semibold text-white
                            ${isPurchasing || !selectedPlan
                                        ? "bg-[#CED3E0] opacity-70"
                                        : "bg-[#5950FF]"
                                    }`}
                            >
                                {isPurchasing
                                    ? "처리 중..."
                                    : selectedPlan
                                        ? "구매하기"
                                        : "상품을 선택해주세요"}
                            </button>
                        </div>
                    </>
                )}

                {activeTab === "history" && (
                    <PaymentHistory
                        payments={sortedPayments}
                        sortOrder={sortOrder}
                        toggleSortOrder={toggleSortOrder}
                        onClickBuyToken={() => setActiveTab("token")}
                    />
                )}
            </div>
        </div>
    );
};

export default MyTicket;
