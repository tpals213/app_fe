import React, { useState, useEffect } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { useUIState } from "../../../bridges/uiStateContext";
import ClearTextArea from "../../CommonComponents/ClearTextArea"

const themes = ["매장홍보", "상품소개", "이벤트"];

const Step3 = ({ data, exData, updateData, aiTitle, onBack, onNext, onHome }) => {
    // 하드웨어 뒤로키를 페이지 단위로 onBack에 연결
    const { registerPageBackHandler } = useUIState();
    useEffect(() => {
        const unregister = registerPageBackHandler(() => onBack?.());
        return () => unregister();
    }, [onBack, registerPageBackHandler]);
    const [attempted, setAttempted] = useState(false);
    const isValid =
        data.theme &&
        (data.theme !== "상품소개" ||
            (data.customText && data.customText.trim() !== ""));

    const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가

    // const onBack = () => {
    //     navigate(`/katalk/marketing/`, { state: data });
    // };

    // AI 추천에 따라 자동 선택
    useEffect(() => {
        const index = Number(aiTitle) - 1;
        const recommended = themes[index];

        // 값 반영
        if (!data.theme) {
            updateData({ theme: recommended });
        }
    }, [aiTitle, data.theme, updateData]);

    //  추천 테마 정규화 함수
    const normalizeTheme = (input) => {
        const str = String(input).trim();

        if (["1", "2", "3"].includes(str)) return themes[Number(str) - 1];
        if (themes.includes(str)) return str;
        return "매장홍보";
    };

    const recommendedTheme = normalizeTheme(aiTitle);

    // 자동생성 요청
    const genMarketingCopy = async () => {
        if (!data.theme) {
            alert("주제를 선택해 주세요.");
            return;
        }
        setIsLoading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/gen/copy`,
                {
                    store_name: exData.store_name,
                    main: exData.main,
                    temp: exData.temp,
                    road_name: exData.road_name,
                    category: data.category || data.customMenu,
                    age: data.age,
                    channel: data.channel,
                    subChannel: data.subChannel,
                    theme: data.theme,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            updateData({ customText: response.data.copyright });
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen px-6">
            {/* 상단 */}
            <div className="flex shrink-0 pt-6 pb-4">
                <button onClick={onHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
            </div>

            <div className="pb-8">
                <h2 className="text-xl font-bold">
                    어떤 <span className="text-[#654AEE] text-2xl">주제</span>의
                    홍보를 하고싶나요?
                </h2>
            </div>

            {attempted && !isValid && (
                <p className="text-lg text-red-500 pt-2 transform -translate-y-8">
                    주제 혹은 상세 내용을 작성해주세요.
                </p>
            )}

            {/* 버튼 영역 */}
            <div className="flex flex-wrap gap-3 justify-start">
                {themes.map((th) => {
                    const isSelected = data.theme === th;
                    const isRecommended = recommendedTheme === th;

                    return (
                        <div key={th} className="w-[30%] relative">
                            {isRecommended && (
                                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-10">
                                    <div className="bg-[#7864F9] text-white text-[10px] font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                                        AI추천
                                        <div
                                            className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
                    border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]"
                                        />
                                    </div>
                                </div>
                            )}
                            <button
                                onClick={() => updateData({ theme: th })}
                                className={`w-full px-4 py-4 rounded-lg text-center text-lg ${isSelected
                                    ? "bg-[#654AEE] text-white"
                                    : "bg-white border border-gray-300 text-gray-400"
                                    }`}
                            >
                                {th}
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* 텍스트 입력 */}
            <div className="pt-4 pb-2">
                {(() => {
                    const theme = data?.theme ?? "";

                    // ① 테마별 문구 정의 (필요 시 여기만 수정)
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
                                "최종 광고문구는 AI가 생성해드립니다. 최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                            ],
                        },
                        "이벤트": {
                            title: "(선택사항) 이벤트/행사 내용",
                            lines: [
                                "진행 중인 이벤트를 적어주세요. (예: 주말 1+1, 신규회원 10% 할인, 해피아워 17–19시)",
                                "기간/대상/혜택 조건을 적어주시면 더 정확해요.",
                                "최종 광고문구는 AI가 생성해드립니다. 최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                            ],
                        },
                        // ② 예외/미정 테마 기본값
                        "default": {
                            title: "(선택사항) 광고 내용",
                            lines: [
                                "광고에 사용하고 싶은 내용이 있나요?",
                                "최종 광고문구는 AI가 생성해드립니다. 최종 이미지 선택시 텍스트 문구는 수정하실 수 있습니다.",
                            ],
                        },
                    };

                    const { title, lines } = copyByTheme[theme] ?? copyByTheme.default;

                    // ③ 렌더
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

            {/* 텍스트 입력 영역 */}
            <div className="">

                <ClearTextArea
                    maxLength={100}
                    rows={5}
                    placeholder="예시) 오늘 방문하신 고객에게 테이블당 소주 1병 서비스!!"
                    value={data.customText || ""}
                    onChange={(e) => updateData({ customText: e.target.value })}
                />
            </div>
            <div className="text-right text-sm pt-1 pb-4 text-gray-400">
                {(data.customText || "").length} / 100자 이내
            </div>

            <div className="flex justify-end">
                <button
                    onClick={genMarketingCopy}
                    className="bg-[#7864F9] text-white rounded-xl p-4 w-[180px] flex justify-center items-center"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        "AI 홍보문구 생성"
                    )}
                </button>
            </div>

            {/* 버튼 */}
            <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
                <button
                    className="w-24 py-4 rounded-lg bg-gray-400 text-white"
                    onClick={onBack}
                >
                    이전
                </button>

                <button
                    className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
                    onClick={() => {
                        setAttempted(true);
                        if (!isValid) return;
                        onNext();
                    }}
                >
                    다음
                </button>
            </div>
        </div>
    );
};

export default Step3;