import React from "react";
import AIReport from "../sideBar/my_store_ai_report.png"
import Analize from "../sideBar/image_analize.png"
import ShortForm from "../sideBar/short_form.png"
import Smart from "../sideBar/smart.png"
import ColorRing from "../sideBar/color_ring.png"
import Security from "../sideBar/security_number.png"
import Customer from "../sideBar/customer_center.png"


const AdsSideBar = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed top-0 left-0 w-[75%] h-full bg-white shadow-md z-50 flex flex-col p-8">
      <div className="flex justify-between items-center pb-12">
        <h2 className="text-xl font-bold">메뉴</h2>
        <button onClick={onClose}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      <div className="pb-8">
        <p>마이 페이지</p>
      </div>
      <div className="border-y-2 py-8">
        <ul className="space-y-12">
          <li>자동 마케팅</li>
          <li>수동 마케팅</li>
          <li>이벤트 생성</li>
          <li>광고배너 만들기</li>
          <li>1:1 마케팅</li>
          <li>감사인사</li>
          <li>내 마케팅 기록</li>
        </ul>
      </div>
      <div className="py-8">
        <ul className="space-y-12">
          <div className="flex flex-row items-center">
            <img
              src={AIReport}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>내 가게 AI 리포트 보기</li>
          </div>
          <div className="flex flex-row items-center">
            <img
              src={Analize}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>이미지 분석기</li>
          </div>
          <div className="flex flex-row items-center">
            <img
              src={ShortForm}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>숏폼 콘텐츠 제작 JCLIP STUDIO</li>
          </div>
          <div className="flex flex-row items-center">
            <img
              src={Smart}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>스마트 무선 콜백 똑똑비 사용하기</li>
          </div>
          <div className="flex flex-row items-center">
            <img
              src={ColorRing}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>통화연결음 링고비즈</li>
          </div>
          <div className="flex flex-row items-center">
            <img
              src={Security}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>안심 번호 서비스</li>
          </div>
          <div className="flex flex-row items-center">
            <img
              src={Customer}
              alt="AI 아이콘"
              className="pr-4"
            />
            <li>고객센터</li>
          </div>
        </ul>
      </div>
    </div>
  );
};

export default AdsSideBar;
