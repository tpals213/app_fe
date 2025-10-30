import React, { useState, useEffect } from "react";
import axios from "axios";
import ClearTextArea from "../../../../CommonComponents/ClearTextArea"

const titleOptions = {
    "1": "매장홍보",
    "2": "상품소개",
    "3": "이벤트",
    // "4": "명함",
    // "5": "감사인사",
};

const optionKeyByLabel = Object.fromEntries(
    Object.entries(titleOptions).map(([k, v]) => [v, k])
);

const TitleOptionSheet = ({ data, selected, onClose, recommended, onSelect, detail_category_name, store_name, road_name, main, temp, adText, setAdText, setAdTextTheme = () => {} }) => {

    const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가
    const [textByTheme, setTextByTheme] = useState({ "1": "", "2": "", "3": "" });
    const [localSelected, setLocalSelected] = useState(() => {
        if (selected != null && String(selected)) return String(selected);
        const fromThemeKey = data?.theme ? optionKeyByLabel[data.theme] : "";
        return fromThemeKey ?? "";
    });

    useEffect(() => {
        if (!localSelected) return;
        setTextByTheme(prev => {
            const key = String(localSelected);
            // 이미 값이 있으면 보존, 없으면 현재 adText로 초기화
            if ((prev[key] ?? "") !== "") return prev;
            return { ...prev, [key]: adText || "" };
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [localSelected]);


    const handleChange = (e) => {
        // const value = e.target.value;
        // if (value.length <= 100) {
        //     setAdText(value);
        // }
        const value = e.target.value.slice(0, 100);
        setAdText(value);
        if (localSelected) {
            setTextByTheme(prev => ({ ...prev, [localSelected]: value }));
        }
    };

    const genMarketingCopy = async () => {
        // if (!selected) {
        if (!localSelected) {
            alert("홍보 목적을 선택해주세요.");
            return;
        }
        // const titleLabel = titleOptions[selected];
        const titleLabel = titleOptions[localSelected];
        setIsLoading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/gen/copy`,
                {
                    store_name: store_name,
                    main: main,
                    temp: temp,
                    road_name: road_name,
                    category: detail_category_name,
                    title: titleLabel, // ✅ 추가된 필드
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            setAdText(response.data.copyright)
            setAdTextTheme(titleLabel);
            setTextByTheme(prev => ({ ...prev, [localSelected]: response.data.copyright }));         
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsLoading(false);
        }
    };



    return (
        <div className="pb-2 flex-1 overflow-y-auto overscroll-contain"
             style={{ WebkitOverflowScrolling: "touch", paddingBottom: "calc(env(safe-area-inset-bottom) + 66px)" }}>
            <h2 className="text-2xl font-bold pb-8">맞춤 주제 선택</h2>
            {/* <div className="pb-8 text-sm text-gray-700 leading-tight">
                <p>이번 콘텐츠의 주제를 선택해주세요. 선택하신 목적에 따라 문구와 이미지 톤이 달라집니다.</p>
            </div> */}

            <div className="flex flex-wrap gap-2 pb-2">
                {Object.entries(titleOptions).map(([key, label]) => (
                    <div key={key} className="relative">
                        {/* <button
                            onClick={() => onSelect(key)}
                            className={`px-4 py-3 rounded-lg border text-sm font-semibold 
                  ${selected === key
                                    ? "bg-[#7864F9] text-white border-[#7864F9]"
                                    : "bg-[rgba(85,85,85,0.5)] text-white border-gray-300"
                                }`}
                        >
                            {label}
                        </button> */}
                        <button
                            onClick={() => {
                                const code = String(key);
                                if (localSelected) {
                                    setTextByTheme(prev => ({ ...prev, [localSelected]: adText || "" }));
                                }
                                setLocalSelected(code);
                                setAdTextTheme(titleOptions[code]);
                                try { localStorage.setItem("ad_text_theme", label); } catch {}
                                const next = (textByTheme && textByTheme[code]) ?? "";
                                setAdText(next);
                            }}
                            className={`px-4 py-3 rounded-lg border text-sm font-semibold 
                                ${localSelected === String(key)
                                    ? "bg-[#7864F9] text-white border-[#7864F9]"
                                    : "bg-[rgba(85,85,85,0.5)] text-white border-gray-300"
                                }`}
                        >
                            {label}
                        </button>

                        {recommended === key && (
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10">
                                <div className="bg-[#7864F9] text-white text-2xs font-bold px-2 py-0.5 rounded-full relative whitespace-nowrap">
                                    AI추천
                                    <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* <div className="w-full">
                <div className="pb-2">
                    <p className="text-2xl font-bold pb-2">(선택사항) 홍보 내용</p>
                    <p className="text-sm ">광고에 사용하고 싶은 내용이 있나요? 내용을 작성하시면 AI가 내용을 반영하여 홍보카피 문구 제작 및 이미지를 내용에 맞게 생성합니다.</p>
                </div>
                <textarea
                    value={adText}
                    onChange={handleChange}
                    placeholder="예시) 오늘 방문하신 고객들에게 테이블 당 소주 1병 서비스!!"
                    className="w-full border border-[#7864F9] rounded-lg p-4"
                    rows={5}
                />
                <div className="flex justify-end pt-1">
                    <p className="text-sm">{adText.length} / 100자 이내</p>
                </div>
                <div className="flex justify-end pt-4">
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

            </div> */}
            {/* 텍스트 입력 */}
            <div className="">
                {(() => {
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

                const theme = data?.theme ?? "default";
                const themeLabel =
                    titleOptions[localSelected] ||
                    (selected != null ? titleOptions[String(selected)] : undefined) ||
                    theme;

                const { title, lines } = copyByTheme[themeLabel] ?? copyByTheme.default;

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
                {/* <textarea
                    value={adText}
                    onChange={handleChange}
                    placeholder="예시) 오늘 방문하신 고객들에게 테이블 당 소주 1병 서비스!!"
                    className="w-full border border-[#7864F9] rounded-lg p-4"
                    rows={5}
                /> */}
                <ClearTextArea
                    maxLength={100}
                    rows={5}
                    value={adText}
                    onChange={handleChange}
                    placeholder="예시) 오늘 방문하신 고객들에게 테이블 당 소주 1병 서비스!!"
                    className="w-full border-[#7864F9] rounded-lg"
                />
            </div>
            <div className="flex justify-end pt-1">
                <p className="text-sm">{adText.length} / 100자 이내</p>
            </div>

            <div className="mt-3 flex justify-end">
                <button
                    onClick={genMarketingCopy}
                    className="bg-[#7864F9] text-white rounded-xl px-4 py-2 w-[180px] flex justify-center items-center"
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
                    onClick={onClose}
                >
                닫기
                </button>

                <button
                    className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
                    onClick={() => onSelect(localSelected, textByTheme[localSelected] ?? adText ?? "")}
                >
                저장
                </button>
            </div>
        </div>
    );
};

export default TitleOptionSheet;
