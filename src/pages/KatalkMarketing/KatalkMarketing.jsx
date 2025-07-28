import React, { useState, useEffect } from "react";
import Step1 from "./components/Step1";
import Step2 from "./components/Step2";
import Step3 from "./components/Step3";
// import Step4 from "components/Step4";
// import Step5 from "components/Step5";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const KatalkMarketing = () => {

    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        category: "",
        age: "",
        channel: "",
        // subChannel: "",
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
    // const [aiTitle, setAiTitle] = useState("")
    const [aiAge, setAiAge] = useState("")
    // const [aiStyle, setAiStyle] = useState("")
    const [aiRec, setAiRec] = useState({})

    // AI 추천 가져오기
    useEffect(() => {
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/ai/reco`,
                    data, // 넘어온 data 사용
                    {
                        headers: {
                            "Content-Type": "application/json",
                        },
                    }
                );
                setAiRec(response.data)
                // setAiChannel(response.data.channel)
                // setAiTitle(response.data.title)
                setAiAge(response.data.female_text)
                // setAiStyle(response.data.style)
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };
        sendGenerateRequest();
    }, [data]);

    const katalkData = {
        ...formData,
        store_name : data.store_name,
        road_name : data.road_name,
        detail_category_name : data.detail_category_name,
        store_business_number: data.store_business_number,
        main: data.main,
        temp: data.temp,
        aiRec: aiRec
    }

    // 최종 로딩창으로 넘기기
    const handleNewAdCreation = () => {
        navigate(`/katalk/marketing/loading`, { state: katalkData });
    };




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
                    aiAge = {aiAge}
                    onNext={goNext}
                    onBack={goBack}
                />
            )}
            {step === 3 && (
                <Step3
                    data={formData}
                    updateData={updateFormData}
                    // aiChannel={aiChannel}
                    onNext={goNext}
                    onBack={goBack}
                    onSubmit={() => {
                        handleNewAdCreation()
                    }}
                />
            )}
            {/* {step === 4 && (
                <Step4
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    aiTitle={aiTitle}
                    onBack={goBack}
                    onNext={goNext}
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
                />
            )} */}
        </div>
    );
};

export default KatalkMarketing;
