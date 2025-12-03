import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Band from "../../../assets/icons/Channel/band_mini.svg";
import Blog from "../../../assets/icons/Channel/blog_mini.svg";
import Feed from "../../../assets/icons/Channel/feed_mini.svg";
import Kakao from "../../../assets/icons/Channel/kakao_mini.svg";
import { Chip } from "../../../assets/components/Chip";
// import { X } from "lucide-react";
import close from "../../../assets/icons/System/close.svg";
import { HeaderIconLR } from "../../../assets/components/HeaderGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import left from "../../../assets/icons/Chevron/left_black.svg";
import right from "../../../assets/icons/Chevron/right_black.svg";
import gridOn from "../../../assets/icons/Calendar/show_grid_default.svg";
import gridOff from "../../../assets/icons/Calendar/show_grid_disabled.svg";
import listOn from "../../../assets/icons/Calendar/show_list_default.svg";
import listOff from "../../../assets/icons/Calendar/show_list_disabled.svg";
import arrow from "../../../assets/icons/Arrow/swap.svg"
import error from "../../../assets/icons/warning/error_gray.svg"
import info from "../../../assets/icons/System/info.svg"
import Popup from "../../../assets/components/PopupGroup";
import { FillButton, Button } from "../../../assets/components/ButtonGroup";
import TokenPopup from "../../Ads/components/detailComponents/TokenPopup";

import "dayjs/locale/ko";
dayjs.locale("ko");
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const channelMap = {
    1: "카카오톡",
    2: "인스타그램",
    3: "인스타그램",
    4: "블로그",
    6: "밴드",
};

const channelIconMap = {
    카카오톡: Kakao,
    인스타그램: Feed,
    블로그: Blog,
    밴드: Band,
};

// 채널별 색상 매핑
const channelColorMap = {
    인스타그램: "#FB4897",
    블로그: "#00EE65",
    밴드: "#00EE65",
    카카오톡: "#EFD800",
};

const filterColorMap = {
    인스타그램: {
        main: channelColorMap["인스타그램"], // 점/테두리/텍스트 메인색
        bg: "rgba(214, 41, 118, 0.12)", // 선택 배경 (연한 핑크)
    },
    밴드: {
        main: channelColorMap["밴드"],
        bg: "rgba(3, 199, 90, 0.12)",
    },
    카카오톡: {
        main: channelColorMap["카카오톡"],
        bg: "rgba(239, 216, 0, 0.12)",
    },
};

const titleMap = {
    1: "매장 홍보",
    2: "상품 소개",
    3: "이벤트",
};


