import React, { useState } from "react";
import axios from "axios";

const titleOptions = {
    "1": "매장홍보",
    "2": "상품소개",
    "3": "이벤트",
    // "4": "명함",
    // "5": "감사인사",
};

const TitleOptionSheet = ({ selected, recommended, onSelect, detail_category_name, store_name, road_name, main, temp, adText, setAdText }) => {

    const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가

    const handleChange = (e) => {
        const value = e.target.value;
        if (value.length <= 100) {
            setAdText(value);
        }
    };

    const genMarketingCopy = async () => {
        if (!selected) {
            alert("홍보 목적을 선택해주세요.");
            return;
        }
        const titleLabel = titleOptions[selected];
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
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsLoading(false);
        }
    };



    return (
        <div className="p-2">
            <h2 className="text-2xl font-bold pb-4">홍보 목적 선택</h2>
            <div className="pb-8 text-sm text-gray-700 leading-tight">
                <p

                >이번 콘텐츠의 주제를 선택해주세요. 선택하신 목적에 따라 문구와 이미지 톤이 달라집니다.</p>
            </div>

            <div className="flex flex-wrap gap-2 pb-12">
                {Object.entries(titleOptions).map(([key, label]) => (
                    <div key={key} className="relative">
                        <button
                            onClick={() => onSelect(key)}
                            className={`px-4 py-3 rounded-lg border text-sm font-semibold 
                  ${selected === key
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

            <div className="w-full">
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

            </div>
        </div>
    );
};

export default TitleOptionSheet;
