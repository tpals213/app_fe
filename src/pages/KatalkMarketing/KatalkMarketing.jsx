import React, { useState, useEffect } from "react";
import Step1 from "./components/Step1";
import Step2 from "./components/Step2";
import Step3 from "./components/Step3";
import Step4 from "./components/Step4";
import Step5 from "./components/Step5";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import { useNavigate } from "react-router-dom";

const KatalkMarketing = () => {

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
    
    // const [aiChannel, setAiChannel] = useState("")
    const [aiTitle, setAiTitle] = useState("")
    const [aiAge, setAiAge] = useState("")
    const [aiStyle, setAiStyle] = useState("")
    // const [aiRec, setAiRec] = useState({})
    const userMenu = localStorage.getItem("customMenu")

    // localStorage에서 ai 추천값 받기
    useEffect(() => {
        const title = localStorage.getItem("aiTitle") || "1";
        const age = localStorage.getItem("aiAge") || "3";
        const style = localStorage.getItem("aiStyle") || "1";

        setAiTitle(title);
        setAiAge(age);
        setAiStyle(style);
    }, []);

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
