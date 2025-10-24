import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import ClearTextArea from "../../../../CommonComponents/ClearTextArea";

const titleOptions = ["매장홍보", "상품소개", "이벤트"];
// , "명함", "감사인사"

const CameraRegenTitleSheet = ({ open, onOpenChange, value, onSelect, aiTitle, customTextByTitle = {}, initialText = "", onClose, data }) => {
    const [localSelected, setLocalSelected] = useState(value ?? "");
    const [localText, setLocalText] = useState("");
    const [isReloading, setIsReloading] = useState(false);
    const prevSelectedRef = useRef(localSelected);
    const justOpenedRef = useRef(false);

    // 초기 진입/외부 값 변경 시 동기화
    useEffect(() => {
        if (open) {
            justOpenedRef.current = true;
            // 시트가 열릴 때, 부모 value로 동기화
            setLocalSelected(value ?? "");
        }
    }, [open, value]);

    useEffect(() => {
        if (!open) return;
        const changed = prevSelectedRef.current !== localSelected || justOpenedRef.current;
        if (!changed) return;

        const seed =
            (customTextByTitle && typeof customTextByTitle[localSelected] === "string"
                ? customTextByTitle[localSelected]
                : (localSelected === value ? initialText : "")) ?? "";

        setLocalText(String(seed));
        prevSelectedRef.current = localSelected;
        justOpenedRef.current = false;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, localSelected, value]);

    const { title, lines } = useMemo(() => {
        const copyByTheme = {
            "상품소개": {
                title: "(필수사항) 상품소개 내용",
                lines: [
                    "어떤 상품을 홍보하실 건가요?",
                    "홍보하실 상품내용을 구체적으로 알려주세요.",
                    "최종 광고문구는 AI가 생성해드립니다. 최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                ],
            },
            "매장홍보": {
                title: "(선택사항) 매장 홍보 내용",
                lines: [
                    "어떤 매장인지 한 줄 설명을 적어주세요. (예: 24시간 운영, 주차 가능, 대표 메뉴 등)",
                    "위치/편의/특징을 간단히 적어주세요.",
                    "최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                ],
            },
            "이벤트": {
                title: "(선택사항) 이벤트/행사 내용",
                lines: [
                    "진행 중인 이벤트를 적어주세요. (예: 주말 1+1, 신규회원 10% 할인, 해피아워 17–19시)",
                    "기간/대상/혜택 조건을 적어주시면 더 정확해요.",
                    "최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                ],
            },
            default: {
                title: "(선택사항) 광고 내용",
                lines: [
                    "광고에 사용하고 싶은 내용이 있나요?",
                    "최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                ],
            },
        };
        const theme = localSelected || "";
        return copyByTheme[theme] ?? copyByTheme.default;
    }, [localSelected]);

    const handleClose = () => {
        onClose?.();
        onOpenChange?.(false);
    };

    const handleSave = () => {
        onSelect?.(localSelected, localText);
        onOpenChange?.(false);
    };

        const genMarketingCopy = async () => {

        setIsReloading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/gen/copy`,
                {
                    store_name: data?.store_name,
                    weather: data?.main,
                    temp: data?.temp,
                    road_name: data?.road_name,
                    category: data?.category || data?.custom_menu,
                    // age: data.age,
                    // channel: data.channel,
                    // subChannel: data.subChannel,
                    theme: localSelected,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            const nextCopy = response?.data?.copyright ?? "";
            if (typeof nextCopy === "string") setLocalText(nextCopy);
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsReloading(false);
        }
    };

    const regenMarketingCopy = async () => {

        setIsReloading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/regen/copy`,
                {
                    store_name: data.store_name,
                    weather: data.main,
                    temp: data.temp,
                    road_name: data.road_name,
                    category: data.category || data.custom_menu,
                    // custom_text: customText,
                    custom_text: localText,
                    theme: "이벤트",
                    title: localSelected,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            const nextCopy = response?.data?.copyright ?? "";
            if (typeof nextCopy === "string") setLocalText(nextCopy);
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsReloading(false);
        }
    };

    const safeText = localText;
    const hasCustomText = safeText.trim().length > 0;
    const handleClick = hasCustomText ? regenMarketingCopy : genMarketingCopy;

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* 🔹 1차 바텀시트 위에 어둡게 덮기 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/20 z-55"
                        onClick={() => onOpenChange(false)} // 바깥 영역 클릭 시 닫기
                    />

                    {/* 🔹 2차 바텀시트 본문 */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ duration: 0.3 }}
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 z-60 shadow-2xl h-[80vh] max-h-[80vh]"
                    >
                        <h3 className="text-lg font-bold">맞춤 주제 선택</h3>
                        <p className="text-sm text-gray-500 pb-6">
                            누구에게 홍보할지 선택해주세요. 연령대를 선택하시면 선택하신 연령대가 가장 선호하는 홍보문구와 이미지 스타일로 정해드립니다.
                        </p>

                        <div className="flex flex-wrap gap-2 pt-4">
                            {titleOptions.map((option) => (
                                <div
                                    key={option}
                                    className="relative"
                                >
                                    <button
                                        onClick={() => {
                                            // onSelect(option);
                                            // onOpenChange(false);
                                            setLocalSelected(option);
                                        }}
                                        className={`px-4 py-2 rounded-xl text-sm transition ${localSelected === option
                                            ? "bg-[#7864F9] text-white"
                                            : "bg-gray-200 text-gray-700"
                                            }`}
                                    >
                                        {option}
                                    </button>

                                    {/* AI 추천 배지 */}
                                    {aiTitle === option && (
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap">
                                            <div className="bg-[#7864F9] text-white text-2xs font-bold px-2 py-0.5 rounded-full relative">
                                                AI추천
                                                <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        
                        <div className="pt-4 pb-6">
                            <p className="text-lg pb-1">{title}</p>
                            {lines.map((t, i) => (
                                <p key={i} className="text-sm">
                                    {t}
                                </p>
                            ))}
                        </div>
                        
                        <div className="">
                            <ClearTextArea
                                maxLength={100}
                                rows={5}
                                placeholder="예시) 오늘 방문하신 고객에게 테이블당 소주 1병 서비스!!"
                                value={localText}
                                // onChange={(v) => setCustomText(toText(v))}
                                onChange={(v) => {
                                    const next = typeof v === "string" ? v : v?.target?.value ?? "";
                                    setLocalText(next);
                                }}
                                // 만약 ClearTextArea가 onClear를 제공한다면 아래처럼 비워주면 더 깔끔
                                onClear={() => {setLocalText(""); }}
                            />
                        </div>

                        <div className="mt-3 flex w-full justify-end">
                            <button
                                onClick={handleClick}
                                disabled={isReloading}
                                aria-busy={isReloading}
                                className={[
                                    "relative inline-flex items-center justify-center",
                                    "w-28 h-8",                 // 고정 크기 유지
                                    "rounded-lg text-white text-xs",
                                    "bg-[#7864F9] disabled:opacity-60 disabled:cursor-not-allowed",
                                ].join(" ")}
                            >
                                <span className={isReloading ? "opacity-0" : "opacity-100"}>
                                    AI 문구 생성
                                </span>

                                {isReloading && (
                                    <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    </span>
                                )}
                            </button>
                        </div>

                        <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
                            <button className="w-24 py-4 rounded-lg bg-gray-400 text-white" onClick={handleClose} type="button">
                                닫기
                            </button>
                            <button
                                className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
                                onClick={handleSave} type="button"
                            >
                                저장
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CameraRegenTitleSheet;
