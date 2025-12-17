import React, { useState } from "react";
import Step1 from "./Step1";
import Step2 from "./Step2";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import { useNavigate } from "react-router-dom";

const ManualMarketingAI = () => {

    const navigate = useNavigate();
    const location = useLocation();
    const data = location.state;
    const userMenu = localStorage.getItem("customMenu")
    const headerSelectedPath = data.headerSelectedPath || null; // ✅ AdsHeader에서 온 path
    const headerSelectedPrompt = data.headerSelectedPrompt


    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState(() => {
        const base = {
            category: "",
            age: "",
            channel: "",
            subChannel: "",
            theme: "",
            customMenu: "",
            customText: "",
            prompt: "",
            style: "",
            aiThumbnail: "",
        };

        // 🔹 2번 경로: 부모가 선택한 이미지 / prompt / style 을 들고 들어온 경우
        if (headerSelectedPath) {
            return {
                ...base,
                // 부모가 넘겨준 값이 있으면 그대로 세팅
                aiThumbnail : headerSelectedPath || "",
                prompt: headerSelectedPrompt || "",
            };
        }

        // 🔹 1번 경로: 기존처럼 랜덤 선택/AI 선택으로 처리 (전부 빈 값으로 시작)
        return base;
    });

    const updateFormData = (newData) => {
        setFormData((prev) => ({ ...prev, ...newData }));
    };

    const goNext = () => setStep((prev) => Math.min(prev + 1, 5));
    const goBack = () => setStep((prev) => Math.max(prev - 1, 1));



    const aiAge = localStorage.getItem("aiAge") || "3";


    // 최종 로딩창으로 넘기기 (Step2에서 넘겨준 patch를 반영)
    const handleNewAdCreation = (patchFromStep2) => {
        const mergedFormData = {
            ...formData,
            ...patchFromStep2,
        }

        const safePrompt = mergedFormData.prompt ?? "";

        const manualData = {
            ...mergedFormData,
            prompt: safePrompt,
            store_name: data.store_name,
            road_name: data.road_name,
            district_name: data.district_name,
            detail_category_name: data.detail_category_name,
            store_business_number: data.store_business_number,
            main: data.main,
            temp: data.temp,
            category: data?.category || data?.customMenu,
        }
        console.log(manualData)
        navigate(`/manual/marketing/ai/loading`, { state: manualData });
    };

    const navHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber: data.store_business_number } });
    };


    return (
        <div className="w-full h-screen bg-white">
            {step === 1 && (
                <Step1
                    data={formData}
                    userMenu={userMenu}
                    updateData={updateFormData}
                    onNext={goNext}
                    onHome={navHome}
                />
            )}
            {step === 2 && (
                <Step2
                    data={formData}
                    updateData={updateFormData}
                    aiAge={aiAge}
                    // onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                    onNext={handleNewAdCreation} //이미지 생성하기
                    headerSelectedPath={headerSelectedPath}
                />
            )}
        </div>
    );
};

export default ManualMarketingAI;
