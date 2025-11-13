import React, { useState } from "react";
import Step1 from "./Step1";
import Step2 from "./Step2";
// import Step3 from "./Step3";
// import Step4 from "./Step4";
// import Step5 from "./Step5";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import { useNavigate } from "react-router-dom";

const ManualMarketingAI = ({ onBack }) => {

    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        category: "",
        age: "",
        channel: "",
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
    const userMenu = localStorage.getItem("customMenu")

    // AI 추천 가져오기
    // useEffect(() => {
    //     const sendGenerateRequest = async () => {
    //         try {
    //             const response = await axios.post(
    //                 `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/ai/reco`,
    //                 data, // 넘어온 data 사용
    //                 {
    //                     headers: {
    //                         "Content-Type": "application/json",
    //                     },
    //                 }
    //             );
    //             setAiRec(response.data)
    //             setAiChannel(response.data.channel)
    //             setAiTitle(response.data.title)
    //             setAiAge(response.data.female_text)
    //             setAiStyle(response.data.style)
    //         } catch (error) {
    //             console.error("자동화 광고 생성 중 오류:", error);
    //             alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
    //         }
    //     };
    //     sendGenerateRequest();
    // }, [data]);

    // local storage에서 추천값 가져오기
    // const aiChannel = localStorage.getItem("aiChannel") || "1";
    // const aiTitle = localStorage.getItem("aiTitle") || "1";
    const aiAge = localStorage.getItem("aiAge") || "3";
    // const aiStyle = localStorage.getItem("aiStyle") || "1";

    // const manualData = {
    //     ...formData,
        // store_name : data.store_name,
        // road_name : data.road_name,
        // district_name: data.district_name,
        // detail_category_name : data.detail_category_name,
        // store_business_number: data.store_business_number,
        // main: data.main,
        // temp: data.temp,
        // // aiRec: aiRec
    // }

    // 최종 로딩창으로 넘기기 (Step2에서 넘겨준 patch를 반영)
    const handleNewAdCreation = (patchFromStep2) => {
        const mergedFormData = {
            ...formData,
            ...patchFromStep2,
        }

        const manualData = {
            ...mergedFormData,
            store_name : data.store_name,
            road_name : data.road_name,
            district_name: data.district_name,
            detail_category_name : data.detail_category_name,
            store_business_number: data.store_business_number,
            main: data.main,
            temp: data.temp,
        }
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
                    userMenu = {userMenu}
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
                    // onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                    onNext={handleNewAdCreation} //이미지 생성하기
                />
            )}
            {/* {step === 3 && (
                <Step3
                    data={formData}
                    updateData={updateFormData}
                    aiChannel={aiChannel}
                    onNext={goNext}
                    onBack={goBack}
                    onHome={navHome}
                />
            )}
            {step === 4 && (
                <Step4
                    data={formData}
                    exData={data}
                    updateData={updateFormData}
                    aiTitle={aiTitle}
                    onBack={goBack}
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
            )} */}
        </div>
    );
};

export default ManualMarketingAI;
