// src/pages/Concierge/ConciergeComponents/ConciergeStep.jsx
import React, { useMemo, useState, useRef } from "react";
import axios from "axios";
import StepShell from "./StepComponents/StepShell";
import Step1 from "./StepComponents/Step1";
import Step2 from "./StepComponents/Step2";
import Step3 from "./StepComponents/Step3";
import { loadDaumPostcode } from "../../../../utils/loadDaumPostcode";
import { useCategories } from "../../../../hooks/useCategories";

export default function ConciergeStep() {
    const [step, setStep] = useState(1);
    const [loadingNext, setLoadingNext] = useState(false);

    const [form, setForm] = useState({
        // Step1
        name: "", phone: "", pin: "",
        // Step2
        storeName: "", roadAddress: "", addressDetail: "", zonecode: "",
        // Step3
        menus: ["", "", ""],
        images: [], // [{id, url, file}]
    });
    const patch = (p) => setForm((prev) => ({ ...prev, ...p }));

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
            return hasMenu && hasImage;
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

    // ✅ “다음” 클릭 시: Step2면 서버 조회 → 성공 시 Step3
    const handleNext = async () => {
        if (!canNext || loadingNext) return;

        if (step !== 2) {
            goNext();
            return;
        }

        try {
            setLoadingNext(true);

            const payload = {
                store_name: String(form.storeName || "").trim(),
                road_address: String(form.roadAddress || "").trim(),
            };
            const { data } = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/is/concierge/store`,
                payload
            );
            // success=false면 메시지 보여주고 중단
            if (!data?.success) {
                alert(data?.message || "이미 등록 된 컨시어지 매장입니다.");
                return;
            }
            // 통과 → Step3
            setStep(3);
        } catch (err) {
            // 서버가 상태코드로 에러를 준 경우(예: 409)
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                "가게 검색 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
            console.error("[is/concierge] error:", err);
            alert(msg);
        } finally {
            setLoadingNext(false);
        }
    };


    const handleSubmit = () => {
        const payload = {
            ...form,
            mainCategory,
            subCategory,
            detailCategory,
        };
        console.log("SUBMIT", payload);
        

        // try {
        //     setLoadingNext(true);

        //     const { data } = axios.post(
        //         `${process.env.REACT_APP_FASTAPI_ADS_URL}/is/concierge/store`,
        //         payload
        //     );
        //     // success=false면 메시지 보여주고 중단
        //     if (!data?.success) {
        //         alert(data?.message || "이미 등록 된 컨시어지 매장입니다.");
        //         return;
        //     }
        //     // 통과 → Step3
        //     setStep(3);
        // } catch (err) {
        //     // 서버가 상태코드로 에러를 준 경우(예: 409)
        //     const msg =
        //         err?.response?.data?.detail ||
        //         err?.response?.data?.message ||
        //         "가게 검색 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
        //     console.error("[is/concierge] error:", err);
        //     alert(msg);
        // } finally {
        //     setLoadingNext(false);
        // }

        alert("신청이 접수되었습니다! 이어서 결제를 부탁 드립니다");
        const v = ("https://shopping.naver.com/ns/home")
    };

    return (
        <StepShell
            step={step}
            total={3}
            onPrev={goPrev}
            onNext={handleNext}           // ⬅️ 여기만 교체
            canNext={canNext && !loadingNext} // 로딩 시 비활성화
            onSubmit={handleSubmit}
        >
            {step === 1 && <Step1 data={form} update={patch} />}

            {step === 2 && (
                <Step2
                    data={{ ...form, onSearchAddress: openPostcodePopup, detailRef }}
                    update={patch}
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
