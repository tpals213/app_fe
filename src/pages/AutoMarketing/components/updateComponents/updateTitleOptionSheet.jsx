import React, { useState } from "react";
import axios from "axios";


const titleOptions = ["매장 홍보", "상품소개", "이벤트", "명함", "감사인사"];

const UpdateTitleOptionSheet = ({ selected, onSelect, data }) => {

    const [text, setText] = useState("");
    // console.log("UpdateTitleOptionSheet data:", data);
    const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가

    const genMarketingCopy = async () => {
        setIsLoading(true);
        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/update/gen/copy`,
                {
                    store_name: data.store_name,
                    main: data.main,
                    temp: data.temp,
                    road_name: data.road_name,
                    category: data.detail_category_name,
                    title: selected,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
            setText({ customText: response.data.copyright });
        } catch (error) {
            console.error("자동화 광고 생성 중 오류:", error);
            alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
        } finally {
            setIsLoading(false);
        }
    };




    return (
        <div className="p-2">
            <h2 className="text-xl font-bold">홍보 목적 선택</h2>
            <p className="text-xs pb-4">무엇을 홍보할지 결정해주세요. 사dyd하고 싶으신 문구가 있다면 작성해주세요.</p>
            <div className="flex flex-wrap gap-2">
                {titleOptions.map((title) => (
                    <button
                        key={title}
                        onClick={() => onSelect(title)}
                        className={`px-4 py-2 rounded-md border ${selected === title
                            ? "bg-[#7864F9] text-white"
                            : "bg-gray-100 text-gray-700"
                            }`}
                    >
                        {title}
                    </button>
                ))}
            </div>

            <div className="pt-6 pb-2">
                <p className="pb-2">(선택사항) 홍보 내용</p>
                <p className="text-2xs text-gray-500">
                    광고에 사용하고 싶은 내용이 있나요? 내용을 작성하시면 AI가 내용을 반영하여 홍보카피 문구 제작 및 이미지를 내용에 맞게 생성합니다.
                </p>
            </div>

            <div>
                <textarea
                    value={text}
                    onChange={(e) => {
                        const newText = e.target.value;
                        if (newText.length <= 100) setText(newText);
                    }}
                    className="w-full p-2 rounded-lg border border-[#7864F9] text-sm resize-none"
                    placeholder="홍보 내용을 입력해주세요..."
                    rows={5}
                ></textarea>

                {/* 글자 수 (textarea 외부, 아래쪽) */}
                <div className="text-xs text-black text-right pt-1">
                    {text.length} / 100 자
                </div>
            </div>

            {/* 버튼 (글자 너비만큼만 차지) */}
            <div className="pt-2 flex justify-end">
                <button className="bg-[#7864F9] text-white rounded-lg text-sm font-semibold px-4 py-2">
                    AI 홍보문구 생성
                </button>
            </div>
        </div>
    );
};

export default UpdateTitleOptionSheet;
