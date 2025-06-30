import React, { } from "react";
import { useNavigate, useLocation } from "react-router-dom";  // 페이지 이동을 위해 useNavigate 사용


const Admin = () => {

    const navigate = useNavigate(); // useNavigate 훅 사용
    const location = useLocation();
    const { type } = location.state || {};  // 없을 수도 있으니 fallback 필요

    const redirectNotice = () => {
        navigate("/ads/notice", { state: { type: type } });
    };

    const redirectCms = () => {
        navigate('/ads/cms'); // '/ads/notice/create' 경로로 이동
    };

    return (
        <div className="mx-auto p-6">
            <h2 className="text-2xl font-bold pb-10">관리자 페이지 입니다.</h2>
            <div className="flex flex-row justify-between items-center gap-4">
                <div className="flex-1">
                    <button className="w-full border px-4 py-4" onClick={redirectCms}>CMS 썸네일 등록</button>
                </div>
                <div className="flex-1">
                    <button className="w-full border px-4 py-4" onClick={redirectNotice}>공지사항</button>
                </div>
            </div>

        </div>
    );
};

export default Admin;