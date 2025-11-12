// src/pages/Concierge/steps/Step3.jsx
import React, { useRef, useState, useEffect, useCallback } from "react";

export default function Step3({ data = {}, update }) {
    const menus = Array.isArray(data.menus) ? data.menus : ["", "", ""];
    const images = Array.isArray(data.images) ? data.images : [];
    const fileRef = useRef(null);

    const [previewUrl, setPreviewUrl] = useState(null); // 모달 프리뷰

    const baseInputStyle = {
        color: "var(--ink-default,#1F2937)",
        borderBottom: "1px solid var(--coolgrey-200,#E3E7EF)",
    };

    const handleMenuChange = (idx, value) => {
        const next = [...menus];
        next[idx] = value;
        update({ menus: next });
    };

    const handlePick = () => fileRef.current?.click();

    const handleFiles = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        const remain = Math.max(0, 6 - images.length);
        const slice = files.slice(0, remain);

        const added = slice.map((file, i) => ({
            id: `${Date.now()}_${i}`,
            url: URL.createObjectURL(file),
            file,
        }));

        update({ images: [...images, ...added] });
        e.target.value = ""; // 같은 파일 재선택 가능
    };

    const removeAt = (id) => {
        const next = images.filter((it) => it.id !== id);
        update({ images: next });
    };

    // ESC로 모달 닫기
    const onKeyDown = useCallback((e) => {
        if (e.key === "Escape") setPreviewUrl(null);
    }, []);
    useEffect(() => {
        if (previewUrl) {
            window.addEventListener("keydown", onKeyDown);
            return () => window.removeEventListener("keydown", onKeyDown);
        }
    }, [previewUrl, onKeyDown]);

    return (
        <div className="flex flex-col gap-8">
            {/* 상단 설명 */}
            <div>
                <div
                    className="text-[20px] md:text-[22px] font-extrabold mb-1"
                    style={{ color: "var(--ink-strong,#101828)" }}
                >
                    가게 정보 입력
                </div>
                <p className="text-[14px]" style={{ color: "var(--coolgrey-600,#47526B)" }}>
                    마케팅하고 싶은 주요 메뉴 (최대 3개)
                </p>
            </div>

            {/* 메뉴 1~3 */}
            <Field label="주요 메뉴 1">
                <input
                    className="w-full bg-transparent outline-none py-2 placeholder:opacity-60"
                    style={baseInputStyle}
                    placeholder="주요 메뉴 이름을 입력해주세요"
                    value={menus[0] ?? ""}
                    onChange={(e) => handleMenuChange(0, e.target.value)}
                />
            </Field>

            <Field label="주요 메뉴 2">
                <input
                    className="w-full bg-transparent outline-none py-2 placeholder:opacity-60"
                    style={baseInputStyle}
                    placeholder="주요 메뉴 이름을 입력해주세요"
                    value={menus[1] ?? ""}
                    onChange={(e) => handleMenuChange(1, e.target.value)}
                />
            </Field>

            <Field label="주요 메뉴 3">
                <input
                    className="w-full bg-transparent outline-none py-2 placeholder:opacity-60"
                    style={baseInputStyle}
                    placeholder="주요 메뉴 이름을 입력해주세요"
                    value={menus[2] ?? ""}
                    onChange={(e) => handleMenuChange(2, e.target.value)}
                />
            </Field>

            {/* 업로드 섹션 */}
            <div>
                <div className="mb-2">
                    <p className="text-sm font-semibold" style={{ color: "var(--ink-strong,#101828)" }}>
                        홍보 메뉴 이미지 업로드 (최대 6장)
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--coolgrey-600,#47526B)" }}>
                        JPG/PNG 권장, 원본 해상도 유지
                    </p>
                </div>

                {/* 썸네일 그리드 */}
                <div className="flex gap-3 flex-wrap">
                    {/* 추가(+) 타일 */}
                    {images.length < 6 && (
                        <button
                            type="button"
                            onClick={handlePick}
                            className="w-[64px] h-[64px] rounded-md border flex items-center justify-center text-black"
                            title="이미지 추가"
                        >
                            +
                        </button>
                    )}

                    {/* 미리보기 타일들 */}
                    {images.map((img) => (
                        <div
                            key={img.id}
                            className="relative w-[64px] h-[64px] rounded-md border overflow-hidden bg-white"
                        >
                            {/* 이미지 */}
                            <img
                                src={img.url}
                                alt="preview"
                                className="w-full h-full object-cover cursor-pointer"
                                onClick={() => setPreviewUrl(img.url)} // ← 클릭 시 모달 오픈
                            />

                            {/* 삭제 버튼: z-index로 이미지 위에 */}
                            <button
                                type="button"
                                onClick={() => removeAt(img.id)}
                                className="
                  absolute right-1 top-1 
                  w-5 h-5 rounded-full 
                  bg-black
                  ring-1 ring-black/10 
                  flex items-center justify-center 
                  text-[12px] leading-none 
                  text-white
                  z-20
                "
                                aria-label="이미지 삭제"
                                title="삭제"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>

                {/* 숨김 파일 인풋 */}
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleFiles}
                />
            </div>

            {/* 프리뷰 모달 */}
            {previewUrl && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
                    onClick={() => setPreviewUrl(null)}
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className="relative max-w-[90vw] max-h-[85vh] bg-white rounded-lg overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={previewUrl}
                            alt="full"
                            className="block max-w-[90vw] max-h-[85vh] object-contain"
                        />
                        <button
                            className="absolute top-2 right-2 px-3 h-8 rounded-md bg-white/90 ring-1 ring-black/10 text-sm"
                            onClick={() => setPreviewUrl(null)}
                        >
                            닫기
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function Field({ label, children }) {
    return (
        <div>
            <p className="mb-2 text-sm font-semibold" style={{ color: "var(--ink-strong,#101828)" }}>
                {label}
            </p>
            {children}
        </div>
    );
}
