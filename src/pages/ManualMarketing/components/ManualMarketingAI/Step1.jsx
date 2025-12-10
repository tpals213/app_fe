import React, { useState, useEffect } from "react";
// import { X } from "lucide-react";
// import ClearInput from "../../../CommonComponents/ClearInput";
import { HeaderIconLIconsR } from "../../../../assets/components/HeaderGroup";
import {
    FillButton,
    GrayButton,
} from "../../../../assets/components/ButtonGroup";
import PlaceholderB from "../../../../assets/components/PlaceholderB";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";

const Step1 = ({ data, userMenu, updateData, onNext, onHome }) => {
    const [, setAttempted] = useState(false);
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

    const handleNext = () => {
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
    };

    const displayValue = ["null", null, undefined].includes(data?.customMenu)
        ? ""
        : data.customMenu;

    return (
        <div className="min-h-screen">
            <HeaderIconLIconsR
                title="AI 이미지 생성"
                leftIcon={arrowleft}
                onLeftClick={onHome}
            />

            <div className="flex flex-col py-[24px] px-[16px] gap-[6px]">
                <h2 className="text-t2">
                    어떤 상품을 이미지로 생성할까요?
                </h2>
                <p className="text-b1 text-text-subtler pt-2 pb-8">
                    마케팅 이미지에 넣고 싶은 상품을 작성해 주세요.
                </p>

                {/* {attempted && !isValid && (
                    <p className="text-lg text-red-500 pt-2">
                        업종을 입력해주세요.
                    </p>
                )} */}

                <div className="pt-6">
                    <PlaceholderB
                        label="상품명"
                        placeholder="예) 삼겹살/아메리카노/송편"
                        maxLength={20}
                        showCounter
                        value={displayValue}
                        rightIconMode="clear"
                        onChange={handleCustomInput}
                    />
                </div>

                <div className="fixed bottom-0 left-0 right-0">
                    {isValid ? (
                        <FillButton className="w-full" onClick={handleNext}>
                            다음
                        </FillButton>
                    ) : (
                        <GrayButton className="w-full" disabled>
                            다음
                        </GrayButton>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Step1;
