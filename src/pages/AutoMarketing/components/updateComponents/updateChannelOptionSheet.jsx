import React from "react";
import feed from "../../../../assets/sns/feed.png";
import story from "../../../../assets/sns/story.png";
import kakao from "../../../../assets/sns/kakao.png";
import blog from "../../../../assets/sns/blog.png";
import sms from "../../../../assets/sns/sms.png";
import x from "../../../../assets/sns/x.png";

const channelOptions = [
  { key: "3", label: "인스타그램", src: feed },
  { key: "2", label: "인스타 스토리", src: story },
  { key: "1", label: "카카오톡", src: kakao },
  { key: "4", label: "블로그", src: blog },
  { key: "5", label: "문자메시지", src: sms },
  { key: "6", label: "X(트위터)", src: x },
];

const UpdateChannelOptionSheet = ({ selected, recommended, onSelect }) => {
  return (
    <div className="">
      <h2 className="text-xl font-bold pb-3">홍보 채널 선택</h2>
      <p className="text-sm text-gray-600 pb-6">
        어디에 홍보할지 선택해 주세요. 각 채널은 도달 대상이 다릅니다.
      </p>

      <div className="flex flex-wrap justify-start">
        {channelOptions.map((option) => (
          <div
            key={option.key}
            onClick={() => onSelect(option)}
            className="relative flex flex-col items-center w-1/4 pb-6 cursor-pointer"
          >
            <div className="relative">
              <img src={option.src} alt={option.label} />

              {recommended === option.key && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <div className="bg-[#7864F9] text-white text-2xs font-bold px-1 py-0.5 relative">
                    AI추천
                    <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                  </div>
                </div>
              )}
            </div>
            <span
              className={`text-sm font-semibold mt-1 ${selected === option.key ? "text-[#7864F9]" : "text-black"}`}
            >
              {option.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpdateChannelOptionSheet;
