import React from "react";
import AIReport from "../sideBar/my_store_ai_report.png"
import Analize from "../sideBar/image_analize.png"
import ShortForm from "../sideBar/short_form.png"
import Smart from "../sideBar/smart.png"
import ColorRing from "../sideBar/color_ring.png"
import Security from "../sideBar/security_number.png"
import Customer from "../sideBar/customer_center.png"


const AdsSideBar = ({ isOpen, onClose }) => {
  return (
    <div
      className={`
        fixed top-0 left-0 h-full w-[75%] bg-white shadow-md z-50 flex flex-col p-8
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="flex justify-between items-center pb-6">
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

      {/* 아래부터 그대로 유지 */}
      <div className="pb-4">
        <p>마이 페이지</p>
      </div>
      <div className="border-y-2 py-4">
        <ul className="space-y-8">
          <li>자동 마케팅</li>
          <li>수동 마케팅</li>
          <li>이벤트 생성</li>
          <li>광고배너 만들기</li>
          <li>1:1 마케팅</li>
          <li>감사인사</li>
          <li>내 마케팅 기록</li>
        </ul>
      </div>
      <div className="py-6">
        <ul className="space-y-8">
          {[
            { src: AIReport, label: "내 가게 AI 리포트 보기" },
            { src: Analize, label: "이미지 분석기" },
            { src: ShortForm, label: "숏폼 콘텐츠 제작 JCLIP STUDIO" },
            { src: Smart, label: "스마트 무선 콜백 똑똑비 사용하기" },
            { src: ColorRing, label: "통화연결음 링고비즈" },
            { src: Security, label: "안심 번호 서비스" },
            { src: Customer, label: "고객센터" },
          ].map((item, index) => (
            <div key={index} className="flex flex-row items-center">
              <img src={item.src} alt="아이콘" className="pr-4" />
              <li>{item.label}</li>
            </div>
          ))}
        </ul>
      </div>
    </div>
  );
};


export default AdsSideBar;
