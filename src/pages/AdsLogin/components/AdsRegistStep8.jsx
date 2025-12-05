import React, { useMemo, useState } from "react";
import clsx from "clsx";
import ShopIndicator from "./detailComponents/ShopIndicator";
import axios from 'axios';

const CHANNELS = ["인스타그램", "블로그", "페이스북", "X", "네이버 밴드"];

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
    // NOTE: 이 컴포넌트는 파일 상단에 `import axios from "axios";`가 필요합니다.
    const [rows, setRows] = useState([{ id: 1, channel: "인스타그램", account: "" }]);
    const [saving, setSaving] = useState(false);
    const [skipping, setSkipping] = useState(false);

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

    // ✅ 저장: 입력된 계정(공백 제외) + status: active
    const handleSave = async () => {

        const accounts = rows
            .map((r) => ({ channel: r.channel, account: (r.account || "").trim() }))
            .filter((r) => r.account.length > 0); // 입력된 것만 전송

        const payload = {
            user_id: Number(localStorage.getItem("user_id")),
            status: "active",
            accounts,
        };

        try {
            setSaving(true);
            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/register/sns`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );
            onNext?.(rows);
        } catch (e) {
            const msg = e?.response?.data?.detail || e?.message || "저장에 실패했습니다.";
            alert(msg);
            console.error("[Step8] save error:", e);
        } finally {
            setSaving(false);
        }
    };

    // ✅ 넘어가기: status: active 만 전송 (계정 X)
    const handleSkip = async () => {

        const payload = {
            user_id: Number(localStorage.getItem("user_id")),
            status: "active",
        };

        try {
            setSkipping(true);
            await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/register/sns`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );
            onNext?.(rows);
        } catch (e) {
            const msg = e?.response?.data?.detail || e?.message || "요청에 실패했습니다.";
            alert(msg);
            console.error("[Step8] skip error:", e);
        } finally {
            setSkipping(false);
        }
    };

    return (
        <div className="flex flex-col h-dvh">
            <div className="flex-grow min-h-0  px-6 pb-24">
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

            {/* 액션 버튼: 넘어가기 / 저장 */}
            <div className="sticky bottom-0 left-0 right-0 bg-white/90 backdrop-blur px-6 py-4 border-t flex gap-4">
                <button
                    type="button"
                    onClick={handleSkip}
                    disabled={skipping || saving}
                    className="w-1/2 py-3 rounded-lg text-base font-semibold border border-violet-400 bg-white"
                >
                    {skipping ? "이동 중…" : "넘어가기"}
                </button>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || skipping}
                    className={doneBtnCls + " w-1/2"}
                >
                    {saving ? "저장 중…" : "저장"}
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep8;

