import React, { useState } from "react";
import Back from "../../../../assets/login/back_icon.png"
import axios from "axios";


const themes = ["매장홍보", "상품소개", "이벤트", "감사인사"];

const Step4 = ({ data, exData, updateData, onBack, onSubmit }) => {

  const [attempted, setAttempted] = useState(false);
  const isValid = !!data.theme
  const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가

  const choiceData = {
    category: data.category || data.customMenu,
    age: data.age,
    channel: data.channel,
    subChannel: data.subChannel,
    theme: data.theme,
  }

  const copyData = {
    store_name: exData.store_name,
    main: exData.main,
    temp: exData.temp,
    road_name: exData.road_name,
    ...choiceData
  }

  const genMarketingCopy = async () => {
    setIsLoading(true); // 로딩 시작
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/gen/copy`,
        copyData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const generated = response.data.copyright;
      updateData({ customText: generated });
    } catch (error) {
      console.error("자동화 광고 생성 중 오류:", error);
      alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false); // 로딩 종료
    }
  };



  return (
    <div className="flex flex-col min-h-screen p-6 pb-36">
      {/* 상단 */}
      <div className="absolute left-8 top-10" onClick={onBack}>
        <img src={Back} alt="뒤로 가기" />
      </div>

      <div className="pt-24 pb-16">
        <h2 className="text-2xl font-bold">어떤 <span className="text-[#654AEE] text-2xl">주제</span>의 홍보를 하고싶나요?</h2>
      </div>

      {attempted && !isValid && (
        <p className="text-lg text-red-500 mt-2">
          주제를 선택해주세요.
        </p>
      )}

      {/* 버튼 영역 */}
      <div className="flex flex-wrap gap-3 justify-start">
        {themes.map((th) => (
          <div key={th} className="w-[30%]">
            <button
              onClick={() => updateData({ theme: th })}
              className={`w-full px-4 py-4 rounded-lg text-center text-lg ${data.theme === th
                ? "bg-[#654AEE] text-white"
                : "bg-white border border-gray-300 text-gray-400"
                }`}
            >
              {th}
            </button>
          </div>
        ))}
      </div>

      {/* 텍스트 입력 */}
      <div className="pt-6 pb-2">
        <p className="text-xl pb-1">(선택사항) 광고 내용</p>
        <p className="text-base">광고에 사용하고 싶은 내용이 있나요?</p>
        <p className="text-base ">최종 광고문구는 AI가 생성해드립니다. 최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.</p>
      </div>
      <div>
        <textarea
          className="w-full border border-[#654AEE] px-3 py-2 rounded-lg"
          maxLength={100}
          rows={7}
          placeholder="예시) 오늘 방문하신 고객에게 테이블당 소주 1병 서비스!!"
          value={data.customText || ""}
          onChange={(e) => updateData({ customText: e.target.value })}
        />
      </div>
      <div className="text-right text-sm pt-1 text-gray-400">
        {(data.customText || "").length} / 100자 이내
      </div>

      {/* 버튼 */}
      <div className="pt-auto pt-10 flex gap-4 bg-white">
        <button
          className="w-24 py-4 rounded-lg bg-gray-400 text-white"
          onClick={onBack}
        >
          취소
        </button>

        <button
          className="flex-1 py-4 rounded-lg bg-gray-400 text-white flex justify-center items-center"
          onClick={genMarketingCopy}
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            "자동생성"
          )}
        </button>

        <button
          className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
          onClick={() => {
            setAttempted(true);
            if (!isValid) return;
            onSubmit();
          }}
        >
          다음
        </button>
      </div>
    </div>

  );
};

export default Step4;
