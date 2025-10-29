// src/components/AdsHeader.jsx
import React, { useState, useEffect } from "react";
import AdsAlarm from "./AdsAlarm";
import AdsSideBar from "./AdsSideBar";
import { useNavigate } from "react-router-dom";
import Calender from "../../assets/icons/Header/calendar.svg";
import { sendTextZoom } from "../../utils/textZoomBridge"; // 브릿지 경로에 맞게 조정

const AdsHeader = ({ data, token, tokenValid, tab }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // 이 화면에서는 글자 확대 고정(안드 접근성 폰트크기 영향 차단)
  useEffect(() => {
    sendTextZoom(100, "AdsHeader mount"); // 또는 'fixed'
  }, []);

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
        ui-textlock
        relative w-full
        px-[16px] py-[12px]
        select-none
      "
      // 브라우저 자동 글자확대 방지(요소 단위)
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
          {/* 메뉴 버튼 자리 (필요 시 주석 해제)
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
            {/* 필요 시 보조텍스트
            <p className="text-[12px] leading-[16px] text-[#94A3B8]">
              {data?.road_name}
            </p>
            */}
          </div>
        </div>

        {/* 오른쪽: 캘린더 + 알림 아이콘 */}
        <div className="flex items-center gap-[10px] z-10 pr-[4px] shrink-0">
          <button
            className="flex items-center z-10"
            onClick={() => {
              navigate(`/mycalendar`, { state: data });
            }}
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
            <AdsAlarm data={data} currentTab={tab} />
          </div>
        </div>
      </div>

      {/* 토큰 영역(숨김)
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
