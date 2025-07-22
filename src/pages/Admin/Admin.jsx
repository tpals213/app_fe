import React, { } from "react";
import { useNavigate, useLocation } from "react-router-dom";  // 페이지 이동을 위해 useNavigate 사용


const Admin = () => {

    const navigate = useNavigate(); // useNavigate 훅 사용
    const location = useLocation();
    const { type } = location.state || {};  // 없을 수도 있으니 fallback 필요

    const redirectNotice = () => {
        navigate("/ads/notice", { state: { type: type } });
    };

    const redirectFAQ = () => {
        navigate("/ads/faq", { state: { type: type } });
    };

    const redirectFee = () => {
        navigate("/ads/fee", { state: { type: type } });
    };

    return (
        <div className="mx-auto p-6">
            <h2 className="text-2xl font-bold pb-10">관리자 페이지 입니다.</h2>
            <ul className="flex flex-col gap-4">
                <li className="flex-1">
                    <div
                        className="w-full border px-4 py-4 text-center cursor-pointer"
                        onClick={redirectFee}
                    >
                        상품 등록
                    </div>
                </li>
                <li className="flex-1">
                    <div
                        className="w-full border px-4 py-4 text-center cursor-pointer"
                        onClick={redirectNotice}
                    >
                        공지사항
                    </div>
                </li>
                <li className="flex-1">
                    <div
                        className="w-full border px-4 py-4 text-center cursor-pointer"
                        onClick={redirectFAQ}
                    >
                        FAQ
                    </div>
                </li>
            </ul>

        </div>
    );
};

export default Admin;