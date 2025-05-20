import React from "react";
import AdsAlarm from "./AdsAlarm"; // 경로는 실제 구조에 맞게 조정
import mypageIcon from "../icon/mypage.png"; // Webpack 방식

const AdsHeader = () => {
    return (
        <div className="flex justify-between items-center mb-2 w-full">
            {/* 왼쪽: 햄버거 버튼 */}
            <button>
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6 text-gray-700"
                >
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
            </button>

            {/* 오른쪽: 알람 + 마이페이지 */}
            <div className="flex items-center space-x-4">
                <AdsAlarm />
                <button>
                    <img
                        src={mypageIcon}
                        alt="마이페이지 아이콘"
                        className="w-6 h-6"
                    />
                </button>
            </div>
        </div>
    );
};

export default AdsHeader;
