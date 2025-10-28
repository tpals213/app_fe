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
        ui-textlock                            /* 이 영역만 자동확대 차단 */
        relative w-full
        px-[16px] py-[12px]                   /* px 고정 패딩 */
        select-none
      "
    >
      <div
        className="
          flex justify-between items-center w-full
          pt-[8px]                            /* px 고정 여백 */
          gap-[12px]                          /* 좌/우 영역 간격 고정 */
          min-h-[56px]                        /* 헤더 최소 높이 고정 */
        "
      >
        {/* 왼쪽: (메뉴버튼 자리) + 타이틀 */}
        <div className="flex items-center gap-[12px] min-w-0">
          {/* 메뉴 버튼 자리 (주석 유지 가능) */}
          {/* <button
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="z-10"
            >
              <FiMenu className="w-[24px] h-[24px] text-black" />
            </button> */}
          <div className="flex flex-col justify-center min-w-0">
            {/* 제목 px 고정 + 한 줄 고정 + 잘림 처리 */}
            <p
              className="
                text-[20px] leading-[24px] font-semibold text-black
                whitespace-nowrap overflow-hidden text-ellipsis
                max-w-[68vw]                        /* 너무 길면 말줄임 */
              "
              title={title}                          /* 툴팁으로 전체 표시 */
            >
              {title}
            </p>
            {/* 필요 시 보조텍스트도 px 고정으로 */}
            {/* <p className="text-[12px] leading-[16px] text-[#94A3B8]">
              {data?.road_name}
            </p> */}
          </div>
        </div>

        {/* 오른쪽: 캘린더 + 알림 아이콘 (고정 크기) */}
        <div className="flex items-center gap-[10px] z-10 pr-[4px] shrink-0">
          <button
            className="flex items-center z-10"
            onClick={() => { navigate(`/mycalendar`, { state: data }); }}
            type="button"
          >
            <img
              src={Calender}
              alt="달력 아이콘"
              className="w-[24px] h-[24px] object-contain shrink-0"
              draggable={false}
            />
          </button>
          <div className="flex items-center z-10">
            {/* AdsAlarm 내부도 가능하면 px 고정으로 유지 */}
            <AdsAlarm data={data} currentTab={tab} />
          </div>
        </div>
      </div>

      {/* 토큰 영역은 숨김 유지 (필요 시 동일 원칙으로 px 고정) */}
      {/* {tab === "home" && (
        <div className="pt-[8px]">
          <p className="text-[13px] leading-[18px]">
            이번달 잔여 토큰 :&nbsp;
            <span className="text-[#634EE8]">{token || 0}개 </span>
            <span className="text-[#634EE8]"> {tokenValid || "기한 없음"} </span>
          </p>
        </div>
      )} */}

      {/* 사이드바 및 배경 오버레이 */}
      <AdsSideBar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} data={data} />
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
