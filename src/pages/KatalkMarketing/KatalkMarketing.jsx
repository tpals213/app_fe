import React, { useState, useEffect } from "react";
import Step1 from "./components/Step1";
import Step2 from "./components/Step2";
import Step3 from "./components/Step3";
import Step4 from "./components/Step4";
import Step5 from "./components/Step5";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useUIState } from "../../bridges/uiStateContext";

const KatalkMarketing = ({ onBack }) => {
    // 하드웨어 뒤로키를 페이지 단위로 onBack에 연결
    const { registerPageBackHandler } = useUIState();
    useEffect(() => {
        const unregister = registerPageBackHandler(() => onBack?.());
        return () => unregister();
    }, [onBack, registerPageBackHandler]);    

    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        category: "",
        age: "",
        channel: "1",
        subChannel: "",
        theme: "",
        customMenu: "",
        customText: "",
        prompt : "",
        style : ""
    });

    const updateFormData = (newData) => {
        setFormData((prev) => ({ ...prev, ...newData }));
    };

    const goNext = () => setStep((prev) => Math.min(prev + 1, 5));
    const goBack = () => setStep((prev) => Math.max(prev - 1, 1));

    const location = useLocation();
    const data = location.state;
    
    const aiTitle = localStorage.getItem("aiTitle") || "1";
    const aiAge = localStorage.getItem("aiAge") || "3";
    const aiStyle = localStorage.getItem("aiStyle") || "1";
    const userMenu = localStorage.getItem("customMenu")

    const katalkData = {
        ...formData,
        store_name : data.store_name,
        road_name : data.road_name,
        district_name: data.district_name,
        detail_category_name : data.detail_category_name,
        store_business_number: data.store_business_number,
        main: data.main,
        channel: "카카오톡",
        temp: data.temp,
    }

    // 최종 로딩창으로 넘기기
    const handleNewAdCreation = () => {
        navigate(`/manual/marketing/ai/loading`, { state: katalkData });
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
                    aiAge = {aiAge}
                    onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                />
            )}
            {step === 3 && (
                <Step3
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    aiTitle={aiTitle}
                    onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                />
            )}
            {step === 4 && (
                <Step4
                    katalkData={katalkData}
                    onNext={goNext}
                    onHome={navHome}
                />
            )}
            {step === 5 && (
                <Step5
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    aiStyle={aiStyle}
                    onBack={goBack}
                    onSubmit={() => {
                        handleNewAdCreation()
                    }}
                    onHome={navHome}
                />
            )}
        </div>
    );
};

export default KatalkMarketing;
