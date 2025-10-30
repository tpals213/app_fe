import React, { useState, useEffect } from "react";
// import Blog from "../../../../assets/image/sns/blog.png";
import Feed from "../../../../assets/image/sns/feed.png";
import Kakao from "../../../../assets/image/sns/kakao.png";
// import SMS from "../../../../assets/image/sns/sms.png";
import Band from "../../../../assets/image/sns/band.png";
// import X_SNS from "../../../../assets/image/sns/x.png";
// import Youtube from "../../../../assets/image/sns/youtube.png";
import { X } from "lucide-react";
import { useUIState } from "../../../../bridges/uiStateContext";

const channels = [
  "카카오톡","인스타그램", "네이버밴드"
  // "블로그", "문자메시지", "네이버밴드", "X(트위터)"
  // , "유튜브"
];

const channelIcons = {
  "카카오톡": Kakao,
  // "블로그": Blog,
  // "문자메시지": SMS,
  "인스타그램": Feed,
  "네이버밴드": Band,
  // "X(트위터)": X_SNS,
  // "유튜브": Youtube,
};

const Step3 = ({ data, updateData, aiChannel, onNext, onBack, onHome }) => {
  // 하드웨어 뒤로키를 페이지 단위로 onBack에 연결
  const { registerPageBackHandler } = useUIState();
  useEffect(() => {
    const unregister = registerPageBackHandler(() => onBack?.());
    return () => unregister();
  }, [onBack, registerPageBackHandler]);

  const [attempted, setAttempted] = useState(false);
  const isValid = data.channel && (data.channel !== "인스타그램" || !!data.subChannel);

  // AI 추천에 따라 자동 선택
  useEffect(() => {
    if (data.channel) return; // 이미 선택된 경우 자동선택 방지

    if (aiChannel === "1") {
      updateData({ channel: "카카오톡" });
    } else if (aiChannel === "4") {
      updateData({ channel: "블로그" });
    } else if (aiChannel === "6") {
      updateData({ channel: "네이버밴드" });
    } else if (aiChannel === "3") {
      updateData({ channel: "인스타그램", subChannel: "게시물 피드" });
    } else {
      updateData({ channel: "인스타그램", subChannel: "스토리" });
    } 
  }, [aiChannel, data.channel, updateData]);

  return (
    <div className="min-h-screen px-6">
      <div className="flex shrink-0 pt-6 pb-4">
        <button onClick={onHome}>
          <X className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      <div className="pb-8">
        <h2 className="text-2xl font-bold pb-2">
          어떤 <span className="text-[#654AEE] text-2xl">채널</span>에 홍보를 하고싶나요?
        </h2>
      </div>

      {attempted && !isValid && (
        <p className="text-lg text-red-500 pt-2 transform -translate-y-8">채널을 선택해주세요.</p>
      )}

      <div className="flex flex-wrap gap-x-3 gap-y-4 justify-start pb-16">
        {channels.map((ch) => {
          const selected = data.channel === ch;
          const channelNum = Number(aiChannel);

          const isKakaoReco = channelNum === 1 && ch === "카카오톡";
          const isInstagramReco = [2, 3].includes(channelNum) && ch === "인스타그램";
          const isBlog = channelNum === 4 && ch === "블로그";
          // const isSMS = channelNum === 5 && ch === "문자메시지";
          const isBand = channelNum === 6 && ch === "네이버밴드";
          // const isX = channelNum === 7 && ch === "X(트위터)";

          return (
            <div key={ch} className="w-[22%] flex flex-col items-center relative">
              {(isKakaoReco || isInstagramReco || isBlog) && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-10">
                  <div className="bg-[#7864F9] text-white text-[10px] font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                    AI추천
                    <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                      border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                  </div>
                </div>
              )}

              <button
                onClick={() => updateData({ channel: ch })}
                className={`aspect-[1/0.8] w-full rounded-xl flex flex-col items-center justify-center
                  ${selected ? "bg-black text-white" : "bg-gray-200 text-gray-700"}`}
              >
                <img
                  src={channelIcons[ch]}
                  alt={ch}
                  className={`${!selected ? "grayscale" : ""}`}
                />
              </button>
              <span className="text-sm text-gray-400 pt-1">{ch}</span>
            </div>
          );
        })}
      </div>

      {data.channel === "인스타그램" && (
        <div className="bg-gray-100 p-4 rounded pt-4">
          <p className="text-lg text-gray-700 pb-8">
            인스타그램 업로드시 어느곳에 업로드할 예정인가요?
          </p>
          <div className="flex gap-3">
            {["스토리", "게시물 피드"].map((type) => {
              const isSelected = data.subChannel === type;
              const isRecommended =
                (Number(aiChannel) === 2 && type === "스토리") ||
                (Number(aiChannel) === 3 && type === "게시물 피드");

              return (
                <div className="relative w-full" key={type}>
                  {isRecommended && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-10">
                      <div className="bg-[#7864F9] text-white text-[10px] font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                        AI추천
                        <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                          border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => updateData({ subChannel: type })}
                    className={`flex-1 px-4 py-4 rounded-lg border text-center w-full
                      ${isSelected ? "bg-[#654AEE] text-white" : "bg-white text-gray-700"}`}
                  >
                    {type}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
        <button
          className="w-24 py-4 rounded-lg bg-gray-400 text-white"
          onClick={onBack}
        >
          이전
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

export default Step3;
