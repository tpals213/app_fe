import React, { useState } from "react";
import ShopIndicator from "./detailComponents/ShopIndicator";

const AdsRegistStep7 = ({ onNext }) => {
  const [bizNumber, setBizNumber] = useState("");
  // const [isVerified, setIsVerified] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleVerify = () => {
    if (!bizNumber || bizNumber.length < 10) {
      alert("유효한 사업자등록번호를 입력해주세요.");
      return;
    }

    // TODO: 실제 인증 로직 또는 API 호출
    // setIsVerified(true);
    alert("사업자 인증이 완료되었습니다.");
  };

  return (
    <div className="min-h-screen bg-white px-6 py-4 flex flex-col">
      <div className="min-h-[70vh]">
        {/* 상단 헤더 */}
        <div className="pb-12">
          <ShopIndicator currentStep={1} />
        </div>

        {/* 타이틀 */}
        <h1 className="text-xl font-bold pb-2">내 매장의 사업장 인증을 해주세요</h1>

        {/* 입력 영역 */}
        <div className="flex items-center border-2 border-violet-400 rounded-lg p-2 mb-2">
          <input
            type="text"
            value={bizNumber}
            onChange={(e) => setBizNumber(e.target.value)}
            placeholder="- 없이 숫자만 입력"
            className="flex-1 px-2 py-2 outline-none text-base"
          />
          <button
            onClick={handleVerify}
            className="bg-violet-500 text-white text-sm font-semibold px-4 py-2 rounded-lg"
          >
            사업자인증
          </button>
        </div>

        {/* 안내 문구 및 툴팁 */}
        <div
          className="relative flex items-center gap-1 text-sm text-gray-600 mb-2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <span>사업자등록번호를 왜 등록해야 하나요?</span>
          <span className="text-gray-700 font-bold text-lg cursor-default">?</span>

          {isHovered && (
            <div className="absolute top-6 left-0 w-full bg-black text-white text-xs rounded-md p-3 leading-relaxed z-10">
              내 매장 인증과 함께 매장 정보를 보호하고 위즈마켓이 보유한 데이터를 연동하여
              가장 효과적인 초개인화 마케팅을 실현하기 위함입니다.
            </div>
          )}
        </div>
      </div>

      {/* 다음 버튼 */}
      <div className="pt-8">
        <button
          onClick={onNext}
          className="w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"
        >
          다음 <span className="text-lg">→</span>
        </button>
      </div>
    </div>
  );
};

export default AdsRegistStep7;
