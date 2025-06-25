import React, { useState } from "react";
import BottomSheet from "../../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import CameraChannelOptionSheet from "./CameraChannelOptionSheet";
import CameraAgeOptionSheet from "./CameraAgeOptionSheet";
import CameraTitleOptionSheet from "./CameraTitleOptionSheet";


const ManualMarketingOptions = () => {
    const [openSheet, setOpenSheet] = useState(null); // "channel", "title", "age", "style"
    const [selectedChannelLabel, setSelectedChannelLabel] = useState("홍보채널");
    const [selectedTitleLabel, setSelectedTitleLabel] = useState("맞춤주제");
    const [selectedAgeLabel, setSelectedAgeLabel] = useState("대상고객");
    

    const sheetConfigs = {
        channel: {
            component: (
                <CameraChannelOptionSheet
                    onSelect={(label) => {
                        setSelectedChannelLabel(label);
                        setOpenSheet(null);
                    }}
                />
            ),
            height: "h-[43%]",
        },
        title: {
            component: (
                <CameraTitleOptionSheet
                    onSelect={(label) => {
                        setSelectedTitleLabel(label);
                        setOpenSheet(null);
                    }}
                />
            ),
            height: "h-[43%]",
        },
        age: {
            component: (
                <CameraAgeOptionSheet
                    onSelect={(label) => {
                        setSelectedAgeLabel(label);
                        setOpenSheet(null);
                    }}
                />
            ),
            height: "h-[30%]",
        },
    };

    return (
        <div className="pt-4">
            {/* 버튼 영역 */}
            <div className="justify-center items-center pb flex w-full">
                <div className="flex flex-row flex-wrap gap-2 pb-4">
                    {[
                        { key: "channel", label: selectedChannelLabel },
                        { key: "title", label: selectedTitleLabel },
                        { key: "age", label: selectedAgeLabel },
                        { key: "style", label: "스타일" },
                    ].map((btn) => (
                        <button
                            key={btn.key}
                            onClick={() => setOpenSheet(btn.key)}
                            className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 항상 렌더링 + 조건부 컨트롤 */}
            <BottomSheet
                isOpen={!!openSheet}
                onClose={() => setOpenSheet(null)}
                height={openSheet ? sheetConfigs[openSheet]?.height : "h-[45%]"}
            >
                {openSheet && sheetConfigs[openSheet].component}
            </BottomSheet>
        </div>
    );
};

export default ManualMarketingOptions;
