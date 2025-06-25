// components/CameraChannelOptionSheet.jsx
import React from "react";
import feed from "../../../../../assets/sns/feed.png";
import story from "../../../../../assets/sns/story.png";
import kakao from "../../../../../assets/sns/kakao.png";
import blog from "../../../../../assets/sns/blog.png";
import sms from "../../../../../assets/sns/sms.png";
import x from "../../../../../assets/sns/x.png";

const channelOptions = [
    { key: "3", label: "인스타그램", src: feed },
    { key: "2", label: "인스타 스토리", src: story },
    { key: "1", label: "카카오톡", src: kakao },
    { key: "4", label: "블로그", src: blog },
    { key: "5", label: "문자메시지", src: sms },
    { key: "6", label: "X(트위터)", src: x },
];

const CameraChannelOptionSheet = ({ onSelect }) => {
    return (
        <div>
            <h2 className="text-xl font-bold ">홍보 채널 선택</h2>
            <p className="text-sm text-gray-600 pb-3">어디에 홍보를 할지를 결정하는 것은 중요합니다. 각 홍보채널마다 사용자, 주제에 대한 특징이 있습니다.</p>
            <div className="flex flex-wrap justify-start p-2">
                {channelOptions.map((option) => (
                    <div
                        key={option.key}
                        onClick={() => onSelect(option.label)} // ✅ 선택 시 label 전달
                        className="relative flex flex-col items-center w-1/4 pb-6 cursor-pointer"
                    >
                        <div className="relative">
                            <img src={option.src} alt={option.label} />
                        </div>
                        <span className="text-sm font-semibold pt-1 text-black">
                            {option.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};


export default CameraChannelOptionSheet;
