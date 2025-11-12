// src/pages/ManualMarketing/ManualMarketingGallery/ChannelOptionSheetWithImage.jsx
import React, { useMemo, useRef, useState, useEffect } from "react";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Badge } from "../../../../assets/components/Badge";
import HardCodeImage from "../../../../assets/icons/ChannelSelectImage/HardCodeImage.png";

const AI_CODE_TO_LABEL = { "1": "카카오톡", "2": "인스타 스토리", "3": "인스타 게시물", "6": "네이버 밴드" };
const normalize = (s = "") => s.replace(/\s+/g, "").replace(/그램/g, "").toLowerCase();
const LABEL_ALIASES = { "인스타피드": "인스타게시물", "인스타그램피드": "인스타게시물", "네이버밴드": "네이버밴드" };
const sameLabel = (a, b) => (LABEL_ALIASES[normalize(a)] || normalize(a)) === (LABEL_ALIASES[normalize(b)] || normalize(b));
const getCropAspect = (label) =>
    !label ? null :
        (sameLabel(label, "카카오톡") || sameLabel(label, "인스타 스토리")) ? 9 / 16 :
            (sameLabel(label, "인스타 게시물") || sameLabel(label, "네이버 밴드")) ? 1 : null;

const Pill = ({ label, selected, onClick, showBadge = false }) => (
    <button
        type="button"
        onClick={onClick}
        className={[
            "inline-flex items-center gap-2 rounded-full px-4 py-2",
            "text-b2 border transition-all shrink-0 select-none",
            selected ? "border-btn-secondary-border bg-surface-light-primary-light"
                : "border-btn-disabled-fill bg-surface-light-white",
        ].join(" ")}
        aria-pressed={selected}
    >
        {showBadge && <Badge>AI 추천</Badge>}
        <span className={"text-b1 " + (selected ? "text-text-default" : "text-text-subtler")}>{label}</span>
    </button>
);

export default function ChannelOptionSheetWithImage({
    isOpen, onClose, options = [], value, onSelect, onConfirm,
}) {
    const previewSrc = HardCodeImage;

    const aiChannelCode = useMemo(() => {
        try { return typeof window === "undefined" ? null : (window.localStorage.getItem("aiChannel") || null); }
        catch { return null; }
    }, [isOpen]);
    const aiRecommendedLabel = aiChannelCode ? AI_CODE_TO_LABEL[aiChannelCode] : null;

    const [selected, setSelected] = useState("");
    useEffect(() => {
        if (!isOpen) return;
        if (value && options.includes(value)) setSelected(value);
        else if (aiRecommendedLabel) setSelected(options.find((o) => sameLabel(o, aiRecommendedLabel)) || "");
        else setSelected("");
    }, [isOpen, value, options, aiRecommendedLabel]);

    // ★ 고정 프레임 크기
    const FRAME_W = 360;
    const FRAME_H = 410;

    // 선택 채널 비율에 맞는 중앙 뷰포트 크기 계산
    const cropAspect = getCropAspect(selected); // 9/16 or 1
    const cropRect = useMemo(() => {
        if (!cropAspect) return { w: FRAME_W, h: FRAME_H };
        // 컨테이너(320x410)에 맞춰 최대 크기 사각형
        if (FRAME_W / FRAME_H < cropAspect) {
            return { w: FRAME_W, h: Math.round(FRAME_W / cropAspect) };
        }
        return { w: Math.round(FRAME_H * cropAspect), h: FRAME_H };
    }, [cropAspect]);

    const ratioText = cropAspect === 9 / 16 ? "9:16" : cropAspect === 1 ? "1:1" : "";

    // 가로 드래그 스크롤
    const containerRef = useRef(null);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);
    const onDown = (e) => {
        if (!containerRef.current) return; isDraggingRef.current = true;
        startXRef.current = e.pageX - containerRef.current.offsetLeft;
        scrollLeftRef.current = containerRef.current.scrollLeft;
    };
    const onLeave = () => { isDraggingRef.current = false; };
    const onUp = () => { isDraggingRef.current = false; };
    const onMove = (e) => {
        if (!isDraggingRef.current || !containerRef.current) return;
        e.preventDefault(); const x = e.pageX - containerRef.current.offsetLeft;
        containerRef.current.scrollLeft = scrollLeftRef.current - (x - startXRef.current);
    };

    const handleClose = () => onClose && onClose();
    const handleSave = () => { if (!selected) return; (onConfirm ? onConfirm : onSelect)?.(selected); onClose?.(); };

    return (
        <BottomSheet isOpen={isOpen} onClose={handleClose} height="h-[92%]">
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-[8px]">
                    <p className="text-t2 text-text-default">홍보 채널</p>
                    <p className="text-b1 text-text-subtler">어떤 채널에 홍보하고 싶나요?</p>
                </div>

                <div className="-mx-2 px-2">
                    <div
                        ref={containerRef}
                        className="flex overflow-x-auto gap-3 pb-2 no-scrollbar cursor-grab active:cursor-grabbing pt-1"
                        onMouseDown={onDown} onMouseLeave={onLeave} onMouseUp={onUp} onMouseMove={onMove}
                        style={{ WebkitOverflowScrolling: "touch" }}
                    >
                        {options.map((opt) => (
                            <Pill
                                key={opt}
                                label={opt}
                                selected={selected === opt}
                                showBadge={!!(aiRecommendedLabel && sameLabel(opt, aiRecommendedLabel))}
                                onClick={() => setSelected(opt)}
                            />
                        ))}
                    </div>
                </div>

                {/* ▼ 프리뷰 전체를 320x410으로 고정 */}
                <div
                    className="w-full rounded-[24px] mx-auto bg-[var(--coolgrey-25)]"
                    style={{ height: 410}}
                >
                    {/* 프레임: 320x410 고정 + 클리핑 담당 */}
                    <div
                        className="w-full relative mx-auto rounded-[24px] overflow-hidden bg-[var(--coolgrey-25)]"
                        style={{height: 410 }}
                    >
                        {/* 비율 라벨 (프레임 기준 상단 중앙) */}
                        {!!ratioText && (
                            <div className="absolute left-1/2 -translate-x-1/2 top-2 px-3 py-1 rounded-full bg-black/70 text-white text-caption border border-white-1 z-10">
                                {ratioText}
                            </div>
                        )}

                        {/* 중앙 뷰포트: 채널 비율로 잘라 보여주는 창 */}
                        <div
                            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[18px]"
                            style={{ width: cropRect.w, height: cropRect.h, background: "#000" }}
                        >
                            {/* 이미지는 뷰포트를 꽉 채우도록 (남는 영역 X, 중앙 크롭) */}
                            <img
                                src={previewSrc}
                                alt="preview"
                                className="block w-full h-full"
                                style={{ objectFit: "cover", objectPosition: "center" }}
                            />
                        </div>
                    </div>


                </div>


                <p className="mt-2 text-[var(--coolgrey-500)]">보이는 비율로 이미지가 생성됩니다.</p>
            </div>

            <div className="fixed bottom-0 left-0 right-0">
                <SplitRowQuarter
                    leftText="닫기"
                    onLeft={handleClose}
                    rightType="fill"
                    rightText="저장"
                    onRight={handleSave}
                />
            </div>
        </BottomSheet>
    );
}
