import React, { useState, useEffect } from "react";
import axios from "axios";
import { IoIosRefresh  } from "react-icons/io";
import { X } from "lucide-react";
import { useUIState } from "../../../bridges/uiStateContext";

// const themes = ["매장홍보", "상품소개", "이벤트", "감사인사"];

const Event2 = ({ data, exData, updateData, onBack, onNext, onHome }) => {
  // 하드웨어 뒤로키를 페이지 단위로 onBack에 연결
  const { registerPageBackHandler } = useUIState();
  useEffect(() => {
      const unregister = registerPageBackHandler(() => onBack?.());
      return () => unregister();
  }, [onBack, registerPageBackHandler]);

  const [attempted, setAttempted] = useState(false);
  const isValid =
    data.theme &&
    (data.theme !== "상품소개" || (data.customText && data.customText.trim() !== ""));

  const [isLoading, setIsLoading] = useState(false);
  const [isReloading, setIsReloading] = useState(false); 


  // 이벤트 생성 요청 (작성한 내용과 무관한 새 내용)
  const genMarketingCopy = async () => {

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/gen/copy`,
        {
          store_name: exData.store_name,
          weather: exData.main,
          temp: exData.temp,
          road_name: exData.road_name,
          category: data.category || data.customMenu,
          // age: data.age,
          // channel: data.channel,
          // subChannel: data.subChannel,
          theme: "이벤트",
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      updateData({ customText: response.data.copyright });
    } catch (error) {
      console.error("자동화 광고 생성 중 오류:", error);
      alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  // 이벤트 재생성 요청 (작성한 내용과 같은)
  const regenMarketingCopy = async () => {

    setIsReloading(true);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/regen/copy`,
        {
          store_name: exData.store_name,
          weather: exData.main,
          temp: exData.temp,
          road_name: exData.road_name,
          category: data.category || data.customMenu,
          custom_text: data.customText,
          theme: "이벤트",
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      updateData({ customText: response.data.copyright });
    } catch (error) {
      console.error("자동화 광고 생성 중 오류:", error);
      alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsReloading(false);
    }
  };


  return (
    <div className="min-h-screen px-6">
      <div className="flex shrink-0 pt-6 pb-4">
        <button onClick={onHome}>
          <X className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      <div className="pb-2">
        <h2 className="text-2xl font-bold">이벤트 내용을 알려주세요.</h2>
      </div>


      {/* 텍스트 입력 */}
      <div className="pt-24 pb-3">
            <p className="text-xl pb-1">이벤트 내용</p>
            <p className="text-base">이벤트에 사용하고 싶은 내용이 있나요? </p>
            <p className="text-base">최종 이벤트 문구는 AI가 생성해드립니다.</p>

      </div>
      
      {/* 텍스트 입력 영역 */}
      <div className="">
        <textarea
          className="w-full border border-[#654AEE] px-3 py-2 rounded-lg"
          maxLength={100}
          rows={7}
          placeholder="예시) 오늘 방문하신 고객에게 테이블당 소주 1병 서비스!!"
          value={data.customText || ""}
          onChange={(e) => updateData({ customText: e.target.value })}
        />
      </div>
      <div className="text-right text-sm pt-1 pb-2 text-gray-400">
        {(data.customText || "").length} / 100자 이내
      </div>

      <div className="text-left justify-end pb-16">
        {data.customText ? (
          <button
            onClick={regenMarketingCopy}
            className="bg-[#7864F9] text-white rounded-xl p-4 w-[220px] flex justify-center items-center"
            disabled={isReloading}
          >
            {isReloading ? (
              <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <p className="pr-2.5">AI 이벤트 내용 다시 생성</p>
                <IoIosRefresh />
              </>
            )}
        </button>
        ) : (<></>)}


      </div>

      {attempted && !isValid && (
        <p className="text-lg text-red-500" style={{ transform: "translateY(-545px)" }}>
          주제 혹은 상세 내용을 작성해주세요.
        </p>
      )}

      {/* 버튼 */}
      <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
        {/* <button
          className="w-24 py-4 rounded-lg bg-gray-400 text-white"
          onClick={onBack}
        >
          이전
        </button> */}

        <button
          className="bg-[#654AEE] text-white rounded-lg flex-1 flex justify-center items-center"
          onClick={genMarketingCopy}
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="w-5 h-5 border-4 border-white border-t-transparent flex rounded-full animate-spin" />
          ) : (
            <>
              <p >AI 자동생성</p>
            </>
          )}

        </button>

        <button
          className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
          onClick={() => {
            setAttempted(true);
            if (!isValid) return;
            onNext();
          }}
        >

          다음
        </button>
      </div>
    </div>

  );
};

export default Event2;
