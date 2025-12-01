import React, { useState } from "react";
import SectionTitle from "../../../assets/components/TitleGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import ListCard from "../../../assets/components/ListCard"
import info_red from "../../../assets/icons/warning/info_red.svg";
import { SingleButton } from "../../../assets/components/ButtonGroup";

const AdsRegistSelf5 = ({ items, seed, goToStep, setStep6Shop, targetStep6, targetStep7 }) => {
    const [selectedShop, setSelectedShop] = useState(null);
    const enabled = selectedShop !== null && items.length > 0;
    const { bottomSpace, footerRef } = useFixedLayout();
    const zonecode = seed.zonecode

    return (
        <div className="flex flex-col h-full">
            <div
                className="flex-1 px-[16px] pt-[16px] flex flex-col min-h-0 overflow-y-auto"
                style={{ paddingBottom: bottomSpace }}
            >
                <div className="flex flex-col min-h-full">
                    <SectionTitle
                        title={"매장 정보 등록"}
                        subTitle={"내 가게 정보를 선택해주세요"}
                        className={"pb-[40px]"}
                    />

                    <div className="space-y-[12px]">
                        {items.length === 0 ? (
                            <div className="text-sm text-gray-500">로딩 중...</div>
                        ) : (
                            items.map((r, idx) => (
                                <ListCard
                                    title={r.STORE_NAME}
                                    subtitle={[`(${zonecode})`, r.ROAD_NAME_ADDRESS, r.FLOOR_INFO && `${r.FLOOR_INFO}층`].filter(Boolean).join(' ')}
                                    mode="select"
                                    selected={selectedShop === idx}
                                    onSelect={() => setSelectedShop(prev => (prev === idx ? null : idx))}
                                />
                            ))
                        )}
                    </div>


                    <div className="pt-[24px] pb-[48px] text-center">
                        <button
                            onClick={() => goToStep(targetStep7)}
                            className="
                            text-b2 text-text-subtler 
                            underline underline-offset-[2px]
                            decoration-[#59637D] 
                            "
                        >
                            내 매장 정보가 없어요
                        </button>
                    </div>

                    <div className="mt-auto text-c2 text-text-danger flex gap-[4px]">
                        <img src={info_red} alt="경고" className="w-[16px] h-[17px]" />
                        <p >
                            본인과 관계 없는 사업장을 등록하는 경우 이용 제한과 법적 제재를 받을 수 있어요.

                        </p>
                    </div>
                </div>
            </div>

            {/* 하단 다음 버튼 */}
            <div
                ref={footerRef}
                className="fixed bottom-0 left-0 right-0 bg-surface-default"
            >
                <SingleButton
                    onClick={() => {
                        if (!enabled) return;
                        const picked = items[selectedShop];
                        setStep6Shop({...picked, zonecode});
                        goToStep(targetStep6);
                    }}
                    disabled={!enabled}
                >
                    다음
                </SingleButton>
            </div>
        </div>
    );
};

export default AdsRegistSelf5;
