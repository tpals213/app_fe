import React, { useState, useEffect } from "react";
import EventMarketingAIStyle from "./components/EventMarketingAIStyle";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import { useNavigate } from "react-router-dom";
// import { set } from "date-fns";

const EventMarketingAI = () => {

    const navigate = useNavigate();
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


    const location = useLocation();
    const data = location.state.data;
    
    const [aiStyle, setAiStyle] = useState("")

    useEffect(() => {
        setAiStyle(data.aiRec.style);
        
        if (data) {
            setFormData((prev) => ({
            ...prev,
            ...data, 
            }));
        }
    }, [data]);


    const manualData = {
        ...formData,
        store_name : data.store_name,
        road_name : data.road_name,
        detail_category_name : data.detail_category_name,
        store_business_number: data.store_business_number,
        main: data.main,
        temp: data.temp,
        aiRec: data.aiRec
    }

    // 최종 로딩창으로 넘기기
    const handleNewAdCreation = () => {
        navigate(`/event/marketing/ai/loading`, { state: manualData });
    };


    const navHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber: data.store_business_number } });
    };

    return (
        <div className="w-full h-screen bg-white">

            <EventMarketingAIStyle
                data={formData}
                exData={data}
                updateData={updateFormData}
                aiStyle={aiStyle}
                onSubmit={() => {
                    handleNewAdCreation()
                }}
                onHome={navHome}
            />
        </div>
    );
};

export default EventMarketingAI;
