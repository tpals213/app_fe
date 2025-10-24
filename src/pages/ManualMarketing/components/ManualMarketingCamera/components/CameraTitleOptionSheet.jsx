import React, { useState, useEffect } from "react";
import ClearTextArea from "../../../../CommonComponents/ClearTextArea";
import axios from "axios";


const titleOptions = ["매장홍보", "상품소개", "이벤트"];

const CameraTitleOptionSheet = ({ selected, aiRecommended, customText, setCustomText = () => {}, data, onSelect, onClose }) => {

    const [isReloading, setIsReloading] = useState(false);
    const [localSelected, setLocalSelected] = useState(selected ?? "");
    const [localText, setLocalText] = useState(
        typeof customText === "string" ? customText : ""
    );

    useEffect(() => {
        setLocalSelected(selected ?? "");
    }, [selected]);

    useEffect(() => {
        if (typeof customText === "string" && customText !== localText) {
            setLocalText(customText);
        }
    }, [customText, localText]);

    const toText = (v) =>
        typeof v === "string" ? v : v?.target?.value ?? "";

    const genMarketingCopy = async () => {

        setIsReloading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/gen/copy`,
                {
                    store_name: data.store_name,
                    weather: data.main,
                    temp: data.temp,
                    road_name: data.road_name,
                    category: data.category || data.custom_menu,
                    // age: data.age,
                    // channel: data.channel,
                    // subChannel: data.subChannel,
                    theme: selected,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            if (typeof setCustomText === "function") {
                setCustomText(response.data.copyright);
            }
            console.log("customText before send:", data.customText);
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
            setCustomText(response.data.copyright);
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsReloading(false);
        }
    };

    // const safeText = typeof customText === "string" ? customText : ""; // value 보호
    const safeText = localText;
    // const hasCustomText = !!(customText && String(customText).trim().length > 0);
    const hasCustomText = safeText.trim().length > 0;
    const handleClick = hasCustomText ? regenMarketingCopy : genMarketingCopy;


    return (
        <div>
            <h2 className="text-xl font-bold">맞춤 주제 선택</h2>

            <div className="pt-4 pb-12">
                {(() => {
                    // ✅ data?.theme 대신 selected 사용
                    // const theme = selected ?? "";
                    const theme = localSelected ?? "";

                    // 테마별 문구 정의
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

                    const { title, lines } = copyByTheme[theme] ?? copyByTheme.default;

                    return (
                        <>
                            <p className="text-lg pb-1">{title}</p>
                            {lines.map((t, i) => (
                                <p key={i} className="text-sm">{t}</p>
                            ))}
                        </>
                    );
                })()}
            </div>

            <div className="flex flex-wrap gap-2">
                {titleOptions.map((title) => {
                    // const isSelected = selected === title;
                    const isSelected = localSelected === title;
                    const isAI = aiRecommended === title;

                    return (
                        <button
                            key={title}
                            // onClick={() => onSelect(title)}
                            onClick={() => setLocalSelected(title)}
                            className={`relative text-sm px-4 py-2 rounded-lg text-white ${isSelected ? "bg-[#7864F9]" : "bg-[#55555580]"
                                }`}
                        >
                            {title}
                            {isAI && (
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
                                    <div className="bg-[#7864F9] text-white text-2xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                                        AI추천
                                        <div
                                            className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                        border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]"
                                        />
                                    </div>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="pt-4">
                <ClearTextArea
                    maxLength={100}
                    rows={5}
                    placeholder="예시) 오늘 방문하신 고객에게 테이블당 소주 1병 서비스!!"
                    // ✅ 이벤트/값 모두 처리
                    value={safeText}
                    // onChange={(v) => setCustomText(toText(v))}
                    onChange={(v) => {
                        const next = toText(v);
                        setLocalText(next)
                        setCustomText?.(next); 
                    }}
                    // 만약 ClearTextArea가 onClear를 제공한다면 아래처럼 비워주면 더 깔끔
                    onClear={() => {
                        setCustomText("");
                    }}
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
                <button className="w-24 py-4 rounded-lg bg-gray-400 text-white" onClick={onClose}>
                    닫기
                </button>
                <button
                    className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
                    onClick={() => onSelect?.(localSelected, localText)}
                >
                    저장
                </button>
            </div>
        </div>
    );
};

export default CameraTitleOptionSheet;
