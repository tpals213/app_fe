import React, { useState, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";
import "react-day-picker/dist/style.css";

const ReserveOptionSheet = ({
    onClose,
    channel,
    title,
    age,
    repeat,
    setRepeat,
    dateRange,
    setDateRange,
    uploadTime,
    setUploadTime,
    alertCheck,
    setAlertCheck
}) => {

    useEffect(() => {
        setSelectStep(0);
    }, [repeat]);

    const [open, setOpen] = useState(false);
    const [start, end] = dateRange;
    const [selectStep, setSelectStep] = useState(0); // 0: 시작일 선택 중, 1: 종료일 선택 중


    return (
        <div className="fixed inset-0 z-50">
            <div className="absolute bottom-0 left-0 w-full bg-white rounded-t-2xl px-6 pb-8 shadow-xl animate-slide-up pt-4">
                <h3 className="text-3xl font-bold pb-4 pt-1">{channel} 광고 예약</h3>
                <p className="text-base text-gray-600 leading-relaxed">
                    {channel}의 마케팅 포인트를 잡아 자동으로 최적의 효과를 위해 예약시스템을 사용합니다.
                </p>
                <ul className="list-disc list-inside text-base text-gray-600 pb-8 pt-2">
                    <li>업로드 채널 : {channel}</li>
                    <li>홍보내용 : {title}, {age} 고객</li>
                </ul>

                {/* 반복여부 */}
                <div className="pb-10">
                    <label className="block font-semibold text-lg pb-2">반복여부</label>
                    <div className="flex rounded-lg overflow-hidden border border-[#D1D5DB]">
                        {["없음", "매일", "매주", "매월"].map((opt, idx) => (
                            <button
                                key={opt}
                                onClick={() => setRepeat(opt)}
                                className={`flex-1 h-[48px] text-lg font-medium text-center ${repeat === opt
                                    ? "bg-[#7864F9] text-white"
                                    : "bg-white text-gray-500"
                                    } ${idx !== 0 ? "border-l border-[#D1D5DB]" : ""}`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 날짜 선택 */}
                <div className="pb-6">
                    <label className="block font-semibold text-lg pb-1">날짜선택</label>

                    <div
                        className="w-full border-b border-gray-300 py-3 cursor-pointer text-lg text-gray-700 flex justify-between items-center"
                        onClick={() => setOpen(!open)}
                    >
                        {start ? (
                            repeat === "없음" ? (
                                <span>{start.toLocaleDateString()}</span>
                            ) : end ? (
                                <span>{`${start.toLocaleDateString()} ~ ${end.toLocaleDateString()}`}</span>
                            ) : (
                                <span className="text-gray-400">업로드할 날짜를 선택해 주세요.</span>
                            )
                        ) : (
                            <span className="text-gray-400">업로드할 날짜를 선택해 주세요.</span>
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

                    {/* 데이픽커 캘린더 */}
                    {open && (
                        <div className="pt-4">
                            <DayPicker
                                mode={repeat === "없음" ? "single" : "range"}
                                selected={repeat === "없음" ? start : { from: start, to: end }}
                                onSelect={(range) => {
                                    const today = new Date();
                                    today.setHours(0, 0, 0, 0);

                                    if (repeat === "없음") {
                                        if (range && range >= today) {
                                            setDateRange([range, range]);
                                            setOpen(false);
                                        }
                                    } else {
                                        const from = range?.from ?? null;
                                        const to = range?.to ?? null;

                                        setDateRange([from, to]);

                                        if (selectStep === 0 && from) {
                                            setSelectStep(1); // 다음 클릭은 종료일
                                        } else if (selectStep === 1 && to) {
                                            setOpen(false);   // 종료일까지 선택된 경우 닫기
                                            setSelectStep(0); // 초기화
                                        }
                                    }
                                }}



                                locale={ko}
                                numberOfMonths={1}
                                disabled={(date) => {
                                    const today = new Date();
                                    today.setHours(0, 0, 0, 0);

                                    if (repeat === "없음") {
                                        return date < today;
                                    }

                                    if (!start) {
                                        return date < today;
                                    }

                                    return date < start;
                                }}
                            />
                        </div>
                    )}
                </div>


                {/* 시간 선택 */}
                <div className="pb-10" >
                    <label className="block font-semibold text-lg pb-2">시간 선택</label>
                    <input
                        type="time"
                        value={uploadTime ?? "00:00"}
                        onChange={(e) => setUploadTime(e.target.value)}
                        className="w-full border-b border-gray-300 py-3 text-lg text-gray-700 focus:outline-none"
                    />
                </div>

                {/* 알림 체크박스 */}
                <div className="flex items-center pb-10">
                    <div className="pr-2">
                        <input
                            type="checkbox"
                            checked={alertCheck}
                            onChange={() => setAlertCheck((prev) => !prev)}
                            className="w-5 h-5 text-purple-500 "
                        />
                    </div>
                    <label className="text-base text-gray-700">
                        업로드 전 알림을 받고 이미지를 확인하고 싶어요!
                    </label>
                </div>

                {/* 저장 버튼 */}
                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="w-full py-4 bg-[#55555580] text-white rounded-xl text-lg font-semibold"
                    >
                        취소
                    </button>
                    <button
                        onClick={onClose}
                        className="w-full py-4 bg-[#7864F9] text-white rounded-xl text-lg font-semibold"
                    >
                        저장
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReserveOptionSheet;
