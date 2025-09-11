import React from "react";
import { useNavigate, useLocation } from "react-router-dom";  // 페이지 이동을 위해 useNavigate 사용
import { FiArrowLeft } from 'react-icons/fi';
import TermsPolicyFull from "../AdsLogin/components/detailComponents/TermsofServiceFull";
import PrivacyPolicyFull from "../AdsLogin/components/detailComponents/PrivacyPolicyFull";


const AdsPolicy = () => {
    const navigate = useNavigate(); // useNavigate 훅 사용

    const location = useLocation();
    const type = location.state || {};  // 없을 수도 있으니 fallback 필요


    // 🔄 뒤로 가기(홈)
    const handleHome = () => {
        navigate("/ads/main", { state: { tab: "mypage" } });
    }




    return (
        <div className="mx-auto p-6">
            <div className="flex text-2xl">
                {/* 뒤로 가기 아이콘 버튼 */}

                <button
                    onClick={handleHome}
                    className="flex items-center text-gray-600 hover:text-black mb-4 h-7"
                >
                    {/* ✕ */}
                    <FiArrowLeft />
                </button>

                <h2 className="text-xl font-bold pl-2 pb-6">{type === "terms" ? ("서비스 이용약관") : ("개인정보처리방침")}</h2>
            </div>

            <div className="border border-grey-400 p-3">
                {type === "terms" ? (<TermsPolicyFull />) : (<PrivacyPolicyFull />)}
            </div>
        </div>
    );
};

export default AdsPolicy;