import React, { useMemo, useState } from "react";
import clsx from "clsx";
import ShopIndicator from "./detailComponents/ShopIndicator";

const CHANNELS = ["인스타그램", "블로그", "페이스북", "X", "네이버밴드"];

/** 공통 스타일 */
const labelCls = "text-sm text-violet-500 font-medium mb-1 block";
const inputCls = "w-full px-3 py-2 border border-violet-400 rounded-md text-sm";
const selectWrapperCls = "rounded-md border border-violet-400";
const doneBtnCls =
    "w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white";

/** 한 행(채널 + 계정) */
function ChannelRow({
    row,
    idx,
    options,
    onChangeChannel,
    onChangeAccount,
    onRemove,
}) {
    return (
        <div className="flex items-end gap-4">
            {/* 채널 선택 */}
            <div className="w-5/12">
                <label className={labelCls}>채널 입력</label>
                <div className={selectWrapperCls}>
                    <select
                        className="w-full px-3 py-2 text-sm bg-white rounded-md outline-none"
                        value={row.channel}
                        onChange={(e) => onChangeChannel(row.id, e.target.value)}
                    >
                        {options.map((opt) => (
                            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 계정/URL 입력 */}
            <div className="w-5/12">
                <label className={labelCls}>url(계정)입력</label>
                <input
                    type="text"
                    placeholder={row.channel === "인스타그램" ? "wizmarket__" : "https://..."}
                    value={row.account}
                    onChange={(e) => onChangeAccount(row.id, e.target.value)}
                    className={inputCls}
                />
            </div>

            {/* 삭제 버튼: 첫 행 제외 */}
            {idx > 0 && (
                <button
                    type="button"
                    onClick={() => onRemove(row.id)}
                    className="mb-1 px-3 py-2 rounded-md border-2 border-black text-red-500 text-sm font-semibold bg-white"
                    aria-label="행 삭제"
                    title="행 삭제"
                >
                    −
                </button>
            )}
        </div>
    );
}

const AdsRegistStep8 = ({ onNext }) => {
    const [rows, setRows] = useState([{ id: 1, channel: "인스타그램", account: "" }]);

    const selectedSet = useMemo(() => new Set(rows.map((r) => r.channel)), [rows]);

    const handleChannelChange = (id, nextChannel) => {
        setRows((prev) => prev.map((r) => (r.id === id ? { ...r, channel: nextChannel } : r)));
    };

    const handleAccountChange = (id, v) => {
        setRows((prev) => prev.map((r) => (r.id === id ? { ...r, account: v } : r)));
    };

    const handleAddRow = () => {
        const available = CHANNELS.find((c) => !selectedSet.has(c));
        if (!available) return;
        const nextId = (rows.at(-1)?.id ?? 0) + 1;
        setRows((prev) => [...prev, { id: nextId, channel: available, account: "" }]);
    };

    const handleRemoveRow = (id) => {
        setRows((prev) => prev.filter((r) => r.id !== id));
    };

    const allChannelsUsed = selectedSet.size >= CHANNELS.length;

    const handleSubmit = () => onNext?.(rows);

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                <ShopIndicator currentStep={3} totalSteps={4} />
                <h1 className="text-xl pt-8">활동중인 채널 및 계정을 입력해주세요.</h1>

                <div className="py-4 max-w-[25vh]">
                    <div className="inline-block bg-black text-white text-sm px-4 py-2 rounded-lg">
                        소셜 마케팅 효과를 분석하고 콘텐츠를 업로드하는데 사용됩니다.
                    </div>
                </div>

                {/* 반복 입력 영역 */}
                <div className="space-y-4">
                    {rows.map((row, idx) => {
                        const options = CHANNELS.map((c) => ({
                            label: c,
                            value: c,
                            disabled: selectedSet.has(c) && c !== row.channel,
                        }));

                        return (
                            <ChannelRow
                                key={row.id}
                                row={row}
                                idx={idx}
                                options={options}
                                onChangeChannel={handleChannelChange}
                                onChangeAccount={handleAccountChange}
                                onRemove={handleRemoveRow}
                            />
                        );
                    })}
                </div>

                {/* 채널 추가 */}
                <div className="pt-8 text-center">
                    <button
                        type="button"
                        onClick={handleAddRow}
                        disabled={allChannelsUsed}
                        className={clsx(
                            "inline-flex items-center gap-1 px-3 py-2 rounded-md text-base font-semibold",
                            allChannelsUsed
                                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                : "bg-white text-black"
                        )}
                        title={allChannelsUsed ? "추가 가능한 채널이 없습니다" : "채널 추가"}
                    >
                        채널 추가 <span className="text-base">＋</span>
                    </button>
                </div>
            </div>

            {/* 완료 버튼 */}
            <div className="pt-8">
                <button onClick={handleSubmit} className={doneBtnCls}>
                    완료
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep8;
