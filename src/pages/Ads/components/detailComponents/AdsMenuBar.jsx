import React from "react";
import Home from "../../../../assets/image/menu/home.png";
import HomeActive from "../../../../assets/image/menu/homeActive.png";
import Reserve from "../../../../assets/image/menu/reserve.png";
import ReserveActive from "../../../../assets/image/menu/reserveActive.png";
import Report from "../../../../assets/image/menu/report.png";
import ReportActive from "../../../../assets/image/menu/reportActive.png"
import Mypage from "../../../../assets/image/menu/mypage.png";
import MypageActive from "../../../../assets/image/menu/mypageActive.png"

const menuList = [
    { key: "home", label: "홈", icon: Home, activeIcon: HomeActive },
    { key: "reserve", label: "업로드예약", icon: Reserve, activeIcon: ReserveActive },
    { key: "report", label: "리포트", icon: Report, activeIcon: ReportActive },
    { key: "mypage", label: "마이페이지", icon: Mypage, activeIcon: MypageActive },
];

const AdsMenuBar = ({ tab, setTab }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg py-2 px-4 flex justify-between items-center w-full">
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
