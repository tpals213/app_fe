import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

const Step1 = ({ data, userMenu, updateData, onNext, onHome }) => {
    const [attempted, setAttempted] = useState(false);
    // const isValid = !!data.category || !!data.customMenu?.trim();
    const customMenu = (data?.customMenu ?? "").trim();
    const isValid = customMenu.length > 0 && customMenu !== "null";
    const [hasInitialized, setHasInitialized] = useState(false);

    useEffect(() => {
        if (!hasInitialized && !data.customMenu && userMenu) {
            updateData({ customMenu: userMenu });
            setHasInitialized(true);
        }
    }, [hasInitialized, data.customMenu, userMenu, updateData]);


    const handleCustomInput = (e) => {
        updateData({
            customMenu: e.target.value,
            category: "", // 버튼 선택값 초기화
        });
    };

    return (
        <div className="min-h-screen px-6">
            <div className="flex shrink-0 pt-6 pb-4">
                <button onClick={onHome}>
                    <X className="w-6 h-6 text-gray-600" />
                </button>
            </div>

            <div className="pb-2">
                <h2 className="text-2xl font-bold">
                    홍보하고 싶은 내용은 무엇인가요?
                </h2>
            </div>

            <div className="pb-4">
                <p className="text-gray-500">광고 이미지에 생성될 메뉴예요!</p>
                <p className="text-gray-500">
                    <span className="text-[#654AEE] font-semibold">
                        항목을 입력하세요.
                    </span>
                </p>
            </div>

            {attempted && !isValid && (
                <p className="text-lg text-red-500 pt-2">
                    업종을 입력해주세요.
                </p>
            )}

            <div className="pt-12 pb-8">
                <h2 className="font-bold">
                    정확한 홍보내용 입력은 정교한 AI이미지 생성이 가능합니다.
                </h2>
            </div>

            <fieldset className="border border-[#654AEE] rounded-md px-3  w-full">
                <legend className="text-[#654AEE] text-sm px-1">
                    세부업종 입력
                </legend>
                <input
                    type="text"
                    placeholder="예) 숙성돼지고기"
                    maxLength={20}
                    value={["null", null].includes(data?.customMenu) ? "" : data?.customMenu}
                    onChange={handleCustomInput}
                    className="w-full outline-none placeholder-gray-400 text-base py-2"
                />
            </fieldset>

            <div className="text-right text-sm pt-1 text-gray-400 pb-16">
                {(data.customMenu || "").length} / 20자 이내
            </div>

            <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
                <button
                    className="w-24 py-4 rounded-lg bg-gray-400 text-white"
                    onClick={onHome}
                >
                    이전
                </button>

                <button
                    // className="flex-1 py-4 rounded-lg bg-[#654AEE] text-white"
                    className={`flex-1 py-4 rounded-lg text-white ${
                        isValid ? "bg-[#654AEE]" : "bg-gray-300 cursor-not-allowed"
                    }`}
                    onClick={() => {
                        setAttempted(true);
                        if (!isValid) return;

                        const refined = {
                            ...data,
                            category: data.category || "",
                            customMenu: data.customMenu || "",
                        };

                        // 둘 중 하나만 값 유지
                        if (refined.category) refined.customMenu = "";
                        if (refined.customMenu) refined.category = "";

                        updateData(refined);
                        onNext();
                    }}
                >
                    다음
                </button>
            </div>
        </div>
    );
};

export default Step1;
