import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Home from "../../../../assets/menu/home.png";
import HomeActive from "../../../../assets/menu/homeActive.png"
import Reserve from "../../../../assets/menu/reserve.png";
import ReserveActive from "../../../../assets/menu/reserveActive.png"
import Report from "../../../../assets/menu/report.png";
import Mypage from "../../../../assets/menu/mypage.png";

const menuList = [
    { key: "home", label: "홈", icon: Home, activeIcon: HomeActive, path: "/ads/main" },
    { key: "reserve", label: "광고예약", icon: Reserve, activeIcon: ReserveActive, path: "/ads/reserve" },
    { key: "report", label: "리포트", icon: Report, activeIcon: null, path: "/ads/report" },
    { key: "mypage", label: "마이페이지", icon: Mypage, activeIcon: null, path: "/mypage" },
];

const AdsMenuBar = ({ fixedKey, data }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const getActiveKey = () => {
        if (fixedKey) return fixedKey;  // ✅ 외부에서 고정
        const path = location.pathname;
        if (path.includes("/ads/main")) return "home";
        if (path.includes("/ads/reserve")) return "reserve";
        if (path.includes("/ads/report")) return "report";
        if (path.includes("/mypage")) return "mypage";
        return "";
    };


    const activeKey = getActiveKey();

    return (
        <div className=" bg-white rounded-xl shadow-lg py-2 px-4 flex justify-between items-center">
            {menuList.map((item) => {
                const isActive = item.key === activeKey;
                return (
                    <div
                        key={item.key}
                        onClick={() => {
                            if (item.key === "mypage") {
                                navigate(item.path, { state: data });
                            } else if (item.key === "reserve") {
                                navigate("/auto/marketing", { state: data });
                            } else {
                                navigate(item.path);
                            }
                        }}
                        className="flex flex-col items-center flex-1 cursor-pointer"
                    >
                        <img
                            src={isActive && item.activeIcon ? item.activeIcon : item.icon}
                            alt={`${item.label} 아이콘`}
                            className="pb-1"
                        />
                        <span
                            className={`text-xs font-medium pt-2 ${isActive ? "text-[#7864F9]" : "text-gray-600"
                                }`}
                        >
                            {item.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

export default AdsMenuBar;