const EmptyState = ({ isToday = false, onCreateClick = () => { } }) => {
    return (
        <div className="flex flex-col items-center justify-center">
            <img src={error} alt="" />
            {/* 공통 문구 (사진1) */}
            <p className="pt-[20px] text-t4 text-text-default">이미지 생성 내역이 없어요</p>

            {/* 오늘일 때만 사진2처럼 추가 문구 + 버튼 */}
            {isToday && (
                <>
                    <p className="pt-[4px] text-b2 text-text-subtler">
                        AI가 추천하는 이미지를 생성해보세요
                    </p>
                    <div className="pt-[16px] w-[239px]">
                        <Button
                            type="fill"
                            onClick={onCreateClick}
                            size="sm"
                            className="text-b2"
                        >
                            AI 자동 이미지 생성하기
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};

const MyCalendar = () => {
    const navigate = useNavigate();
    const userId = localStorage.getItem("user_id");
    const location = useLocation();
    const storeBusinessNumber = location.state.store_business_number;
    const tab = location.state.tab;
    const appData = location.state?.data;

    const [channelFilter, setChannelFilter] = useState("all"); // "all" | "인스타그램" | "블로그" | "카카오톡" | "밴드"

    const { headerRef, headerSpace } = useFixedLayout();
    const [open, setOpen] = React.useState(false);
    const [tokenAll, setTokenAll] = useState(0);
    const [showTokenModal, setShowTokenModal] = useState(false);
    console.log(tokenAll)

    // useEffect(() => {
    //     const updateSpace = () => {
    //         if (headerRef.current) {
    //             setHeaderSpace(headerRef.current.offsetHeight);
    //         }
    //     };

    //     updateSpace();
    //     window.addEventListener("resize", updateSpace);
    //     return () => window.removeEventListener("resize", updateSpace);
    // }, []);

    const [records, setRecords] = useState([]);
    // const [channelCounts, setChannelCounts] = useState({
    //     kakao: 0,
    //     instagram: 0,
    //     blog: 0,
    //     band: 0,
    // });

    const today = dayjs();
    const [currentDate, setCurrentDate] = useState(today);
    const [selectedDay, setSelectedDay] = useState(null);

    // 일 / 월 보기 모드
    const [viewMode, setViewMode] = useState("day"); // "day" | "month"
    // 이미지 영역 레이아웃 모드 (그리드 / 리스트)
    const [layoutMode, setLayoutMode] = useState("grid"); // "grid" | "list"
    // 정렬 모드: 최신순(desc) / 오래된 순(asc)
    const [sortOrder, setSortOrder] = useState("desc"); // "desc" | "asc"

    const isSelectedDayToday =
        selectedDay && selectedDay.isSame(dayjs(), "day");

    const isCurrentMonthToday = currentDate.isSame(dayjs(), "month");

    const onCreate = () => {
        // 토큰 없으면 팝업만 띄우고 종료
        if (tokenAll <= 0) {
            setShowTokenModal(true);
            return;
        }

        // 토큰 있으면 자동 생성 페이지로 이동
        // navigate(`/auto/marketing/prompt/loading`, {
        navigate(`/manual/marketing/ai`, {
            state: { data: appData },
        });
    };

    // 최초 한번: 전체 기록 가져오기
    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/info`,
                    { userId },
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                const rawRecords = response.data.record || [];
                const normalized = Array.isArray(rawRecords)
                    ? rawRecords
                    : [rawRecords];
                setRecords(normalized);
                setTokenAll(response.data.ticket_info.token_amount || 0)
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };
        sendGenerateRequest();
    }, [userId]);

    // 날짜 파싱 유틸 (최신순 정렬)
    const parseDate = (v) => {
        if (!v) return null;
        const d = new Date(v);
        return Number.isNaN(d.getTime()) ? null : d;
    };

    const dateFromImagePath = (path) => {
        if (!path) return null;
        const m = path.match(/_(\d{14})\./); // e.g. ..._20251120073232.png
        if (!m) return null;
        const s = m[1];
        const d = new Date(
            Number(s.slice(0, 4)),
            Number(s.slice(4, 6)) - 1,
            Number(s.slice(6, 8)),
            Number(s.slice(8, 10)),
            Number(s.slice(10, 12)),
            Number(s.slice(12, 14))
        );
        return Number.isNaN(d.getTime()) ? null : d;
    };

    const pickDate = (r) =>
        parseDate(r.created_at) ||
        parseDate(r.updated_at) ||
        dateFromImagePath(r.image_path) ||
        parseDate(r.end_date) ||
        parseDate(r.start_date) ||
        new Date(0);

    // 정렬 방향에 따라 정렬
    const sortByOrder = (a, b) => {
        return sortOrder === "desc"
            ? pickDate(b) - pickDate(a) // 최신순 (기존)
            : pickDate(a) - pickDate(b); // 오래된 순
    };

    const toggleSortOrder = () => {
        setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    };
    const sortLabel = sortOrder === "desc" ? "최신순" : "오래된 순";

    // 🔹 현재 달에 해당하는 기록으로 채널 카운트 계산
    // useEffect(() => {
    //     const filteredRecords = records.filter((rec) => {
    //         const start = dayjs(rec.start_date);
    //         const end = dayjs(rec.end_date);

    //         if (!start.isValid() || !end.isValid()) return false;

    //         return (
    //             start.isSameOrBefore(currentDate.endOf("month"), "day") &&
    //             end.isSameOrAfter(currentDate.startOf("month"), "day")
    //         );
    //     });

    //     const counts = { kakao: 0, instagram: 0, band: 0 };

    //     filteredRecords.forEach((rec) => {
    //         switch (rec.channel) {
    //             case 1:
    //                 counts.kakao += 1;
    //                 break;
    //             case 2:
    //             case 3:
    //                 counts.instagram += 1;
    //                 break;
    //             case 6:
    //                 counts.band += 1;
    //                 break;
    //             default:
    //                 break;
    //         }
    //     });

    //     setChannelCounts(counts);
    // }, [currentDate, records]);

    const daysArray = [];

    const monthStart = currentDate.startOf("month");
    const dayOffset = monthStart.day(); // 1일의 요일 (0~6)
    const dayCount = currentDate.daysInMonth(); // 이번 달 총 날짜 수

    // ✅ 6주 필요한 달인지 계산
    const needsSixWeeks = dayOffset + dayCount > 35;
    const totalSlots = needsSixWeeks ? 42 : 35;

    // 1) 시작 전 빈칸
    for (let i = 0; i < dayOffset; i++) {
        daysArray.push({ date: null, type: "empty" });
    }

    // 2) 이번 달 날짜
    for (let i = 0; i < dayCount; i++) {
        daysArray.push({
            date: monthStart.add(i, "day"),
            type: "current",
        });
    }

    // 3) 나머지 빈칸 채우기 (5주 or 6주)
    while (daysArray.length < totalSlots) {
        daysArray.push({ date: null, type: "empty" });
    }

    const goPrevMonth = () => {
        setCurrentDate((prev) => prev.subtract(1, "month"));
        setChannelFilter("all");
    };

    const goNextMonth = () => {
        setCurrentDate((prev) => prev.add(1, "month"));
        setChannelFilter("all");
    };

    const handleDayClick = (dateObj) => {
        if (!dateObj) return;
        setSelectedDay(dateObj);
        setChannelFilter("all");
    };

    // 🔹 특정 날짜에 표시할 채널 목록 (기존 로직 유지)
    const getChannelsForDay = (dateObj) => {
        if (!dateObj) return [];

        const result = [];

        records.forEach((rec) => {
            const start = dayjs(rec.start_date);
            const end = dayjs(rec.end_date);
            const repeat = rec.repeat_time || "없음";
            const channel = channelMap[rec.channel];

            if (!channel) return;
            if (dateObj.isBefore(start, "day") || dateObj.isAfter(end, "day"))
                return;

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

    // 🔹 일별 모드에서 선택된 날짜의 기록
    const getRecordsForSelectedDay = () => {
        if (!selectedDay) return [];

        return records
            .filter((rec) => {
                const start = dayjs(rec.start_date);
                const end = dayjs(rec.end_date);
                const repeat = rec.repeat_time || "없음";

                if (
                    selectedDay.isBefore(start, "day") ||
                    selectedDay.isAfter(end, "day")
                )
                    return false;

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
            })
            .filter((rec) => rec.image_path)
            .sort(sortByOrder);
    };

    // 🔹 월별 모드에서 현재 월에 해당하는 모든 기록
    const getRecordsForCurrentMonth = () => {
        const monthStart = currentDate.startOf("month");
        const monthEnd = currentDate.endOf("month");

        return records
            .filter((rec) => {
                const start = dayjs(rec.start_date);
                const end = dayjs(rec.end_date);

                if (!start.isValid() || !end.isValid()) return false;

                // 기간이 이 달과 겹치는지 체크
                if (
                    end.isBefore(monthStart, "day") ||
                    start.isAfter(monthEnd, "day")
                ) {
                    return false;
                }

                return !!rec.image_path;
            })
            .sort(sortByOrder);
    };

    useEffect(() => {
        setSelectedDay(dayjs());
        setChannelFilter("all");
    }, []);

    const handleHome = () => {
        if (tab === "mypage") {
            navigate("/ads/main", { state: { tab: "mypage" } });
            return;
        }
        navigate("/ads/main", { state: { storeBusinessNumber } });
    };

    const monthRecords = getRecordsForCurrentMonth();
    const dayRecords = getRecordsForSelectedDay();

    const getChannelCountsForList = (list) => {
        const counts = { kakao: 0, instagram: 0, band: 0 };

        list.forEach((rec) => {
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

        return counts;
    };

    const dayChannelCounts = getChannelCountsForList(dayRecords);
    const monthChannelCounts = getChannelCountsForList(monthRecords);

    // 🔹 화면 모드에 따라 사용할 카운트 (day면 그날, month면 그달)
    const viewChannelCounts =
        viewMode === "day" ? dayChannelCounts : monthChannelCounts;
    const totalCount =
        viewMode === "day" ? dayRecords.length : monthRecords.length;

    const applyChannelFilter = (list) =>
        list.filter((rec) => {
            if (channelFilter === "all") return true;
            const chName = channelMap[rec.channel];
            if (channelFilter === "인스타그램") return chName === "인스타그램";
            if (channelFilter === "밴드") return chName === "밴드";
            if (channelFilter === "카카오톡") return chName === "카카오톡";

            return true;
            // return chName === channelFilter;
        });

    const filteredDayRecords = applyChannelFilter(dayRecords);
    const filteredMonthRecords = applyChannelFilter(monthRecords);

    return (
        <div
            className="h-screen overflow-y-auto"
            style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
            }}
        >
            <style>
                {`
          div::-webkit-scrollbar {
            display: none;
          }   
        `}
            </style>
            <div className="bg-bg-white-subtle">
                <div
                    ref={headerRef}
                    className="fixed top-0 left-0 right-0 z-10"
                >
                    <HeaderIconLR
                        title="마케팅 기록"
                        leftIcon={close}
                        onLeftClick={handleHome}
                        className="bg-bg-white-subtle"
                        rightIcon={info}
                        onRightClick={() => setOpen(true)}
                    />
                    <Popup
                        isOpen={open}
                        onClose={() => setOpen(false)}
                        title="마케팅 기록"
                        subtitle={
                            "마케팅 기록은 전체 활동을 확인할 수 있으나, 이미지 썸네일 내역은 최근 3개월까지만 조회할 수 있습니다."
                        }

                        renderButtons={
                            <>
                                <FillButton onClick={() => setOpen(false)}>확인</FillButton>
                            </>
                        }
                    />
                </div>

                <div
                    className="w-full overflow-auto scrollbar-none"
                    style={{ paddingTop: headerSpace }}
                >

                    {/* 🔹 상단 채널 카운트 */}
                    {/* <div className="flex justify-around pb-6 text-center text-xs text-gray-500">
                    <div
                        className="cursor-pointer"
                        onClick={() =>
                            navigate("/myrecord", {
                                state: {
                                    title: "인스타그램",
                                    recordList: records,
                                    channelType: "instagram",
                                    tab: tab,
                                },
                            })
                        }
                    >
                        <p className="text-base font-semibold text-black">
                            {channelCounts.instagram}
                        </p>
                        인스타그램
                    </div>

                    <div
                        className="cursor-pointer"
                        onClick={() =>
                            navigate("/myrecord", {
                                state: {
                                    title: "네이버밴드",
                                    recordList: records,
                                    channelType: "band",
                                    tab: tab,
                                },
                            })
                        }
                    >
                        <p className="text-base font-semibold text-black">
                            {channelCounts.band}
                        </p>
                        밴드
                    </div>

                    <div
                        className="cursor-pointer"
                        onClick={() =>
                            navigate("/myrecord", {
                                state: {
                                    title: "카카오톡",
                                    recordList: records,
                                    channelType: "kakao",
                                    tab: tab,
                                },
                            })
                        }
                    >
                        <p className="text-base font-semibold text-black">
                            {channelCounts.kakao}
                        </p>
                        카카오톡
                    </div>
                </div> */}

                    {/* 🔹 일 / 월 토글 */}
                    <div className="flex items-center justify-center">
                        <div className="inline-flex items-center rounded-full bg-surface-light-white border p-[4px]">
                            <button
                                className={`px-[12px] py-[4px] rounded-full text-t4 leading-none transition w-[80px]
                    ${viewMode === "day"
                                        ? "bg-surface-light-primary-light text-text-primary"
                                        : "bg-transparent text-text-disabled text-b1"
                                    }
                `}
                                onClick={() => {
                                    setViewMode("day");
                                    setChannelFilter("all");
                                }}
                            >
                                일
                            </button>
                            <button
                                className={`px-[12px] py-[4px] rounded-full text-t4 leading-none transition w-[80px]
                    ${viewMode === "month"
                                        ? "bg-surface-light-primary-light text-text-primary"
                                        : "bg-transparent text-text-disabled text-b1"
                                    }
                `}
                                onClick={() => {
                                    setViewMode("month");
                                    setChannelFilter("all");
                                }}
                            >
                                월
                            </button>
                        </div>
                    </div>

                    <div className="px-[16px] pt-[8px] pb-[16px]">
                        <div className="rounded-[24px] bg-surface-light-white border border-border-subtle px-[4px] pt-[12px] pb-[16px]">
                            {/* 달력 헤더 */}
                            <div className="flex items-center justify-between px-[8px]">
                                <div className="flex items-center gap-[8px]">
                                    <button onClick={goPrevMonth}>
                                        <img src={left} alt="헤더 왼쪽" />
                                    </button>
                                    <span className="text-t3 w-[120px] text-center">
                                        {currentDate.format("YYYY년 M월")}
                                    </span>
                                    <button onClick={goNextMonth}>
                                        <img src={right} alt="헤더 오른쪽" />
                                    </button>
                                </div>

                                <Chip
                                    chip="c"
                                    status="default"
                                    label="오늘"
                                    onClick={() => {
                                        setCurrentDate(today);
                                        setSelectedDay(today);
                                        setViewMode("day"); // 🔹 '오늘' 누르면 일 단위 모드로 복귀하게 처리
                                        setChannelFilter("all");
                                    }}
                                />
                            </div>

                            {/* 요일 헤더 */}
                            <div className="grid grid-cols-7 text-center text-b2 text-text-subtle pb-[4px] pt-[20px]">
                                {"일월화수목금토".split("").map((d) => (
                                    <div
                                        key={d}
                                        className="h-6 flex items-center justify-center"
                                    >
                                        {d}
                                    </div>
                                ))}
                            </div>

                            {/* 날짜 셀 */}
                            <div className="grid grid-cols-7 text-c3 text-text-default">
                                {daysArray.map((item, idx) => {
                                    const isSelected =
                                        viewMode === "day" &&
                                        item.date &&
                                        selectedDay &&
                                        item.date.isSame(selectedDay, "day");

                                    const dayChannels = item.date
                                        ? getChannelsForDay(item.date)
                                        : [];
                                    const displayChannels = dayChannels;
                                    if (item.type === "empty") {
                                        return <div key={idx} className="" />;
                                    }
                                    // const displayChannels = dayChannels.slice(0, 2);
                                    // const hiddenCount =
                                    //     dayChannels.length - displayChannels.length;

                                    return (
                                        <div
                                            key={idx}
                                            className="flex flex-col items-center justify-start pt-[12px] pb-[4px] cursor-pointer"
                                            onClick={() =>
                                                viewMode === "day" &&
                                                item.type === "current" &&
                                                handleDayClick(item.date)
                                            }
                                        >
                                            {/* 🔵 날짜 동그라미 */}
                                            <div
                                                className={`w-[32px] h-[32px] rounded-full flex items-center justify-center
                                                ${isSelected
                                                        ? "bg-surface-light-primary text-text-inverse"
                                                        : "bg-surface-light-subtle text-text-default"
                                                    }`}
                                            >
                                                {item.date && (
                                                    <span className="text-c3">
                                                        {item.date.date()}
                                                    </span>
                                                )}
                                            </div>
                                            {/* {item.date && (
                                            <span className="text-c3">
                                                {item.date.date()}
                                            </span>
                                        )} */}

                                            {/* <div className="w-full flex flex-col gap-1 text-3xs "> */}
                                            {/* 🔴🟢🟡 채널 점 (가로) */}
                                            <div className="mt-[4px] flex items-center justify-center gap-[4px]">
                                                {displayChannels.map(
                                                    (channel, i) => (
                                                        <span
                                                            key={i}
                                                            className="w-[4px] h-[4px] rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    channelColorMap[
                                                                    channel
                                                                    ] || "#ccc",
                                                            }}
                                                        />
                                                    )
                                                )}
                                                {/* {hiddenCount > 0 && (
                                                <div className="text-3xs text-gray-500 pl-1 font-semibold">
                                                    +{hiddenCount}
                                                </div>
                                            )} */}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* 🔹 선택된 날짜 / 월별 이미지 영역 */}
                    <div className="bg-surface-light-white px-[16px] py-[16px]">
                        <div className="flex gap-2 pb-[20px] overflow-x-auto">
                            {/* 전체 버튼 */}
                            <button
                                type="button"
                                onClick={() => setChannelFilter("all")}
                                className={`flex items-center rounded-full px-4 py-2 border text-c1 whitespace-nowrap shrink-0
                                ${channelFilter === "all"
                                        ? "bg-surface-light-primary-light border-border-primary text-text-primary"
                                        : "bg-surface-light-white border-border-default text-text-subtler text-c2"
                                    }
                            `}
                            >
                                전체<span className="pl-[6px]">{totalCount}</span>
                            </button>

                            {[
                                // { key: "all", label: "전체" },
                                {
                                    key: "인스타그램",
                                    label: "인스타그램",
                                    count: viewChannelCounts.instagram,
                                },
                                {
                                    key: "카카오톡",
                                    label: "카카오톡",
                                    count: viewChannelCounts.kakao,
                                },
                                {
                                    key: "밴드",
                                    label: "밴드",
                                    count: viewChannelCounts.band,
                                },
                            ].map((opt) => {
                                const hasPosts = opt.count > 0; // num > 0 ?
                                const isActive = channelFilter === opt.key; // 현재 선택된 채널?
                                const colors = filterColorMap[opt.key] || {};
                                const mainColor = colors.main; // fallback
                                const activeBg =
                                    colors.bg || "rgba(209, 213, 219, 0.16)";
                                const dotColor = mainColor;

                                // 상태별 스타일 계산
                                const baseClass =
                                    "flex items-center justify-between rounded-full px-[12px] py-[8px] border text-c1 whitespace-nowrap shrink-0";

                                const stateClass = !hasPosts
                                    ? "bg-surface-light-white border-border-subtle text-text-disabled text-c2"
                                    : isActive
                                        ? "border-[transparent] text-text-primary" // 색은 style 쪽 mainColor 사용
                                        : "bg-surface-light-white border-border-default text-text-subtler text-c2";

                                return (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        disabled={!hasPosts} // 게시물 없으면 선택 불가 (사진3)
                                        onClick={() => {
                                            if (!hasPosts) return;
                                            setChannelFilter(opt.key);
                                        }}
                                        className={`${baseClass} ${stateClass}`}
                                        style={{
                                            // active일 때만 연한 컬러 배경 / 테두리 hex 사용
                                            backgroundColor:
                                                hasPosts && isActive
                                                    ? activeBg
                                                    : undefined,
                                            borderColor:
                                                hasPosts && isActive
                                                    ? mainColor
                                                    : undefined,
                                            color:
                                                hasPosts && isActive
                                                    ? mainColor
                                                    : undefined, // ✅ 여기서 mainColor로 통일
                                            opacity: hasPosts ? 1 : 0.7,
                                            cursor: hasPosts
                                                ? "pointer"
                                                : "default",
                                        }}
                                    >
                                        <div className="flex items-center gap-[6px]">
                                            {/* 점 or 체크 */}
                                            {hasPosts && isActive ? (
                                                // ✅ 게시물 있음 + 선택 (사진2)
                                                <span
                                                    style={{ color: mainColor }}
                                                    className="text-base leading-none"
                                                >
                                                    ✓
                                                </span>
                                            ) : (
                                                // ● 기본 점 (사진1, 사진3)
                                                <span
                                                    className="w-[4px] h-[4px] rounded-full"
                                                    style={{
                                                        backgroundColor: dotColor,
                                                    }}
                                                />
                                            )}

                                            <span>{opt.label}</span>
                                        </div>

                                        {/* num 표시 */}
                                        <span className="pl-[6px] text-c2">
                                            {opt.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {viewMode === "day" ? (
                            selectedDay && (
                                <>
                                    <div className="flex items-center justify-between pb-[16px]">
                                        <p className="text-t3 pb-[4px]">
                                            {selectedDay.format("YYYY년 M월 D일")}
                                            {/* 게시물 {filteredDayRecords.length}개 */}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={toggleSortOrder}
                                            className="flex items-center text-b1 text-text-subtler"
                                        >
                                            <span>{sortLabel}</span>
                                            <img src={arrow} alt="정렬 변경" />
                                        </button>
                                    </div>

                                    <div className="flex justify-end items-center gap-[8px] pb-[8px]">
                                        <div className="flex items-center gap-[8px]">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setLayoutMode("grid")
                                                }
                                                className="flex items-center justify-center"
                                            >
                                                <img
                                                    src={
                                                        layoutMode === "grid"
                                                            ? gridOn
                                                            : gridOff
                                                    }
                                                    alt="그리드 보기"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setLayoutMode("list")
                                                }
                                                className="flex items-center justify-center"
                                            >
                                                <img
                                                    src={
                                                        layoutMode === "list"
                                                            ? listOn
                                                            : listOff
                                                    }
                                                    alt="리스트 보기"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                    {filteredDayRecords.length === 0 ? (
                                        <EmptyState
                                            isToday={isSelectedDayToday}
                                            onCreateClick={onCreate}
                                        />
                                    ) : layoutMode === "grid" ? (
                                        // 🔹 기존 그리드 3열
                                        <div className="grid grid-cols-3 gap-[8px]">
                                            {filteredDayRecords.map((rec, idx) => (
                                                <div
                                                    key={`${rec.id || idx}`}
                                                    className="w-full aspect-square relative overflow-hidden rounded-[8px] cursor-pointer"
                                                    onClick={() =>
                                                        navigate("/mycalendar/detail", {
                                                            state: { record: rec, from: "calendar", tab, storeBusinessNumber },
                                                        })
                                                    }
                                                >
                                                    <img
                                                        src={rec.image_path}
                                                        alt="기록 이미지"
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute bottom-1 left-1 text-center rounded pr-1 flex flex-row items-center">
                                                        <img
                                                            src={
                                                                channelIconMap[
                                                                channelMap[
                                                                rec.channel
                                                                ]
                                                                ]
                                                            }
                                                            alt=""
                                                            className="pr-1"
                                                        />
                                                        <span className="text-white text-c2">
                                                            {titleMap[rec.title]}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        // 🔹 리스트 카드 형태
                                        <div className="flex flex-col gap-[12px]">
                                            {filteredDayRecords.map((rec, idx) => (
                                                <div
                                                    key={`${rec.id || idx}`}
                                                    className="rounded-[12px] bg-surface-light-subtle border border-border-subtle p-[16px] text-center"
                                                    onClick={() =>
                                                        navigate("/mycalendar/detail", {
                                                            state: { record: rec, from: "calendar", tab, storeBusinessNumber },
                                                        })
                                                    }
                                                >
                                                    {/* 채널 + 제목 라인 */}
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-[4px]">
                                                            <img
                                                                src={
                                                                    channelIconMap[
                                                                    channelMap[
                                                                    rec
                                                                        .channel
                                                                    ]
                                                                    ]
                                                                }
                                                                alt=""
                                                                className="w-[24px] h-[24px]"
                                                            />
                                                            <span className="text-t4 text-text-subtler">
                                                                {
                                                                    titleMap[
                                                                    rec
                                                                        .title
                                                                    ]
                                                                }
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="pt-[24px] pb-[16px] overflow-hidden text-center flex items-center justify-center">
                                                        <img
                                                            src={rec.image_path}
                                                            alt="기록 이미지"
                                                            className={`object-cover ${[1, 2].includes(rec.channel) ? "w-[180px] rounded-[12px]"
                                                                : [3, 6].includes(rec.channel) ? "w-[200px] rounded-[16px]" : ""}`}
                                                        />
                                                    </div>
                                                    <div className="flex-1 flex flex-col gap-[4px]">
                                                        <p className="text-c2 text-text-subtler pt-[16px] text-left">
                                                            {rec.insta_copyright}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )
                        ) : (
                            <>
                                {/* 월 헤더 + grid / list 아이콘 */}
                                <div className="flex items-center justify-between pb-[16px]">
                                    <p className="text-t3 pb-[4px]">
                                        {currentDate.format("YYYY년 M월")}
                                        {/* - 게시물{" "} */}
                                        {/* {monthRecords.length}개 */}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={toggleSortOrder}
                                        className="flex items-center text-b1 text-text-subtler"
                                    >
                                        <span>{sortLabel}</span>
                                        <img src={arrow} alt="정렬 변경" />
                                    </button>
                                </div>
                                <div className="flex justify-end items-center gap-[8px] pb-[8px]">
                                    <div className="flex items-center gap-[8px]">
                                        {/* GRID 버튼 */}
                                        <button
                                            type="button"
                                            onClick={() => setLayoutMode("grid")}
                                            className="flex items-center justify-center"
                                        >
                                            <img
                                                src={
                                                    layoutMode === "grid"
                                                        ? gridOn
                                                        : gridOff
                                                }
                                                alt="그리드 보기"
                                            />
                                        </button>

                                        {/* LIST 버튼 */}
                                        <button
                                            type="button"
                                            onClick={() => setLayoutMode("list")}
                                            className="flex items-center justify-center"
                                        >
                                            <img
                                                src={
                                                    layoutMode === "list"
                                                        ? listOn
                                                        : listOff
                                                }
                                                alt="리스트 보기"
                                            />
                                        </button>
                                    </div>
                                </div>
                                {filteredMonthRecords.length === 0 ? (
                                    <EmptyState
                                        isToday={isCurrentMonthToday}
                                        onCreateClick={onCreate}
                                    />
                                ) : layoutMode === "grid" ? (
                                    /* 🔹 월 전체 그리드 3열 */
                                    <div className="grid grid-cols-3 gap-[8px] pb-[16px]">
                                        {filteredMonthRecords.map((rec, idx) => (
                                            <div
                                                key={`${rec.id || idx}`}
                                                className="w-full aspect-square relative overflow-hidden rounded-[8px] cursor-pointer"
                                                onClick={() =>
                                                    navigate("/mycalendar/detail", {
                                                        state: { record: rec, from: "calendar", tab, storeBusinessNumber },
                                                    })
                                                }
                                            >
                                                <img
                                                    src={rec.image_path}
                                                    alt="기록 이미지"
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute bottom-1 left-1 text-center rounded pr-1 flex flex-row items-center">
                                                    <img
                                                        src={
                                                            channelIconMap[
                                                            channelMap[
                                                            rec.channel
                                                            ]
                                                            ]
                                                        }
                                                        alt=""
                                                        className="pr-1"
                                                    />
                                                    <span className="text-white text-c2">
                                                        {titleMap[rec.title]}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    /* 🔹 월 전체 리스트 카드 */
                                    <div className="flex flex-col gap-[12px]">
                                        {filteredMonthRecords.map((rec, idx) => (
                                            <div
                                                key={`${rec.id || idx}`}
                                                className="rounded-[12px] bg-surface-light-subtle border border-border-subtle p-[16px] text-center"
                                                onClick={() =>
                                                    navigate("/mycalendar/detail", {
                                                        state: { record: rec, from: "calendar", tab, storeBusinessNumber },
                                                    })
                                                }
                                            >
                                                {/* 채널 + 제목 라인 */}
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-[4px]">
                                                        <img
                                                            src={
                                                                channelIconMap[
                                                                channelMap[
                                                                rec
                                                                    .channel
                                                                ]
                                                                ]
                                                            }
                                                            alt=""
                                                            className="w-[24px] h-[24px]"
                                                        />
                                                        <span className="text-t4 text-text-subtler">
                                                            {
                                                                titleMap[
                                                                rec
                                                                    .title
                                                                ]
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="pt-[24px] pb-[16px] overflow-hidden text-center flex items-center justify-center">
                                                    <img
                                                        src={rec.image_path}
                                                        alt="기록 이미지"
                                                        className={`object-cover ${[1, 2].includes(rec.channel) ? "w-[180px] rounded-[12px]"
                                                            : [3, 6].includes(rec.channel) ? "w-[200px] rounded-[16px]" : ""}`}
                                                    />
                                                </div>
                                                <div className="flex-1 flex flex-col gap-[4px]">
                                                    <p className="text-c2 text-text-subtler pt-[16px] text-left">
                                                        {rec.insta_copyright}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* 토큰 팝업 */}
            <TokenPopup
                isOpen={showTokenModal}
                onClose={() => setShowTokenModal(false)}
                origin="myCalendar"
            />
        </div>
    );
};

export default MyCalendar;
