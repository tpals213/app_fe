import { useState } from "react";
import axios from "axios";

const useTokenInfo = () => {
    const [tokenInfo, setTokenInfo] = useState({
        onetime: 0,
        subscription: 0,
        total: 0,
    });
    const [initialTokenTotal, setInitialTokenTotal] = useState(null);
    const [isTokenDeducted, setIsTokenDeducted] = useState(false);

    const updateTokenInfo = (onetimeRaw, subscriptionRaw) => {
        const onetime = Number.isFinite(onetimeRaw) ? onetimeRaw : 0;
        const subscription = Number.isFinite(subscriptionRaw) ? subscriptionRaw : 0;

        setTokenInfo({
            onetime,
            subscription,
            total: onetime + subscription,
        });
    };

    const fetchTokenInfo = async () => {
        try {
            const user_id = parseInt(localStorage.getItem("user_id"));
            const res = await axios.get(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/token`,
                { params: { user_id } }
            );
            updateTokenInfo(res.data.onetime, res.data.subscription);
            setInitialTokenTotal(
                (Number(res.data.onetime) || 0) + (Number(res.data.subscription) || 0)
            );
            const total =
                (Number(res.data.onetime) || 0) + (Number(res.data.subscription) || 0);

            return total;
        } catch (err) {
            console.error("토큰 정보 조회 실패", err);
        }
    };

    const deductToken = async (total) => {
        if (total <= 0) {
            throw new Error("잔여 토큰 없음");
        }

        try {
            const user_id = parseInt(localStorage.getItem("user_id"));
            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/token/deduct`,
                { user_id },
                { headers: { "Content-Type": "application/json" } }
            );
            const { used_type, remaining_tokens } = res.data;

            if (used_type === "onetime") updateTokenInfo(remaining_tokens, 0);
            else if (used_type === "subscription") updateTokenInfo(0, remaining_tokens);
            else console.warn("❓ 알 수 없는 차감 타입:", used_type);

            setIsTokenDeducted(true);
        } catch (err) {
            console.error("토큰 차감 실패", err);
            alert("토큰 차감에 실패했습니다.");
        }
    };


    return {
        tokenInfo,
        initialTokenTotal,
        isTokenDeducted,
        fetchTokenInfo,
        deductToken,
    };
};

export default useTokenInfo;
