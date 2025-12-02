// src/pages/MyPage/MyUsageHistory.jsx

import React, { useState, useEffect, useCallback } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import MyTokenHistory from "./MyTokenHistory";

const MyUsageHistory = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);

    // 결제/사용 기록 불러오기
    const fetchPaymentList = useCallback(async () => {
        try {
            const user_id = Number(localStorage.getItem("user_id"));
            if (!user_id) return;

            const res = await axios.get(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/usage/history`,
                {
                    params: { user_id },
                }
            );

            const payload = res.data ?? [];
            const all = Array.isArray(payload)
                ? payload
                : Array.isArray(payload.all)
                    ? payload.all
                    : [];

            setEvents(all);
        } catch (err) {
            console.error("결제/사용 내역 조회 실패", err);
            setEvents([]);
        }
    }, []);

    useEffect(() => {
        fetchPaymentList();
    }, [fetchPaymentList]);

    const navMyPage = () => {
        navigate("/ads/main", { state: { tab: "mypage" } });
    };

    return (
        <div className="bg-white h-dvh px-3 pt-6">
            {/* 상단 헤더 */}
            <div className="flex items-center justify-start pb-6">
                <div className="px-2">
                    <button onClick={navMyPage}>
                        <FiArrowLeft className="w-6 h-6 justify-center translate-y-1" />
                    </button>
                </div>
                <h1 className="text-xl font-bold">토큰 현황</h1>
            </div>

            {/* 토큰 사용/충전 기록 UI */}
            <MyTokenHistory events={events} />
        </div>
    );
};

export default MyUsageHistory;
