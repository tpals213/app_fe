import React, {useState} from "react";
import Back from "../../../../assets/login/back_icon.png"
import Blog from "../../../../assets/sns/blog.png"
import Feed from "../../../../assets/sns/feed.png"
import Kakao from "../../../../assets/sns/kakao.png"
import SMS from "../../../../assets/sns/sms.png"
import Band from "../../../../assets/sns/band.png"
import X from "../../../../assets/sns/x.png"
import Youtube from "../../../../assets/sns/youtube.png"

const channels = [
  "카카오톡", "블로그", "문자메시지", "인스타그램",
  "네이버밴드", "X(트위터)", "유튜브"
];

const channelIcons = {
  "카카오톡": Kakao,
  "블로그": Blog,
  "문자메시지": SMS,
  "인스타그램": Feed,
  "네이버밴드": Band,
  "X(트위터)": X,
  "유튜브": Youtube,
};


const Step3 = ({ data, updateData, onNext, onBack }) => {

  const [attempted, setAttempted] = useState(false);
  const isValid = data.channel && (data.channel !== "인스타그램" || !!data.subChannel);


  return (
    <div className="p-6">
      <div className="absolute left-8 top-10"
        onClick={onBack}
      >
        <img
          src={Back}
          alt="뒤로 가기"
        />
      </div>
      <div className="pt-24 pb-16">
        <h2 className="text-2xl font-bold pb-2">
          어떤 <span className="text-[#654AEE] text-2xl">채널</span>에 홍보를 하고싶나요?
        </h2>
      </div>
      {attempted && !isValid && (
        <p className="text-lg text-red-500 mt-2">
          채널을 선택해주세요.
        </p>
      )}

      <div className="flex flex-wrap gap-x-3 gap-y-4 justify-start pb-8">
        {channels.map((ch) => {
          const selected = data.channel === ch;
          return (
            <div key={ch} className="w-[22%] flex flex-col items-center">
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
          <p className="text-lg text-gray-700 pb-4">
            인스타그램 업로드시 어느곳에 업로드할 예정인가요?
          </p>
          <div className="flex gap-3">
            {["스토리", "게시물 피드"].map((type) => (
              <button
                key={type}
                onClick={() => updateData({ subChannel: type })}
                className={`flex-1 px-4 py-4 rounded-lg border text-center ${data.subChannel === type
                    ? "bg-[#654AEE] text-white"
                    : "bg-white text-gray-700"
                  }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      )}


      <div className="fixed bottom-6 left-0 w-full px-6 flex gap-4">
        {/* 취소 버튼 - 작게 */}
        <button
          className="w-24 py-4 rounded-lg bg-gray-400 text-white"
          onClick={onBack}
        >
          취소
        </button>

        {/* 다음 버튼 - 크게 */}
        <button
          className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
          onClick={() => {
            setAttempted(true); // 버튼 눌렀다는 기록
            if (!isValid) return;
            onNext();
          }}
        >
          저장하고 다음으로
        </button>
      </div>
    </div>
  );
};

export default Step3;
