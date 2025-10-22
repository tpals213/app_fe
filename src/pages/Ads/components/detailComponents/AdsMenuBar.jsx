import React from "react";
import Home from "../../../../assets/icons/TabBar/home_disabled.svg";
import HomeActive from "../../../../assets/icons/TabBar/home_active.svg";
import Reserve from "../../../../assets/icons/TabBar/reserve_disabled.svg";
import ReserveActive from "../../../../assets/icons/TabBar/reserve_active.svg";
import Report from "../../../../assets/icons/TabBar/report_disabled.svg";
import ReportActive from "../../../../assets/icons/TabBar/report_active.svg"
import Mypage from "../../../../assets/icons/TabBar/mypage_disabled.svg";
import MypageActive from "../../../../assets/icons/TabBar/mypage_active.svg"

const menuList = [
    { key: "home", label: "홈", icon: Home, activeIcon: HomeActive },
    { key: "reserve", label: "업로드예약", icon: Reserve, activeIcon: ReserveActive },
    { key: "report", label: "리포트", icon: Report, activeIcon: ReportActive },
    { key: "mypage", label: "마이페이지", icon: Mypage, activeIcon: MypageActive },
];

const AdsMenuBar = ({ tab, setTab }) => {
    return (
        <div className="bg-white py-2 px-4 flex justify-between items-center w-full">
            {menuList.map((item) => {
                const isActive = item.key === tab;

                return (
                    <div
                        key={item.key}
                        onClick={() => setTab(item.key)}
                        className="flex flex-col items-center flex-1 cursor-pointer"
                    >
                        <img
                            src={isActive && item.activeIcon ? item.activeIcon : item.icon}
                            alt={`${item.label} 아이콘`}
                            className="pb-1"
                        />
                        <span className={`text-xs font-medium pt-2 ${isActive ? "text-[#7864F9]" : "text-gray-600"}`}>
                            {item.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

export default AdsMenuBar;
