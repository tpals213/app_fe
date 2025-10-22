// components/AdReservationSheetContent.jsx
import React, { useState, useEffect } from "react";
// import AI from "../../../../assets/image/icon/star_icon.png"
import "react-datepicker/dist/react-datepicker.css";
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import axios from "axios";


const AdReservationSheetContent = ({ onClose, mode = "create", initialData = null, onCreated, onDeleted, onUpdated }) => {

    const [repeatCycle, setRepeatCycle] = useState("daily");
    const [repeatCount, setRepeatCount] = useState(0);

    const [start, setStart] = useState(null);
    const [end, setEnd] = useState(null);
    const [selectStep, setSelectStep] = useState(0);
    const [openSheet, setOpenSheet] = useState(false); // 바텀시트 상태
    const [openMonthlyOptionSheet, setOpenMonthlyOptionSheet] = useState(false);

    const [selectedWeekdays, setSelectedWeekdays] = useState([]); // ["화", "목"]
    const [selectedDates, setSelectedDates] = useState([]); // [3, 15]
    const [timeSelections, setTimeSelections] = useState([]);
    const [repeatTime, setRepeatTime] = useState("")
    const [tempRange, setTempRange] = useState({ from: null, to: null });
    const [init, setInit] = useState(false)

    
    const hasAllRequired = () => {
        if (!start || !end) return false;
        if (!repeatCycle) return false;

        const rc = Number(repeatCount);
        if (!rc || rc < 1) return false;

        if (repeatCycle === "daily") {
            const arr = timeSelections.slice(0, rc);
            if (arr.length < rc) return false;
            if (arr.some((t) => !t)) return false;
        } else if (repeatCycle === "weekly") {
            if (selectedWeekdays.length !== rc) return false;
            if (!repeatTime) return false;
        } else if (repeatCycle === "monthly") {
            if (selectedDates.length !== rc) return false;
            if (!repeatTime) return false;
        }

        return true;
    };

    useEffect(() => {
        if (mode === "edit" && initialData) {
            setRepeatCycle(initialData.repeat_type);
            setRepeatCount(initialData.repeat_count);
            setStart(new Date(initialData.start_date));
            setEnd(new Date(initialData.end_date));

            if (initialData.repeat_type === "daily") {
                setTimeSelections(initialData.upload_times);
            } else {
                setRepeatTime(initialData.upload_times?.[0] || "");
            }

            if (initialData.weekly_days) {
                const koreanMap = {
                    "Mon": "월", "Tue": "화", "Wed": "수", "Thu": "목", "Fri": "금", "Sat": "토", "Sun": "일"
                };
                setSelectedWeekdays(initialData.weekly_days.map(eng => koreanMap[eng]));
            }

            if (initialData.monthly_days) {
                setSelectedDates(initialData.monthly_days);
            }

            setInit(true)
        }
    }, [mode, initialData]);


    // repeatCount 또는 repeatCycle 바뀔 때 timeSelections 길이 보정
    useEffect(() => {
        if (!init || (repeatCycle !== "daily")) return;
        setTimeSelections(prev => {
            const next = prev.slice(0, repeatCount);   // ✅ 초과분 제거
            while (next.length < repeatCount) next.push(""); // 부족분 빈값 채우기(선택사항)
            return next;
        });
    }, [repeatCount, repeatCycle, init]);

    // 파일 상단 컴포넌트 내부
    const openOptionSheetFresh = () => {
        if (repeatCycle === "weekly") {
            setSelectedWeekdays([]);  // 요일 초기화
        } else if (repeatCycle === "monthly") {
            setSelectedDates([]);     // 날짜 초기화 (문자열/Date 배열 모두 빈배열이면 OK)
        }
        setOpenMonthlyOptionSheet(true);
    };


    const onDeleteReserve = async () => {
        const payload = { reserve_id: initialData.reserve_id };

        try {
            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/delete`,
                payload,
                { headers: { 'Content-Type': 'application/json' } }
            );

            alert("예약이 삭제되었습니다.");  // ✅ 메시지 수정
            if (onDeleted) {
                onDeleted(initialData.reserve_id); // ✅ 부모 리스트 갱신
            }
            onClose();
        } catch (err) {
            console.error("예약 삭제 실패:", err);
            alert("예약 삭제에 실패했습니다.");
        }
    };


    const buildUploadTimes = () => {
        if (repeatCycle === "daily") {
            // ✅ 화면에 보이는 개수만, 빈값 제거
            return timeSelections.slice(0, repeatCount).filter(Boolean);
        }
        return [repeatTime]; // weekly/monthly
    };

    const onUpdateReserve = async () => {
        if (!hasAllRequired()) { alert("모든 값을 입력해주세요."); return; }
        // 수정 처리 코드
        const koreanToEnglishDayMap = {
            "월": "Mon",
            "화": "Tue",
            "수": "Wed",
            "목": "Thu",
            "금": "Fri",
            "토": "Sat",
            "일": "Sun"
        };

        const englishWeekdays = selectedWeekdays.map(day => koreanToEnglishDayMap[day]);

        const payload = {
            reserve_id: initialData.reserve_id,
            user_id: localStorage.getItem("user_id"),
            start_date: formatDateLocal(start),  // ✅ 수정
            end_date: formatDateLocal(end),      // ✅ 수정
            repeat_type: repeatCycle,
            repeat_count: repeatCount,
            upload_times: buildUploadTimes(),
            weekly_days: repeatCycle === "weekly" ? englishWeekdays : null,
            monthly_days: repeatCycle === "monthly" ? selectedDates : null
        };
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/update`,
                payload,
                {
                    headers: { 'Content-Type': 'application/json' },
                }
            );

            alert("예약이 수정되었습니다.");
            const updatedItem = response.data;
            if (onUpdated) {
                const parsedItem = {
                    ...updatedItem,
                    upload_times: typeof updatedItem.upload_times === "string" ? JSON.parse(updatedItem.upload_times) : updatedItem.upload_times,
                    weekly_days: typeof updatedItem.weekly_days === "string" ? JSON.parse(updatedItem.weekly_days) : updatedItem.weekly_days,
                    monthly_days: typeof updatedItem.monthly_days === "string" ? JSON.parse(updatedItem.monthly_days) : updatedItem.monthly_days,
                };
                onUpdated(parsedItem);
            }
            onClose(); // 저장 후 바텀시트 닫기
        } catch (err) {
            console.error("예약 수정 실패:", err);
            alert("예약 수정에 실패했습니다.");
        }
    };


    const onSaveReserve = async () => {
        // if (!start || !end || !repeatCycle || !repeatCount) {
        if (!hasAllRequired()) {
            alert("모든 예약 정보를 입력해주세요.");
            return;
        }
        const koreanToEnglishDayMap = {
            "월": "Mon",
            "화": "Tue",
            "수": "Wed",
            "목": "Thu",
            "금": "Fri",
            "토": "Sat",
            "일": "Sun"
        };

        const englishWeekdays = selectedWeekdays.map(day => koreanToEnglishDayMap[day]);

        const payload = {
            user_id: localStorage.getItem("user_id"),
            start_date: formatDateLocal(start),  // ✅ 수정
            end_date: formatDateLocal(end),      // ✅ 수정
            repeat_type: repeatCycle,
            repeat_count: repeatCount,
            upload_times: buildUploadTimes(),
            weekly_days: repeatCycle === "weekly" ? englishWeekdays : null,
            monthly_days: repeatCycle === "monthly" ? selectedDates : null
        };
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/reserve/insert`,
                payload,
                {
                    headers: { 'Content-Type': 'application/json' },
                }
            );

            alert("예약이 저장되었습니다.");
            const newItem = response.data;
            if (onCreated) {
                const parsedItem = {
                    ...newItem,
                    upload_times: typeof newItem.upload_times === "string" ? JSON.parse(newItem.upload_times) : newItem.upload_times,
                    weekly_days: typeof newItem.weekly_days === "string" ? JSON.parse(newItem.weekly_days) : newItem.weekly_days,
                    monthly_days: typeof newItem.monthly_days === "string" ? JSON.parse(newItem.monthly_days) : newItem.monthly_days,
                };
                onCreated(parsedItem);
            }
            onClose(); // 저장 후 바텀시트 닫기
        } catch (err) {
            console.error("예약 저장 실패:", err);
            alert("예약 저장에 실패했습니다.");
        }
    };


    const formatDateLocal = (date) => {
        const year = date.getFullYear();
        const month = `${date.getMonth() + 1}`.padStart(2, "0");
        const day = `${date.getDate()}`.padStart(2, "0");
        return `${year}-${month}-${day}`;
    };



    /** 유틸: Date -> "YYYY-MM-DD" (로컬 기준, toISOString 대신 사용) */
    const formatDate = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
    };

    /** 유틸: "YYYY-MM-DD" -> Date (타임존 안전하게 생성) */
    const parseIsoDate = (iso) => {
        const [y, m, d] = iso.split("-");
        return new Date(Number(y), Number(m) - 1, Number(d));
    };



    return (
        <div className="">
            <h2 className="text-xl font-bold">AI 광고 예약 만들기</h2>
            <div className="pt-4">
                <p className="break-keep text-sm text-gray-600">
                    업종과 핵심고객의 마케팅 포인트를 잡아 최적의 효과를 위해 자동으로 예약시스템을 사용합니다.
                </p>
                <div className="pt-4 text-gray-600">
                    {/* <p className="break-keep text-sm">
                        · 추천 핵심고객 : {aiAgeText}
                    </p>
                    <p className="break-keep text-sm">
                        · 추천 주요 마케팅 채널 : {aiChannelText}
                    </p> */}
                    <p className="break-keep text-sm">
                        · 홍보주제 및 디자인 스타일은 포스팅할 때 결정합니다.
                    </p>
                </div>
            </div>
            {/* <div className="flex justify-between items-center gap-4 pt-4">

                <div className="flex gap-2 h-12">
                    <select
                        className="border py-3 px-5 text-white rounded-lg"
                        style={{ backgroundColor: "rgba(85, 85, 85, 0.5)" }}
                        value={selectedChannel}
                        onChange={(e) => setSelectedChannel(e.target.value)}
                    >
                        {Object.entries(channelLabelMap).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                    <select
                        className="border py-3 px-5 text-white rounded-lg"
                        style={{ backgroundColor: "rgba(85, 85, 85, 0.5)" }}
                        value={selectedAge}
                        onChange={(e) => setSelectedAge(e.target.value)}
                    >
                        {Object.entries(ageMap).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>


                <div className=" h-12 bg-[#7864F9] flex py-3 px-5  rounded-lg">
                    <button className=" text-white rounded">
                        AI 추천
                    </button>
                    <img src={AI} className="pl-2" alt="AI" />
                </div>
            </div> */}

            <div className="pt-4">
                <p className="text-lg font-bold">예약 설정</p>
            </div>

            {/* 날짜 설정 영역 */}
            <div className="flex w-full gap-2 overflow-y-auto scroll-hide">
                {/* 날짜 선택 (홍보 기간) */}
                <div className="flex-1">
                    <div
                        className="w-full h-12 border border-gray-300 rounded px-4 py-3 bg-white cursor-pointer text-sm text-gray-700 flex justify-between items-center"
                        onClick={() => {
                            // 이전 값 보여주되, 선택은 새로 시작할 수 있게 단계는 0으로
                            setTempRange({ from: null, to: null });
                            setSelectStep(0);
                            setOpenSheet(true);
                        }}
                    >
                        {start && end ? (
                            <span>{`${start.toLocaleDateString()} ~ ${end.toLocaleDateString()}`}</span>
                        ) : (
                            <span className="text-gray-400">홍보 기간</span>
                        )}
                        <svg
                            className="w-5 h-5 text-gray-400 pl-2"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>

                {/* 반복 주기 */}
                <select
                    className="h-12 border rounded px-3 text-sm  bg-white"
                    value={repeatCycle}
                    onChange={(e) => setRepeatCycle(e.target.value)}
                >
                    <option value="daily">일</option>
                    <option value="weekly">주</option>
                    <option value="monthly">월</option>
                </select>

                {/* 반복 횟수 */}
                <input
                    type="number"
                    min="1"
                    max={7}
                    value={repeatCount}
                    onChange={(e) => {
                        const value = Number(e.target.value);
                        if (value > 7) return; // 초과 무시
                        setRepeatCount(value);
                    }}
                    placeholder="횟수"
                    className="h-12 border rounded px-3 text-sm w-16 bg-white"
                />
            </div>
            {repeatCount >= 1 && (
                (repeatCycle === "monthly" || repeatCycle === "weekly") && (
                    <div className="flex gap-4 pt-4">
                        <div
                            className="h-12 border rounded px-3 text-sm bg-white flex items-center justify-between cursor-pointer w-full"
                            onClick={() => {
                                if (repeatCycle === "monthly" || repeatCycle === "weekly") {
                                    openOptionSheetFresh(); // ✅ 열 때 초기화 후 오픈
                                }
                            }}
                        >
                            <span className="text-gray-700">
                                {repeatCycle === "weekly" && selectedWeekdays.length > 0
                                    ? selectedWeekdays.join(", ")
                                    : repeatCycle === "monthly" && selectedDates.length > 0
                                        ? selectedDates.sort((a, b) => a - b).join(", ") + "일"
                                        : "요일 / 날짜"}
                            </span>

                            <svg
                                className="w-4 h-4 text-gray-400 pl-2"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <input
                            type="time"
                            className="border px-3 py-1 h-12 rounded text-sm w-32"
                            value={repeatTime}
                            onChange={(e) => {
                                setRepeatTime(e.target.value);
                            }}
                        />
                    </div>
                )
            )}

            {repeatCycle === "daily" && repeatCount > 0 && (
                <div className="pt-4">
                    <div
                        className="space-y-2 pr-1"
                        style={{
                            scrollbarWidth: "none",     // Firefox
                            msOverflowStyle: "none"     // IE 10+
                        }}
                    >


                        {Array.from({ length: repeatCount }, (_, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <span className="text-sm w-10">{i + 1}회</span>
                                <input
                                    type="time"
                                    className="border px-3 py-1 rounded text-sm w-32"
                                    value={timeSelections[i] || ""}
                                    onChange={(e) => {
                                        const newTimes = [...timeSelections];
                                        newTimes[i] = e.target.value;
                                        setTimeSelections(newTimes);
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="pt-8 pb-24">
                {mode === "edit" ? (
                    <div className="flex gap-2">
                        {/* 취소 버튼 */}
                        <button
                            className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg"
                            onClick={onClose}
                        >
                            취소
                        </button>

                        {/* 삭제 버튼 */}
                        <button
                            className="flex-1 bg-red-500 text-white py-2 rounded-lg"
                            onClick={onDeleteReserve}
                        >
                            삭제
                        </button>

                        {/* 수정 버튼 (2배 넓이) */}
                        <button
                            className="flex-[2] bg-[#7864F9] text-white py-2 rounded-lg"
                            onClick={onUpdateReserve}
                        >
                            수정
                        </button>
                    </div>
                ) : (
                    <button
                        className="w-full bg-[#7864F9] text-white py-2 rounded-lg"
                        onClick={onSaveReserve}
                    >
                        저장
                    </button>
                )}
            </div>


            <BottomSheet isOpen={openSheet} onClose={() => setOpenSheet(false)} height="h-[70vh]">
                <div className="text-center text-sm text-gray-500 pb-4">날짜를 선택하세요.</div>
                <DayPicker
                    mode="range"
                    selected={tempRange}
                    defaultMonth={start || new Date()}                 // ✅ 임시 상태로 컨트롤
                    onSelect={(range) => {
                        const today = new Date(); today.setHours(0, 0, 0, 0);
                        const from = range?.from ?? null;
                        const to = range?.to ?? null;

                        setTempRange({ from, to: selectStep === 0 ? null : to }); // ✅ 첫 클릭은 시작일만 고정

                        if (selectStep === 0) {
                            if (from && from >= today) {
                                setSelectStep(1); // 종료일 선택 단계로
                            }
                        } else if (selectStep === 1) {
                            if (from && to) {
                                setStart(from);
                                setEnd(to);
                                setOpenSheet(false);
                                setSelectStep(0);
                            }
                        }
                    }}
                    locale={ko}
                    numberOfMonths={1}
                    disabled={(date) => {
                        const today = new Date(); today.setHours(0, 0, 0, 0);
                        if (selectStep === 0) {
                            // 시작일 선택 중 → 오늘 이전만 비활성
                            return date < today;
                        }
                        // 종료일 선택 중 → 시작일 이전은 비활성
                        const from = tempRange.from;
                        if (!from) return date < today;
                        return date < from;
                    }}
                />


            </BottomSheet>

            <BottomSheet
                isOpen={openMonthlyOptionSheet}
                onClose={() => setOpenMonthlyOptionSheet(false)}
                height={
                    repeatCycle === "weekly" ? "h-[25vh]" :
                        repeatCycle === "monthly" ? "h-[70vh]" :
                            "h-[60vh]"
                }
            >

                {/* ✅ 요일 선택 */}
                {repeatCycle === "weekly" && (
                    <div className="flex flex-wrap justify-center gap-2">
                        {["월", "화", "수", "목", "금", "토", "일"].map((day) => (
                            <button
                                key={day}
                                className={`border px-4 py-2 rounded text-sm ${selectedWeekdays.includes(day) ? "bg-blue-200" : ""
                                    }`}
                                onClick={() => {
                                    setSelectedWeekdays((prev) => {
                                        const isAlreadySelected = prev.includes(day);
                                        let updated;

                                        if (isAlreadySelected) {
                                            updated = prev.filter((d) => d !== day);
                                        } else {
                                            if (repeatCount && prev.length >= repeatCount) return prev;
                                            updated = [...prev, day];
                                        }

                                        // ✅ 선택 후 repeatCount만큼 되면 창 닫기
                                        if (repeatCount && updated.length === repeatCount) {
                                            setTimeout(() => setOpenMonthlyOptionSheet(false), 100); // 100ms 딜레이
                                        }

                                        return updated;
                                    });
                                }}

                            >
                                {day}
                            </button>
                        ))}
                    </div>
                )}

                {/* ✅ 날짜 선택 */}
                {repeatCycle === "monthly" && (
                    <DayPicker
                        mode="multiple"
                        selected={selectedDates.map(parseIsoDate)}
                        onSelect={(dates) => {
                            // dates: Date[] | undefined (DayPicker가 토글 결과를 줌)
                            if (!Array.isArray(dates)) {
                                setSelectedDates([]);
                                return;
                            }

                            // 현재 상태를 문자열로
                            const prevStrings = new Set(selectedDates);
                            const nextStrings = dates.map(formatDate);

                            // 추가/삭제 판별
                            const added = nextStrings.filter(d => !prevStrings.has(d));
                            

                            // 최대 개수 초과 시: "추가" 동작만 무시(삭제는 허용)
                            if (repeatCount && added.length > 0 && nextStrings.length > repeatCount) {
                                // 아무 것도 set 하지 않으면 UI는 기존 selectedDates(컨트롤드)로 유지됨
                                return;
                            }

                            setSelectedDates(nextStrings);

                            if (repeatCount && nextStrings.length === repeatCount) {
                                setTimeout(() => setOpenMonthlyOptionSheet(false), 100);
                            }
                        }}
                        disabled={(date) => {
                            if (!start || !end) return true;
                            return date < start || date > end;
                        }}
                        showOutsideDays
                        numberOfMonths={1}
                        locale={ko}
                        modifiersClassNames={{
                            selected: "bg-blue-500 text-white rounded-full",
                        }}
                    />
                )}

            </BottomSheet>

        </div>
    );
};

export default AdReservationSheetContent;
