import React from "react";
import { useNavigate } from "react-router-dom";
// import AIReport from "../image/sideBar/my_store_ai_report.png";
// import Analize from "../image/sideBar/image_analize.png";
// import ShortForm from "../image/sideBar/short_form.png";
// import Smart from "../image/sideBar/smart.png";
// import ColorRing from "../image/sideBar/color_ring.png";
// import Security from "../image/sideBar/security_number.png";
import Customer from "../image/sideBar/customer_center.png";

const AdsSideBar = ({ isOpen, onClose, data }) => {
  const navigate = useNavigate();

  const handleNavClick = (label) => {
    if (label === "자동 마케팅") {
      navigate(`/auto/marketing`, { state: data });
    } else if (label === "수동 마케팅") {
      navigate(`/manual/marketing`, { state: data });
    } else if (label === "내 마케팅 기록") {
      navigate(`/mycalendar`, { state: data });
    }

    onClose(); // 메뉴 닫기
  };


  const navMyPage  = () => {
    navigate(`/mypage`, { state: data });
    onClose();
  }


  const navItems1 = [
    "AI 마케팅",
    "내 사진 사용",
    "이벤트 만들기",
    "카톡 마케팅",
    // "광고배너 만들기",
    // "1:1 마케팅",
    // "감사인사",
    "내 마케팅 기록보기",
  ];

  const navItems2 = [
    // { src: AIReport, label: "내 가게 AI 리포트 보기" },
    // { src: Analize, label: "이미지 분석기" },
    // { src: ShortForm, label: "숏폼 콘텐츠 제작 JCLIP STUDIO" },
    // { src: Smart, label: "스마트 무선 콜백 똑똑비 사용하기" },
    // { src: ColorRing, label: "통화연결음 링고비즈" },
    // { src: Security, label: "안심 번호 서비스" },
    { src: Customer, label: "고객센터" },
  ];

  return (
    <div
      className={`
        fixed top-0 left-0 h-screen overflow-y-auto w-[75vh] bg-white shadow-md z-50 flex flex-col p-6
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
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

      <div className="pb-4">
        <button onClick={navMyPage} className="w-full text-left hover:bg-[#1976D214] active:bg-[#1976D214] transition-colors">마이 페이지</button>
      </div>

      <div className="border-y-2 py-4">
        <div className="space-y-2">
          {navItems1.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleNavClick(item)}
              className="w-full text-left py-2 rounded-md hover:bg-[#1976D214] active:bg-[#1976D214] transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="py-6">
        <div className="space-y-2">
          {navItems2.map((item, idx) => (
            <button
              key={idx}
              className="w-full flex text-sm flex-row items-center py-2 rounded-md hover:bg-[#1976D214] active:bg-[#1976D214] transition-colors"
            >
              <img src={item.src} alt="아이콘" className="pr-4" />
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdsSideBar;
