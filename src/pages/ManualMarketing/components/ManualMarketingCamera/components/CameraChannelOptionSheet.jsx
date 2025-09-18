import React from "react";
import feed from "../../../../../assets/image/sns/feed.png";
import story from "../../../../../assets/image/sns/story.png";
import kakao from "../../../../../assets/image/sns/kakao.png";
// import blog from "../../../../../assets/image/sns/blog.png";
// import sms from "../../../../../assets/image/sns/sms.png";
// import band from "../../../../../assets/image/sns/band.png";
// import x from "../../../../../assets/image/sns/x.png";

const channelOptions = [
    { key: "3", label: "인스타그램", src: feed },
    { key: "2", label: "인스타 스토리", src: story },
    { key: "1", label: "카카오톡", src: kakao },
    // { key: "4", label: "블로그", src: blog },
    // { key: "5", label: "문자메시지", src: sms },
    // { key: "6", label: "네이버밴드", src: band },
    // { key: "7", label: "X(트위터)", src: x },
];

const CameraChannelOptionSheet = ({ selected, aiRecommended, onSelect }) => {
    return (
        <div>
            <h2 className="text-xl font-bold">홍보 채널 선택</h2>
            <p className="text-sm text-gray-600 pb-3">
                어디에 홍보를 할지를 결정하는 것은 중요합니다. 각 홍보채널마다 사용자, 주제에 대한 특징이 있습니다.
            </p>
            <div className="flex flex-wrap justify-start p-2">
                {channelOptions.map((option) => {
                    const isSelected = selected === option.label;
                    const isAI = aiRecommended === option.label;

                    return (
                        <div
                            key={option.key}
                            onClick={() => onSelect(option.label)}
                            className={`relative flex flex-col items-center w-1/4 pb-6 cursor-pointer 
                                ${isSelected ? "text-[#7864F9] rounded-xl" : ""}`}
                        >
                            <div className="relative">
                                <img src={option.src} alt={option.label} className={`${!isSelected ? "grayscale" : ""}`}/>
                            </div>
                            <span
                                className={`text-sm font-semibold pt-1 ${isSelected ? "text-[#7864F9]" : "text-black"
                                    }`}
                            >
                                {option.label}
                            </span>

                            {isAI && (
                                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-50">
                                    <div className="bg-[#7864F9] text-white text-2xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                                        AI추천
                                        <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                                            border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CameraChannelOptionSheet;
