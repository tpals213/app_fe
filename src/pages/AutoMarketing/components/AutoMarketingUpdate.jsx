import React, { useState } from "react";
import {  useLocation } from "react-router-dom";
import { Checkbox } from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

const AutoMarketingUpdate = () => {

    const location = useLocation();
    const item = location.state;

    const [repeatType, setRepeatType] = useState(() => {
        if (item.tags.includes("매일 포스팅")) return "매일";
        if (item.tags.some((tag) => tag.includes("~"))) return "매주";
        return "없음";
    });

    const [selectedDay, setSelectedDay] = useState(() => {
        const dateTag = item.tags.find((tag) => tag.includes("~"));
        if (dateTag) {
            const start = dateTag.split("~")[0].split("-")[2];
            return `${start}일`;
        }
        return "15일";
    });

    const [selectedTime, setSelectedTime] = useState(item.uploadTime || "21:00");
    const [notifyBeforeUpload, setNotifyBeforeUpload] = useState(item.alertCheck ?? true);

    const handleRepeatChange = (type) => setRepeatType(type);

    return (
        <div className="p-4">
            <div className="text-center font-semibold text-lg mb-4">AI 홍보 이미지 생성</div>

            <div className="w-full  pb-4">
                <img
                    src={item.src}
                    alt="preview"
                    className="w-full h-full object-cover"
                />
            </div>

            <div className="flex flex-wrap gap-2 pb-6 w-full">
                {item.tags.slice(0, 4).map((tag) => (
                    <button
                        key={tag}
                        className="bg-[#55555580] text-sm px-3 py-2 rounded-lg text-white"
                    >
                        {tag}
                    </button>
                ))}
            </div>

            <div className="mb-4">
                <div className="font-semibold mb-2">반복여부</div>
                <div className="grid grid-cols-4 gap-2">
                    {['없음', '매일', '매주', '매월'].map((type) => (
                        <button
                            key={type}
                            onClick={() => handleRepeatChange(type)}
                            className={`py-2 border rounded-md ${repeatType === type ? 'border-purple-500 text-purple-500' : 'border-gray-300 text-gray-500'}`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-4">
                <div className="font-semibold mb-2">날짜선택</div>
                <div className="flex items-center justify-between border-b pb-2">
                    <span>{selectedDay}</span>
                    <ArrowDropDownIcon />
                </div>
            </div>

            <div className="mb-4">
                <div className="font-semibold mb-2">시간선택</div>
                <div className="flex items-center justify-between border-b pb-2">
                    <span>{selectedTime}</span>
                    <ArrowDropDownIcon />
                </div>
            </div>

            <div className="flex items-center mb-6">
                <Checkbox
                    checked={notifyBeforeUpload}
                    onChange={(e) => setNotifyBeforeUpload(e.target.checked)}
                    sx={{ color: "#654AEF", '&.Mui-checked': { color: "#654AEF" } }}
                />
                <span className="text-sm">업로드 전 알림을 받고 이미지를 확인하고 싶어요!</span>
            </div>

            <div className="flex justify-between gap-2">
                <button className="flex-1 py-3 rounded-md bg-gray-400 text-white">취소</button>
                <button className="flex-1 py-3 rounded-md bg-red-600 text-white">삭제 <span className="ml-1">🗑</span></button>
                <button className="flex-1 py-3 rounded-md bg-[#654AEF] text-white">수정</button>
            </div>
        </div>
    );
};

export default AutoMarketingUpdate;