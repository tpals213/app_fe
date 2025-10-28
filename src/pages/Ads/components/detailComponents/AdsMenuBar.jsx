import React from "react";
import Home from "../../../../assets/icons/TabBar/home_disabled.svg";
import HomeActive from "../../../../assets/icons/TabBar/home_active.svg";
import Reserve from "../../../../assets/icons/TabBar/reserve_disabled.svg";
import ReserveActive from "../../../../assets/icons/TabBar/reserve_active.svg";
import Report from "../../../../assets/icons/TabBar/report_disabled.svg";
import ReportActive from "../../../../assets/icons/TabBar/report_active.svg";
import Mypage from "../../../../assets/icons/TabBar/mypage_disabled.svg";
import MypageActive from "../../../../assets/icons/TabBar/mypage_active.svg";

const menuList = [
    { key: "home", label: "홈", icon: Home, activeIcon: HomeActive },
    { key: "reserve", label: "업로드예약", icon: Reserve, activeIcon: ReserveActive },
    { key: "report", label: "리포트", icon: Report, activeIcon: ReportActive },
    { key: "mypage", label: "마이페이지", icon: Mypage, activeIcon: MypageActive },
];

const AdsMenuBar = ({ tab, setTab }) => {
    return (
        <div
            className="
        ui-textlock         /* ← 이 영역만 글자 자동확대 차단 */
        bg-white
        w-full
        px-4 py-[8px]       /* px 고정 */
        flex items-center justify-between
        select-none
      "
        >
            {menuList.map((item) => {
                const isActive = item.key === tab;
                return (
                    <button
                        key={item.key}
                        onClick={() => setTab(item.key)}
                        className="
              flex flex-col items-center justify-center
              flex-1 min-w-0
              cursor-pointer
              gap-[2px]               /* px 고정 */
              leading-[14px]          /* 라인 고정 */
            "
                        type="button"
                    >
                        <img
                            src={isActive && item.activeIcon ? item.activeIcon : item.icon}
                            alt={`${item.label} 아이콘`}
                            className="
                w-[24px] h-[24px]     /* 아이콘 절대 크기 */
                shrink-0
                object-contain
                pointer-events-none
              "
                            draggable={false}
                        />
                        <span
                            className={`
                pt-[4px]              /* 간격 px 고정 */
                text-[11px]           /* 폰트 px 고정 */
                font-medium
                ${isActive ? "text-[#7864F9]" : "text-[#475569]"}
                truncate              /* 혹시 모를 긴 문자열 대비 */
              `}
                            style={{ letterSpacing: 0 }} /* 일부 단말 문자폭 보정 */
                        >
                            {item.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};

export default AdsMenuBar;
