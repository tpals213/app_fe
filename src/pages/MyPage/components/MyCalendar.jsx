import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Band from "../../../assets/image/sns/band_mini.png"
import Blog from "../../../assets/image/sns/blog.png"
import Feed from "../../../assets/image/sns/insta_mini.png"
import Kakao from "../../../assets/image/sns/kakao_mini.png"
import { X } from "lucide-react";

import "dayjs/locale/ko";
import { ta } from "date-fns/locale";
dayjs.locale("ko");
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const channelMap = {
    1: "카카오톡",
    2: "인스타그램",
    3: "인스타그램",
    4: "블로그",
    6: "밴드"
};

const channelIconMap = {
    "카카오톡": Kakao,
    "인스타그램": Feed,
    "블로그": Blog,
    "밴드": Band
};

// 채널별 색상 매핑
const channelColorMap = {
    "인스타그램": "#FB3AB7",
    "블로그": "#00CC62",
    "밴드": "#71FE5A",
    "카카오톡": "#FFFB00"
};

const titleMap = {
    1: "매장 홍보",
    2: "상품 소개",
    3: "이벤트"
};


const MyCalendar = () => {
    const navigate = useNavigate();
    const userId = localStorage.getItem("user_id");
    const location = useLocation();
    const storeBusinessNumber = location.state.store_business_number;
    const tab = location.state.tab

    // const fromTab = location.state?.fromTab || "mypage";

    const [records, setRecords] = useState([]);
    const [channelCounts, setChannelCounts] = useState({
        kakao: 0,
        instagram: 0,
        blog: 0,
        band: 0,
    });

    const today = dayjs();
    const [currentDate, setCurrentDate] = useState(today);
    const [selectedDay, setSelectedDay] = useState(null);

    // ✅ 최초 한번: 전체 기록 가져오기
    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/reco`,
                    { userId },
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                const rawRecords = response.data.record || [];
                const normalized = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
                setRecords(normalized); // ✅ records 상태 업데이트 (다음 useEffect에서 사용됨)
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };
        sendGenerateRequest();
    }, [userId]);

    //월별 구분
    useEffect(() => {
        const filteredRecords = records.filter((rec) => {
            const start = dayjs(rec.start_date);
            const end = dayjs(rec.end_date);

            if (!start.isValid() || !end.isValid()) return false;  // ✅ 날짜가 유효하지 않으면 제외

            return (
                start.isSameOrBefore(currentDate.endOf("month"), "day") &&
                end.isSameOrAfter(currentDate.startOf("month"), "day")
            );
        });

        const counts = { kakao: 0, instagram: 0, band: 0 };

        filteredRecords.forEach((rec) => {
            switch (rec.channel) {
                case 1:
                    counts.kakao += 1;
                    break;
                case 2:
                case 3:
                    counts.instagram += 1;
                    break;
                case 6:
                    counts.band += 1;
                    break;
                default:
                    break;
            }
        });

        setChannelCounts(counts);
    }, [currentDate, records]);

    const daysArray = [];

    const monthStart = currentDate.startOf("month");
    const dayOffset = monthStart.day(); // 1일의 요일 (0~6)
    const dayCount = currentDate.daysInMonth(); // 이번 달 총 날짜 수

    // ✅ 6주 필요한 달인지 계산
    const needsSixWeeks = (dayOffset + dayCount) > 35;
    const totalSlots = needsSixWeeks ? 42 : 35;

    // 1) 시작 전 빈칸
    for (let i = 0; i < dayOffset; i++) {
        daysArray.push({ date: null, type: "empty" });
    }

    // 2) 이번 달 날짜
    for (let i = 0; i < dayCount; i++) {
        daysArray.push({
            date: monthStart.add(i, "day"),
            type: "current"
        });
    }

    // 3) 나머지 빈칸 채우기 (5주 or 6주)
    while (daysArray.length < totalSlots) {
        daysArray.push({ date: null, type: "empty" });
    }


    const goPrevMonth = () => {
        setCurrentDate(currentDate.subtract(1, "month"));
    };

    const goNextMonth = () => {
        setCurrentDate(currentDate.add(1, "month"));
    };

    const handleDayClick = (dateObj) => {
        if (!dateObj) return;
        setSelectedDay(dateObj);
    };

    // 마케팅 기록 반복에 따른 채널 목록 가져오기
    // 주간, 월간, 일간 반복에 따라 해당 날짜에 표시될 채널 목록을 반환하는 함수
    const getChannelsForDay = (dateObj) => {
        if (!dateObj) return [];

        const result = [];

        records.forEach((rec) => {
            const start = dayjs(rec.start_date);
            const end = dayjs(rec.end_date);
            const repeat = rec.repeat_time || "없음";
            const channel = channelMap[rec.channel];

            if (!channel) return;
            if (dateObj.isBefore(start, "day") || dateObj.isAfter(end, "day")) return;

            switch (repeat) {
                case "매일":
                    result.push(channel);
                    break;
                case "매주":
                    if (dateObj.day() === start.day()) {
                        result.push(channel);
                    }
                    break;
                case "매월":
                    if (dateObj.date() === start.date()) {
                        result.push(channel);
                    }
                    break;
                case "없음":
                default:
                    if (dateObj.isSame(start, "day")) {
                        result.push(channel);
                    }
                    break;
            }
        });

        return [...new Set(result)];
    };

    const getRecordsForSelectedDay = () => {
        if (!selectedDay) return [];

        return records.filter((rec) => {
            const start = dayjs(rec.start_date);
            const end = dayjs(rec.end_date);
            const repeat = rec.repeat_time || "없음";

            if (selectedDay.isBefore(start, "day") || selectedDay.isAfter(end, "day")) return false;

            switch (repeat) {
                case "매일":
                    return true;
                case "매주":
                    return selectedDay.day() === start.day();
                case "매월":
                    return selectedDay.date() === start.date();
                case "없음":
                default:
                    return selectedDay.isSame(start, "day");
            }
        }).filter((rec) => rec.image_path); // image_path 있는 것만
    };


    useEffect(() => {
        setSelectedDay(dayjs()); // 또는 setSelectedDay(today);
    }, []);  // ✅ 빈 배열로 고정

    const handleHome = () => {
        if (tab === "mypage") {
            navigate("/ads/main", { state: { tab: "mypage" } })
            return;
        }
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }

    return (
        <div
            className="h-screen overflow-y-auto"
            style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none"
            }}
        >
            <style>
                {`
                    div::-webkit-scrollbar {
                        display: none;
                    }   
                `}
            </style>
            <div className="p-4">
                <div className="flex items-center justify-start pb-4 text-black">
                    <button
                        className="pr-4"
                        onClick={handleHome}
                    >
                        <X className="text-xl" />
                    </button>
                    <h1 className="text-xl font-bold">월별 마케팅 기록</h1>

                </div>


                <div className="flex justify-around pb-6 text-center text-xs text-gray-500">
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "인스타그램", recordList: records, channelType: "instagram" , tab: tab}
                        })}
                    >
                        <p className="text-base font-semibold text-black">{channelCounts.instagram}</p>
                        인스타그램
                    </div>
                    {/* <div>
                        <p className="text-base font-semibold text-black">{channelCounts.blog}</p>
                        블로그
                    </div> */}
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "네이버밴드", recordList: records, channelType: "band", tab: tab }
                        })}
                    >
                        <p className="text-base font-semibold text-black">{channelCounts.band}</p>
                        밴드
                    </div>
                    <div
                        className="cursor-pointer"
                        onClick={() => navigate("/myrecord", {
                            state: { title: "카카오톡", recordList: records, channelType: "kakao", tab: tab }
                        })}
                    >
                        <p className="text-base font-semibold text-black">{channelCounts.kakao}</p>
                        카카오톡
                    </div>
                </div>


                {/* 달력 헤더 */}
                <div className="flex items-center justify-between pb-2 px-2">
                    <button
                        className="text-sm px-2 py-1 bg-[#FF5001] text-white rounded-lg"
                        onClick={() => {
                            setCurrentDate(today);       // 달력을 오늘 날짜가 속한 달로 이동
                            setSelectedDay(today);       // 오늘 날짜 클릭 효과
                        }}
                    >
                        오늘
                    </button>

                    <div className="text-sm font-semibold flex items-center gap-6">
                        <button onClick={goPrevMonth} className="text-gray-500">❮</button>
                        <span className="text-sm">{currentDate.format("YYYY년 M월")}</span>
                        <button onClick={goNextMonth} className="text-gray-500">❯</button>
                    </div>
                </div>

                {/* 요일 헤더 */}
                <div className="grid grid-cols-7 text-center text-xs text-gray-500 pb-2">
                    {"일월화수목금토".split("").map((d) => (
                        <div key={d} className="h-6 flex items-center justify-center">{d}</div>
                    ))}
                </div>

                {/* 날짜 셀 */}
                <div className="grid grid-cols-7 text-lg border-t border-l">
                    {daysArray.map((item, idx) => {
                        const isTodayDate = item.date && item.date.isSame(today, "day");
                        const isSelected = item.date && selectedDay && item.date.isSame(selectedDay, "day");
                        const dayChannels = item.date ? getChannelsForDay(item.date) : [];

                        const displayChannels = dayChannels.slice(0, 2);
                        const hiddenCount = dayChannels.length - displayChannels.length;

                        return (
                            <div
                                key={idx}
                                className={`
            aspect-[1/1.4] border-r border-b flex flex-col items-center justify-start pt-1 cursor-pointer
            ${item.type === "empty" ? "" : isTodayDate ? "bg-[#FF5001] text-white" : isSelected ? "text-[#7864F9] font-extrabold" : "text-black"}
            `}
                                onClick={() => item.type === "current" && handleDayClick(item.date)}
                            >
                                {item.date && <span className="text-xs">{item.date.date()}</span>}

                                <div className="w-full flex flex-col gap-1 text-3xs ">
                                    {displayChannels.map((channel, i) => (
                                        <div key={i} className="flex items-center gap-1 bg-gray-100 ">
                                            <div
                                                className="w-1 h-3 rounded-sm"
                                                style={{ backgroundColor: channelColorMap[channel] || "#ccc" }}
                                            />
                                            <span className="text-black font-semibold leading-[1] whitespace-nowrap">{channel}</span>
                                        </div>
                                    ))}

                                    {hiddenCount > 0 && (
                                        <div className="text-3xs text-gray-500 pl-1 font-semibold">+{hiddenCount}</div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>


                {/* 선택된 날짜의 이미지 표시 */}
                <div className="pt-4">
                    {selectedDay && (
                        <>
                            <p className="text-sm font-semibold pb-2">
                                {selectedDay.format("YYYY년 M월 D일")} - 게시물 {getRecordsForSelectedDay().length}개
                            </p>
                            <div className="grid grid-cols-3">
                                {getRecordsForSelectedDay().map((rec, idx) => (
                                    <div key={idx} className="w-full aspect-square relative overflow-hidden">
                                        <img
                                            src={rec.image_path}
                                            alt="기록 이미지"
                                            className="w-full h-full object-cover border"
                                        />
                                        <div className="absolute bottom-1 left-1 text-center rounded pr-1 flex flex-row items-center">
                                            <img
                                                src={channelIconMap[channelMap[rec.channel]]}
                                                alt=""
                                                className="pr-1"
                                            />
                                            <span className="text-white text-sm">{titleMap[rec.title]}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyCalendar;
