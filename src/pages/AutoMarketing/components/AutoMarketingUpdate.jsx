import React, { useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Checkbox } from "@mui/material";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import BottomSheet from "../components/detailComponents/BottomSheet/BottomSheet"
import UpdateChannelOptionSheet from "./updateComponents/updateChannelOptionSheet";
import UpdateTitleOptionSheet from "./updateComponents/updateTitleOptionSheet";
import UpdateAgeOptionSheet from "./updateComponents/updateAgeOptionSheet";
import UpdateStyleOptionSheet from "./updateComponents/updateStyleOptionSheet";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react"; // 또는 다른 아이콘 패키지
import axios from "axios";

const styleOptions = [
    { key: "1", label: "3D 이미지" },
    { key: "2", label: "실사 이미지" },
    { key: "3", label: "캐릭터/만화" },
    { key: "4", label: "레트로" },
    { key: "5", label: "AI모델" },
    { key: "6", label: "예술" },
];

const AutoMarketingUpdate = () => {
    const navigate = useNavigate(); // ✅ useNavigate 훅 사용

    const returnHome = () => {
        navigate(-1); // ✅ 이전 페이지로 이동
    };

    const location = useLocation();
    const { item, data } = location.state;
    const [repeat, setRepeat] = useState(() => {
        if (item.tags.includes("매일 포스팅")) return "매일";
        if (item.tags.some((tag) => tag.includes("~"))) return "매주";
        return "없음";
    });

    const [selectedTime, setSelectedTime] = useState(item.uploadTime);
    const [notifyBeforeUpload, setNotifyBeforeUpload] = useState(!!item.alertCheck);

    const [channel, setChannel] = useState(() => {
        const raw = item.tags[0] || "카카오톡";
        return raw === "인스타포스팅" ? "인스타그램" : raw;
    });
    const [selectedChannel, setSelectedChannel] = useState(channel); // 기존 channel 유지
    const [title, setTitle] = useState(item.tags[1] || "매장 홍보");
    const [selectedTitle, setSelectedTitle] = useState(title); // 기존 title 유지
    const [age, setAge] = useState(item.tags[2] || "20대");
    const [selectedAge, setSelectedAge] = useState(age); // 기존 age 유지
    const [selectedStyle, setSelectedStyle] = useState(() => {
        const found = styleOptions.find(opt => opt.label === (item.tags[3] || "일반"));
        return found?.key || "1"; // default key
    });
    const [style, setStyle] = useState(() => {
        return styleOptions.find(opt => opt.key === selectedStyle)?.label || "일반";
    });

    const [startDate, setStartDate] = useState(() => {
        const dateRange = item.tags?.[4]; // 예: "2025-06-19~2025-07-01"
        if (dateRange?.includes("~")) {
            const [start,] = dateRange.split("~").map(s => s.trim());
            return new Date(start);
        }
        return new Date();
    });

    const [endDate, setEndDate] = useState(() => {
        const dateRange = item.tags?.[4]; // 예: "2025-06-19~2025-07-01"
        if (dateRange?.includes("~")) {
            const [, end] = dateRange.split("~").map(s => s.trim());
            return new Date(end);
        }
        return new Date();
    });


    const handleRepeatChange = (type) => setRepeat(type);
    const datePickerRef = useRef();    // 날짜용 ref

    const [isChannelSheetOpen, setIsChannelSheetOpen] = useState(false);
    const [isTitleSheetOpen, setIsTitleSheetOpen] = useState(false);
    const [isAgeSheetOpen, setIsAgeSheetOpen] = useState(false);
    const [isStyleSheetOpen, setIsStyleSheetOpen] = useState(false);

    // 바텀 시트 설정 값
    const optionConfigs = [
        {
            key: "channel",
            label: channel,
            setLabel: setChannel,
            selected: selectedChannel,
            setSelected: setSelectedChannel,
            sheetOpen: isChannelSheetOpen,
            setSheetOpen: setIsChannelSheetOpen,
            SheetComponent: UpdateChannelOptionSheet,
            height: "h-[45%]",
        },
        {
            key: "title",
            label: title,
            setLabel: setTitle,
            selected: selectedTitle,
            setSelected: setSelectedTitle,
            sheetOpen: isTitleSheetOpen,
            setSheetOpen: setIsTitleSheetOpen,
            SheetComponent: UpdateTitleOptionSheet,
            height: "h-[60%]",
        },
        {
            key: "age",
            label: age,
            setLabel: setAge,
            selected: selectedAge,
            setSelected: setSelectedAge,
            sheetOpen: isAgeSheetOpen,
            setSheetOpen: setIsAgeSheetOpen,
            SheetComponent: UpdateAgeOptionSheet,
            height: "h-[25%]",
        },
        {
            key: "style",
            label: style,
            setLabel: setStyle,
            selected: selectedStyle,
            setSelected: setSelectedStyle,
            sheetOpen: isStyleSheetOpen,
            setSheetOpen: setIsStyleSheetOpen,
            SheetComponent: UpdateStyleOptionSheet,
            height: "h-[75%]",
        },
    ];

    const handleUpdate = async () => {
        const updatedData = {
            user_id: localStorage.getItem("user_id"),
            channel: selectedChannel,
            title: selectedTitle,
            age: selectedAge,
            style: selectedStyle,
            start_date: startDate.toISOString().split('T')[0],
            end_date: endDate.toISOString().split('T')[0],
            repeat_time: repeat,
            alert_check: notifyBeforeUpload,
            user_record_id: item.id, // 이 필드가 실제로 백엔드 모델에 필요한지는 다시 확인 필요
        };
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/update/user/reco`,
                updatedData,
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            const result = response.data;
            if (result.success) {
                alert("광고 정보가 성공적으로 업데이트되었습니다!");
            } else {
                alert("업데이트에 실패했습니다. 다시 시도해주세요.");
            }

        } catch (error) {
            console.error("자동화 광고 업데이트 중 오류:", error);
            alert("서버 오류가 발생했습니다. 다시 시도해주세요.");
        }
    };


    return (
        <div className="p-4">
            <div className="flex justify-between items-center pb-4">
                <button onClick={returnHome}>
                    <X className="w-6 h-6 text-gray-600" /> {/* ✅ React 아이콘 */}
                </button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                <span className="w-6" /> {/* 타이틀 가운데 정렬 위한 placeholder */}
            </div>

            <div className="w-full pb-4">
                <img
                    src={item.src}
                    alt="preview"
                    className="w-full h-full object-cover"
                />
            </div>
            <div className="justify-center items-center pb flex w-full">
                <div className="flex flex-row flex-wrap gap-2 pb-4">
                    {/* 채널 선택 */}
                    <button
                        className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                        onClick={() => setIsChannelSheetOpen(true)} // 바텀시트 열기
                    >
                        {channel}
                    </button>

                    {/* 타이틀 선택 */}
                    <button
                        className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                        onClick={() => setIsTitleSheetOpen(true)} // 바텀시트 열기
                    >
                        {title}
                    </button>

                    {/* 나이 선택 */}
                    <button
                        className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                        onClick={() => setIsAgeSheetOpen(true)} // 바텀시트 열기
                    >
                        {age}
                    </button>

                    {/* 스타일 선택 */}
                    <button
                        className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                        onClick={() => setIsStyleSheetOpen(true)} // 바텀시트 열기
                    >
                        {style}
                    </button>
                </div>
            </div>

            <div className="pb-4">
                <div className="font-semibold pb-2">반복여부</div>
                <div className="grid grid-cols-4">
                    {['없음', '매일', '매주', '매월'].map((type) => (
                        <button
                            key={type}
                            onClick={() => handleRepeatChange(type)}
                            className={`py-2 border  ${repeat === type ? 'border-purple-500 text-purple-500' : 'border-gray-300 text-gray-500'}`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>
            {/* 기간 선택 */}
            <div className="">
                <label className="block font-semibold text-base ">날짜선택</label>

                <div
                    className="w-full border-b border-gray-300 py-3 cursor-pointer text-lg text-gray-700 flex justify-between items-center"
                    onClick={() => datePickerRef.current?.setOpen(true)}
                >
                    {startDate ? (
                        repeat === "없음" ? (
                            <span>{startDate.toLocaleDateString()}</span>
                        ) : endDate ? (
                            <span>{`${startDate.toLocaleDateString()} ~ ${endDate.toLocaleDateString()}`}</span>
                        ) : (
                            <span className="text-gray-400">업로드할 날짜를 선택해 주세요.</span>
                        )
                    ) : (
                        <span className="text-gray-400">업로드할 날짜를 선택해 주세요.</span>
                    )}
                    <svg
                        className="w-5 h-5 text-gray-400 ml-2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {/* 히든 DatePicker */}
                {repeat === "없음" ? (
                    <DatePicker
                        ref={datePickerRef}
                        locale="ko"
                        selected={startDate}
                        onChange={(date) => {
                            setStartDate(date);
                            setEndDate(date); // 반복 없음일 때도 endDate를 맞춰 둠
                        }}
                        minDate={new Date()}
                        dateFormat="yyyy-MM-dd"
                        className="hidden"
                        calendarClassName="custom-calendar"
                        popperPlacement="bottom-start"
                    />

                ) : (
                    <DatePicker
                        ref={datePickerRef}
                        locale="ko"
                        selectsRange
                        startDate={startDate}
                        endDate={endDate}
                        onChange={(update) => {
                            const [start, end] = update;
                            setStartDate(start);
                            setEndDate(end);
                        }}
                        minDate={new Date()}
                        dateFormat="yyyy-MM-dd"
                        className="hidden"
                        calendarClassName="custom-calendar"
                        popperPlacement="bottom-start"
                    />

                )}
            </div>

            <div className="pb-2">
                <div className="font-semibold pb-2">시간선택</div>
                <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="border px-3 py-2 rounded-md w-full text-sm"
                />
            </div>

            <div className="flex items-center pb-2">
                <Checkbox
                    checked={!!notifyBeforeUpload}
                    onChange={(e) => setNotifyBeforeUpload(e.target.checked)}
                    sx={{ color: "#654AEF", '&.Mui-checked': { color: "#654AEF" } }}
                />
                <span className="text-sm">업로드 전 알림을 받고 이미지를 확인하고 싶어요!</span>
            </div>

            <div className="flex justify-between gap-2">
                <button className="flex-[2] py-3 rounded-md bg-gray-400 text-white" onClick={returnHome}>취소</button>
                <button className="flex-[3] py-3 rounded-md bg-red-600 text-white">삭제 <span className="pl-1">🗑</span></button>
                <button className="flex-[5] py-3 rounded-md bg-[#654AEF] text-white" onClick={handleUpdate}>수정</button>
            </div>


            {/* 바텀시트 */}
            {optionConfigs.map((config) => (
                <React.Fragment key={config.key}>
                    <BottomSheet
                        isOpen={config.sheetOpen}
                        onClose={() => config.setSheetOpen(false)}
                        height={config.height} // ✅ 개별 높이 적용
                    >
                        <config.SheetComponent
                            selected={config.selected}
                            onSelect={(option) => {
                                if (config.key === "style") {
                                    config.setSelected(
                                        styleOptions.find(opt => opt.label === option)?.key
                                    );
                                    config.setLabel(option);
                                } else if (config.key === "channel") {
                                    config.setSelected(option.key);          // 선택된 key 저장
                                    config.setLabel(option.label);           // label 저장
                                } else {
                                    config.setSelected(option);
                                    config.setLabel(option);
                                }
                                config.setSheetOpen(false);
                            }}
                            {...(config.key === "title" && { data })}
                        />

                    </BottomSheet>
                </React.Fragment>
            ))}

        </div>
    );
};

export default AutoMarketingUpdate;
