import React, { useState } from "react";
import AdsAlarm from "./AdsAlarm";
import AdsSideBar from "./AdsSideBar";
import { useNavigate } from "react-router-dom";
import Calender from "../../assets/icons/Header/calendar.svg"
// import axios from "axios";
// import { FiMenu } from "react-icons/fi"; // 상단에 추가
// import calendar from ".././../assets/image/main/calendar.png";


const AdsHeader = ({ data, token, tokenValid, tab }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative w-full p-4">
      <div className="flex justify-between items-center w-full pt-4">
        {/* 왼쪽 영역: 메뉴 버튼 + 가게 정보 */}
        <div className="flex items-center space-x-4">
          {/* <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="z-10"
          >
            <FiMenu className="w-6 h-6 text-black" />
          </button> */}
          {tab === "home" && (
            <div className="flex flex-col justify-center">
              <p className="text-2xl font-semibold text-black">{data.store_name}</p>
              {/* <p className="text-sm text-gray-400">{data.road_name}</p> */}
            </div>
          )}
          {tab === "reserve" && (
            <p className="text-2xl font-semibold text-black">광고 예약</p>
          )}
          {tab === "report" && (
            <p className="text-2xl font-semibold text-black">AI 리포트</p>
          )}
          {tab === "mypage" && (
            <p className="text-2xl font-semibold text-black">마이페이지</p>
          )}
        </div>

        {/* 오른쪽 알림 & 캘린더 */}
        <div className="flex items-center space-x-3 z-10 pr-1">
          <button
            className="flex items-center z-10"
            onClick={() => { navigate(`/mycalendar`, { state: data }) }}
          >
            <img src={Calender} alt="달력 아이콘" className=""/>
            {/* <img src={calendar} alt="달력 아이콘" /> */}
          </button>
          <div className="flex items-center z-10">
            <AdsAlarm data={data} currentTab = {tab} />
          </div>
        </div>

      </div>

      {/* {tab === "home" && (
        <div className="pt-4">
          <p className=''>
            이번달 잔여 토큰 : &nbsp;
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
        ></div>
      )}
    </div>
  );
};

export default AdsHeader;
