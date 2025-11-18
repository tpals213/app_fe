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
        storeName: "", roadAddress: "", addressDetail: "",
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

    // src/pages/Concierge/ConciergeComponents/ConciergeStep.jsx

    const canNext = useMemo(() => {
        if (step === 1) {
            const name = String(form.name || "").trim();
            const phoneDigits = String(form.phone || "").replace(/\D/g, "");
            const validName = name.length >= 2;                  // 이름 2글자 이상
            const validPhone = /^01[0-9]{8,9}$/.test(phoneDigits); // 010~ / 10~11자리
            const validPin = /^\d{6}$/.test(form.pin);           // 6자리 숫자 PIN
            return validName && validPhone && validPin;
        }
        if (step === 2)
            return form.storeName && form.roadAddress && mainCategory !== "0";

        if (step === 3) {
            const hasMenu = (form.menus || []).some(
                (v) => (v || "").trim().length > 0
            );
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


    const handleSubmit = async () => {
        try {
            setLoadingNext(true);

            const formData = new FormData();

            // 1) 기본 필드들
            formData.append("mainCategory", mainCategory);
            formData.append("subCategory", subCategory);
            formData.append("detailCategory", detailCategory);

            // 2) form 객체 내 나머지 필드 추가 (images 제외)
            Object.entries(form).forEach(([key, value]) => {
                if (key === "images") return; // 이미지 배열은 따로 처리
                if (value === undefined || value === null) return;
                formData.append(key, value);
            });

            // 3) 이미지 배열 처리 (최대 6장)
            if (Array.isArray(form.images)) {
                form.images.forEach((img) => {
                    if (img?.file) {
                        // 백엔드: images: List[UploadFile] = File(None)
                        formData.append("images", img.file);
                    }
                });
            }

            // 4) axios 호출 (FormData 그대로 전송)
            const { data } = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/submit/concierge`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            // 5) 응답 처리
            if (!data?.success) {
                // 백엔드에서 보내는 msg 사용
                alert(data?.msg || "컨시어지 신청 중 오류가 발생했습니다.");
                return;
            }

            // ✅ 성공 시: 안내 후 네이버 쇼핑으로 리다이렉트
            alert("신청이 접수되었습니다! 이어서 결제를 부탁 드립니다.");
            window.location.href = "https://shopping.naver.com/ns/home";

        } catch (err) {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.msg ||     // 백엔드 msg도 한 번 더 시도
                err?.response?.data?.message ||
                "컨시어지 신청 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";

            console.error("[submit/concierge] error:", err);
            alert(msg);
        } finally {
            setLoadingNext(false);
        }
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
