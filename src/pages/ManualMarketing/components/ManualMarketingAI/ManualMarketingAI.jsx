import React, { useState } from "react";
import Step1 from "./Step1";
import Step2 from "./Step2";
import Step3 from "./Step3";
import Step4 from "./Step4";
import { useLocation } from "react-router-dom";

const ManualMarketingAI = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        category: "",
        age: "",
        channel: "",
        subChannel: "",
        theme: "",
        customMenu: "",
        customText: "",
    });

    const updateFormData = (newData) => {
        setFormData((prev) => ({ ...prev, ...newData }));
    };

    const goNext = () => setStep((prev) => Math.min(prev + 1, 4));
    const goBack = () => setStep((prev) => Math.max(prev - 1, 1));

    const finalCategory = formData.category || formData.customMenu;
    const finalFormData = {
        ...formData,
        category: finalCategory,
        customMenu: "", // 전송 안 함
    };

    const location = useLocation();
    const data = location.state;

    return (
        <div className="w-full h-screen bg-white">
            {step === 1 && (
                <Step1
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    onNext={goNext}
                />
            )}
            {step === 2 && (
                <Step2
                    data={formData}
                    updateData={updateFormData}
                    onNext={goNext}
                    onBack={goBack}
                />
            )}
            {step === 3 && (
                <Step3
                    data={formData}
                    updateData={updateFormData}
                    onNext={goNext}
                    onBack={goBack}
                />
            )}
            {step === 4 && (
                <Step4
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    onBack={goBack}
                    onSubmit={() => {
                        console.log("최종 데이터:", finalFormData);
                        // → 서버 요청 or 이동 처리
                    }}
                />
            )}
        </div>
    );
};

export default ManualMarketingAI;
