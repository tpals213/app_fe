// src/components/AdsHeader.jsx
import React, { useState } from "react";
import AdsAlarm from "./AdsAlarm";
import AdsSideBar from "./AdsSideBar";
import { useNavigate } from "react-router-dom";
import Calender from "../../assets/icons/Header/calendar.svg";

const AdsHeader = ({ data, token, tokenValid, tab }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const titleByTab = {
    home: data?.store_name || "",
    reserve: "광고 예약",
    report: "AI 리포트",
    mypage: "마이페이지",
  };
  const title = titleByTab[tab] ?? "";

  return (
    <div
      className="
        relative w-full
        px-[16px] py-[12px]
        select-none
      "
      // 브라우저/OS 자동 글자확대 방지
      style={{ WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" }}
    >
      <div
        className="
          flex justify-between items-center w-full
          pt-[8px]
          gap-[12px]
          min-h-[56px]
        "
      >
        {/* 왼쪽: (메뉴버튼 자리) + 타이틀 */}
        <div className="flex items-center gap-[12px] min-w-0">
          {/* 메뉴 버튼 필요 시 복구
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="z-10"
            type="button"
          >
            <FiMenu className="w-[24px] h-[24px] text-black" />
          </button>
          */}
          <div className="flex flex-col justify-center min-w-0">
            {/* 제목: px 고정 + 한 줄 고정 + 말줄임 + 자동확대 방지 */}
            <p
              className="
                text-[20px] leading-[24px] font-semibold text-black
                whitespace-nowrap overflow-hidden text-ellipsis
                max-w-[68vw]
              "
              style={{ WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" }}
              title={title}
            >
              {title}
            </p>
            {/* 보조텍스트 필요 시 */}
            {/* <p className="text-[12px] leading-[16px] text-[#94A3B8]">
              {data?.road_name}
            </p> */}
          </div>
        </div>

        {/* 오른쪽: 캘린더 + 알림 아이콘 */}
        <div className="flex items-center gap-[10px] z-10 pr-[4px] shrink-0">
          <button
            className="flex items-center z-10"
            onClick={() => {
              navigate(`/mycalendar`, { state: { data : data, tab: tab } });
            }}
            type="button"
          >
            <img
              src={Calender}
              alt="달력 아이콘"
              className="object-contain shrink-0"
              draggable={false}
            />
          </button>
          <div className="flex items-center z-10 shrink-0">
            <AdsAlarm data={data} currentTab={tab} />
          </div>
        </div>
      </div>

      {/* 토큰 영역(숨김 유지)
      {tab === "home" && (
        <div className="pt-[8px]">
          <p className="text-[13px] leading-[18px]">
            이번달 잔여 토큰 :&nbsp;
            <span className="text-[#634EE8]">{token || 0}개 </span>
            <span className="text-[#634EE8]"> {tokenValid || "기한 없음"} </span>
          </p>
        </div>
      )}
      */}

      {/* 사이드바 & 오버레이 */}
      <AdsSideBar
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        data={data}
      />
      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40"
        />
      )}
    </div>
  );
};

export default AdsHeader;
