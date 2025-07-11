import React, { useState, useEffect } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PaymentHistory from "./MyPaymentHistory";
import MyTokenHistory from "./MyTokenHistory";

const MyUsage = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState("ticket");

    const [sortOrder, setSortOrder] = useState("desc");
    const [paymentList, setPaymentList] = useState([])

    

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
        fetchPaymentList();
    }, []);

    

    

    // 결제 내역 정렬
    const toggleSortOrder = () => {
        setSortOrder(prev => (prev === "desc" ? "asc" : "desc"));
    };

    const sortedPayments = [...paymentList].sort((a, b) => {
        const aDate = new Date(a[2]); // 결제일
        const bDate = new Date(b[2]);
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
                <h1 className="text-xl font-bold">사용 기록</h1>
            </div>

            <div className="flex">
                <button
                    onClick={() => {
                        setTab("token");
                    }}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "token" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >토큰 사용 기록</button>
                <button
                    onClick={() => setTab("history")}
                    className={`flex-1 pb-2 text-center font-semibold ${tab === "history" ? "border-b-4 border-[#0095FE] text-black" : "text-gray-400"}`}
                >결제 내역</button>
            </div>

            {tab === "token" && (
                <MyTokenHistory
                    payments={sortedPayments}
                    sortOrder={sortOrder}
                    toggleSortOrder={toggleSortOrder}
                />
            )}
            


            {tab === "history" && (
                <PaymentHistory
                    payments={sortedPayments}
                    sortOrder={sortOrder}
                    toggleSortOrder={toggleSortOrder}
                />
            )}
        </div>
    );
};

export default MyUsage;