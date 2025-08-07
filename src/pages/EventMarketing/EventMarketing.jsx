import React, { useState, useEffect } from "react";
import Event1 from "./components/Event1";
import Event2 from "./components/Event2";
import Event3 from "./components/Event3";
import Event4 from "./components/Event4";
import Event5 from "./components/Event5";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import { useNavigate } from "react-router-dom";

const EventMarketing = () => {

    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        category: "",
        age: "",
        channel: "",
        subChannel: "",
        theme: "이벤트",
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
    
    const [aiChannel, setAiChannel] = useState("")
    const [aiAge, setAiAge] = useState("")
    const [aiRec, setAiRec] = useState({})
    const userMenu = localStorage.getItem("customMenu")

    // localStorage에서 ai 추천값 받기
    useEffect(() => {
        const channel = localStorage.getItem("aiChannel") || "1";
        const age = localStorage.getItem("aiAge") || "3";
        const style = localStorage.getItem("aiStyle") || "1";
    
        setAiChannel(channel);
        setAiAge(age);
        // setAiStyle(style);
        setAiRec({
            channel,
            title: "3",
            female_text: age,
            style,
        });
    }, []);

    const storeBusinessNumber = data.store_business_number;

    const navHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    };

    const manualData = {
        ...formData,
        store_name : data.store_name,
        road_name : data.road_name,
        district_name: data.district_name,
        detail_category_name : data.detail_category_name,
        store_business_number: data.store_business_number,
        main: data.main,
        temp: data.temp,
        theme: "이벤트",
        aiRec: aiRec
    }

    // // 최종 로딩창으로 넘기기
    // const handleNewAdCreation = () => {
    //     navigate(`/manual/marketing/ai/loading`, { state: manualData });
    // };


    return (
        <div className="w-full h-screen bg-white">
            {step === 1 && (
                <Event1
                    data={formData}
                    updateData={updateFormData}
                    userMenu={userMenu}
                    onNext={goNext}
                    onHome={navHome}
                />
            )}

            {step === 2 && (
                <Event2
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    onBack={goBack}
                    onNext={goNext}
                    onHome={navHome}
                />
            )}

            {step === 3 && (
                <Event3
                    data={formData}
                    updateData={updateFormData}
                    aiAge = {aiAge}
                    onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                />
            )}
            {step === 4 && (
                <Event4
                    data={formData}
                    updateData={updateFormData}
                    aiChannel={aiChannel}
                    onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                />
            )}

            {step === 5 && (
                <Event5
                    data={manualData}
                    // data={formData}
                    // exData={data}
                    // updateData={updateFormData}
                    onHome={navHome}
                />
            )}
        </div>
    );
};

export default EventMarketing;
