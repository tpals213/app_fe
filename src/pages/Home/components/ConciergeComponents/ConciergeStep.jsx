import React, { useMemo, useState, useRef } from "react";
import StepShell from "./StepComponents/StepShell";
import Step1 from "./StepComponents/Step1";
import Step2 from "./StepComponents/Step2";
import Step3 from "./StepComponents/Step3";
import { loadDaumPostcode } from "../../../../utils/loadDaumPostcode";
import { useCategories } from "../../../../hooks/useCategories";

export default function ConciergeStep() {
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({
        // Step1
        name: "", phone: "", pin: "",
        // Step2 (주소/상세/메뉴만 보관)
        storeName: "", roadAddress: "", addressDetail: "", zonecode: "",
        // Step3
        menus: ["", "", ""],
        images: [], // [{id, url, file}]
    });
    const patch = (p) => setForm((prev) => ({ ...prev, ...p }));

    // ✅ 카테고리 훅을 부모에서 직접 사용하고 그대로 Step2에 전달
    const {
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories
    } = useCategories();

    const canNext = useMemo(() => {
        if (step === 1) return form.name && form.phone && /^\d{6}$/.test(form.pin);
        if (step === 2) return form.storeName && form.roadAddress && mainCategory !== "0";
        if (step === 3) {
            const hasMenu = (form.menus || []).some(v => (v || "").trim().length > 0);
            const hasImage = (form.images || []).length > 0;
            return hasMenu && hasImage; // 정책에 따라 조정 가능
        }
        return false;
    }, [step, form, mainCategory]);

    const goNext = () => setStep((s) => Math.min(3, s + 1));
    const goPrev = () => setStep((s) => Math.max(1, s - 1));

    const detailRef = useRef(null);
    const openPostcodePopup = async () => {
        await loadDaumPostcode();
        new window.daum.Postcode({
            oncomplete: (data) => {
                patch({
                    roadAddress: data.roadAddress || "",
                    zonecode: data.zonecode || "",
                });
                setTimeout(() => detailRef.current?.focus?.(), 0);
            },
        }).open();
    };

    const handleSubmit = () => {
        // 제출 시 카테고리 값은 훅에서 꺼내 합쳐서 사용
        const payload = {
            ...form,
            mainCategory,
            subCategory,
            detailCategory,
        };
        console.log("SUBMIT", payload);
        alert("신청이 접수되었습니다!");
    };

    return (
        <StepShell step={step} total={3} onPrev={goPrev} onNext={goNext}
            canNext={canNext} onSubmit={handleSubmit}>
            {step === 1 && <Step1 data={form} update={patch} />}

            {step === 2 && (
                <Step2
                    data={{ ...form, onSearchAddress: openPostcodePopup, detailRef }}
                    update={patch}
                    // ✅ CategorySelect가 쓰는 props를 그대로 전달
                    categoryState={{
                        mainCategory, setMainCategory, mainCategories,
                        subCategory, setSubCategory, subCategories,
                        detailCategory, setDetailCategory, detailCategories
                    }}
                />
            )}

            {step === 3 && <Step3 data={form} update={patch} />}
        </StepShell>
    );
}
