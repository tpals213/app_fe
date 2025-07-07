import React, { useState } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import Ticket from "../../../assets/mypage/ticket.png";
import TicketChoice from "../../../assets/mypage/ticket_choice.png";
import AdsScroll from "../../../assets/components/AdsScroll";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";


const MyTicket = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState("ticket");
    const [tab2, setTab2] = useState("ticket_m_y");
    const [selectedIndexT, setSelectedIndexT] = useState(new Set());
    const [selectedIndexM, setSelectedIndexM] = useState(new Set());
    const [selectedIndex, setSelectedIndex] = useState(new Set());
    const [showBizInfo, setShowBizInfo] = useState(false);
    const [sortOrder, setSortOrder] = useState("desc");

    const tokens = [
        {
            name: "베이직 단품 이용권",
            price: "8,800원",
            info: "AI토큰 15개"
        },
    ];

    const tickets_m= [
        {
            name: "스탠다드 월 구독 이용권",
            price: "16,500원",
            info: "AI토큰 월 40개"
        },
        {
            name: "프리미엄 월 구독 이용권",
            price: "26,400원",
            info: "AI토큰 월 80개"
        },
    ]

    const tickets_y = [
        {
            name: "스탠다드 12개월 이용권",
            priceBefore: "198,000원",
            priceAfter: "158,400원",
            info: "AI토큰 월 40개"
        },
        {
            name: "프리미엄 12개월 이용권",
            priceBefore: "316,800원",
            priceAfter: "253,440원",
            info: "AI토큰 월 80개"
        },
    ];

    const rawPayments = [
        {
            name: "12개월 이용권",
            price: "88,000원",
            date: "2022.01.01",
            end: "2022.12.31"
        },
        {
            name: "12개월 이용권",
            price: "88,000원",
            date: "2023.01.01",
            end: "2023.12.31"
        },
        {
            name: "24개월 이용권",
            price: "165,000원",
            date: "2024.01.01",
            end: "2025.12.31"
        },
    ];

    useEffect(() => {
        setTab2("ticket_m");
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

    const parsePrice = (str) => parseInt(str.replace(/,/g, '').replace("원", '')) || 0;

    const totalSelectedPrice =
        Array.from(selectedIndexT).reduce((sum, idx) => sum + parsePrice(tokens[idx].price), 0) +
        Array.from(selectedIndexM).reduce((sum, idx) => sum + parsePrice(tickets_m[idx].price), 0) +
        Array.from(selectedIndex).reduce((sum, idx) => sum + parsePrice(tickets_y[idx].priceAfter), 0);

    const selectedTokenNames = Array.from(selectedIndexT).map(idx => tokens[idx].name);
    const selectedMonthlyNames = Array.from(selectedIndexM).map(idx => tickets_m[idx].name);
    const selectedYearlyNames = Array.from(selectedIndex).map(idx => tickets_y[idx].name);

    const allSelectedNames = [...selectedTokenNames, ...selectedMonthlyNames, ...selectedYearlyNames];

    const toggleSortOrder = () => {
        setSortOrder(prev => (prev === "desc" ? "asc" : "desc"));
    };

    const sortedPayments = rawPayments
        .slice()
        .sort((a, b) => {
            const aDate = new Date(a.date.replace(/\./g, "/"));
            const bDate = new Date(b.date.replace(/\./g, "/"));
            return sortOrder === "desc" ? bDate - aDate : aDate - bDate;
        });


    return (
        <div className="bg-white min-h-screen px-3 pt-6">
            <div className="flex items-center justify-start pb-6">
                <div className="pr-4">
                    <button onClick={() => navigate(-1)}>
                        <FiArrowLeft className="text-xl text-black" />
                    </button>
                </div>
                <h1 className="text-xl font-bold">이용권 관리</h1>
            </div>

            <div className="flex border-b">
                <button
                    onClick={() => {
                        setTab("ticket");
                        setTab2("ticket_m");
                    }}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "ticket" ? "border-b-2 border-[#0095FE] text-black" : "text-gray-400"}`}
                >
                    이용권
                </button>
                <button
                    onClick={() => setTab("history")}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "history" ? "border-b-2 border-[#0095FE] text-black" : "text-gray-400"}`}
                >
                    결제 내역
                </button>
            </div>

            {tab === "ticket" && (
                <div className="pt-4">
                    <p className="text-lg text-black font-semibold pb-2">wizAD 토큰</p>
                    <p className="text-sm text-gray-500 pb-2">
                        * 단일 토큰만 따로 구매 가능합니다.<br />
                        * 단일 토큰의 유효기간은 무제한입니다.<br />
                    </p>

                    <AdsScroll>
                        {tokens.map((token, idx) => (
                            <div
                                key={idx}
                                className="relative h-32 flex-shrink-0 cursor-pointer"
                                onClick={() => toggleSelect(setSelectedIndexT, selectedIndexT, idx)}
                            >
                                <img
                                    src={selectedIndexT.has(idx) ? TicketChoice : Ticket}
                                    className="w-full h-full object-cover"
                                    alt="토큰"
                                />
                                <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                    <div className="flex justify-between items-center">
                                        <div className="text-lg font-semibold">{token.name}</div>
                                        {selectedIndexT.has(idx) && <div className="text-[#0095FE] font-bold">✓</div>}
                                    </div>
                                    <div className="text-sm text-black pb-3">{token.info}</div>
                                    <div className="text-lg text-[#0095FE] font-bold pt-4">{token.price}
                                        <span className="text-xs">(VAT 포함)</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </AdsScroll>

                    <p className="pt-6"></p>                    
                    <p className="text-lg text-black font-semibold pb-2">wizAD 정기 이용권</p>
                    <p className="text-sm text-gray-500 pb-3">
                        * 정기결제일 기준, 이용기간은 30일 기준으로 자동으로 결제됩니다.<br />
                        * 단축 방식 경우 행사와 작전에 따라 별도 과금될 수 있습니다.<br />
                        * 본 서비스는 세금 혜택 받은 금액 환불 시 차감 후 환불 처리됩니다.
                    </p>

                    <div className="flex border-b">
                        <button
                            onClick={() => setTab2("ticket_m")}
                            className={`flex-1 pb-1 text-center font-semibold ${tab2 === "ticket_m" ? "border-b-2 border-[#0095FE] text-black" : "text-gray-400"}`}
                        > 월
                        </button>
                        <button
                            onClick={() => setTab2("ticket_y")}
                            className={`flex-1 pb-1 text-center font-semibold ${tab2 === "ticket_y" ? "border-b-2 border-[#0095FE] text-black" : "text-gray-400"}`}
                        > 년
                        </button>
                    </div>

                    {tab2 === "ticket_m" && (
                        <AdsScroll>
                            {tickets_m.map((ticket, idx) => (
                                <div
                                    key={idx}
                                    className="relative h-32 flex-shrink-0 cursor-pointer"
                                    onClick={() => toggleSelect(setSelectedIndexM, selectedIndexM, idx)}
                                >
                                    <img
                                        src={selectedIndexM.has(idx) ? TicketChoice : Ticket}
                                        className="w-full h-full object-cover"
                                        alt="티켓"
                                    />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{ticket.name}</div>
                                            {selectedIndexM.has(idx) && <div className="text-[#0095FE] font-bold">✓</div>}
                                        </div>
                                        <div className="text-sm text-black pb-7">{ticket.info}</div>
                                        <div className="text-lg text-[#0095FE] font-bold">
                                            {ticket.price} <span className="text-xs">(VAT 포함)</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </AdsScroll>
                    )}

                    {tab2 === "ticket_y" && (
                        <AdsScroll>
                            {tickets_y.map((ticket_y, idx) => (
                                <div
                                    key={idx}
                                    className="relative h-32 flex-shrink-0 cursor-pointer"
                                    onClick={() => toggleSelect(setSelectedIndex, selectedIndex, idx)}
                                >
                                    <img
                                        src={selectedIndex.has(idx) ? TicketChoice : Ticket}
                                        className="w-full h-full object-cover"
                                        alt="티켓"
                                    />
                                    <div className="absolute -top-4 left-0 w-full h-full p-4 flex flex-col justify-start text-black">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold">{ticket_y.name}</div>
                                            {selectedIndex.has(idx) && <div className="text-[#0095FE] font-bold">✓</div>}
                                        </div>
                                        <div className="text-sm text-black pb-6">{ticket_y.info}</div>
                                        <div className="text-sm text-gray-500 line-through">{ticket_y.priceBefore}</div>
                                        <div className="text-lg text-[#0095FE] font-bold">
                                            {ticket_y.priceAfter} <span className="text-xs">(VAT 포함)</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </AdsScroll>
                    )}

                    <div className="pt-6 text-xs text-gray-600 border-t pb-4">
                        <button
                            className="w-full flex justify-between items-center font-semibold text-black"
                            onClick={() => setShowBizInfo(!showBizInfo)}
                        >
                            제이에스(주) 사업자 정보 보기
                            {showBizInfo ? <FiChevronUp className="text-sm" /> : <FiChevronDown className="text-sm" />}
                        </button>
                        {showBizInfo && (
                            <div className="pt-2 space-y-0.5 text-sm text-gray-600">
                                <p> · 대표이사 : 정용관 | 사업자등록번호 : 113-86-30615</p>
                                <p> · 주소 : 서울시 영등포구 영등포동8가 92 knk 디지털타워 606호</p>
                                <p> · 상호명 : 제이에스 주식회사 | 법인번호 : 110111-4121143</p>
                                <p> · 문의전화 : 010-5756-9604 (평일 : 10:00 ~ 17:00)</p>
                            </div>
                        )}
                    </div>
                    <div className="pt-6 text-xs text-gray-600 border-t pb-4">
                        <div w-full flex justify-between items-center font-semibold text-black>
                            <p className="font-semibold">선택하신 항목</p>
                            <ul className="list-disc ml-5 mt-2 text-sm text-black space-y-1">
                                {allSelectedNames.map((name, idx) => (
                                <li key={idx}>{name}</li>
                                ))}
                            </ul>
                            <p className="text-sm text-black pt-2 font-semibold">
                                총 결제 금액:{" "}
                                <span className="text-[#0095FE]">
                                    {totalSelectedPrice.toLocaleString()}원
                                </span>
                            </p>
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-white p-4 ">
                        <button className="bg-[#0095FE] text-white w-full py-3 rounded-lg text-center font-bold">
                            구매하기
                        </button>
                    </div>
                </div>
            )}

            {tab === "history" && (
                <div className="pt-6 text-center">
                    <div className="flex justify-end pb-2 items-center text-sm">
                        <div
                            className="flex items-center gap-1 cursor-pointer"
                            onClick={toggleSortOrder}
                        >
                            {sortOrder === "desc" ? "최신순" : "오래된순"} <FiChevronDown />
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-sm font-semibold text-gray-500 py-2 border-b bg-gray-200">
                        <div>상품명</div>
                        <div>결제 금액</div>
                        <div>결제 일시</div>
                        <div>이용 종료일</div>
                    </div>

                    {sortedPayments.map((item, idx) => (
                        <div key={idx} className="grid grid-cols-4 gap-2 text-sm py-3 border-b">
                            <div>{item.name}</div>
                            <div>{item.price}</div>
                            <div>{item.date}</div>
                            <div>{item.end}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTicket;
