import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Step0 from "./components/AdsRegistStep0";
import Step1 from "./components/AdsRegistStep1";
import Step2 from "./components/AdsRegistStep2";
import Step3 from "./components/AdsRegistStep3";
import Step4 from "./components/AdsRegistStep4";
import Step5 from "./components/AdsRegistStep5";
import Step6 from "./components/AdsRegistStep6";

// import Step5 from "./components/AdsRegistStepLast";

import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AdsRegister = () => {
    const navigate = useNavigate();
    const [stepIndex, setStepIndex] = useState(0);
    const [storeInfo, setStoreInfo] = useState({});
    // const [instaAccount, setInstaAccount] = useState("");
    const [registerTag, setRegisterTag] = useState("")

    const goNext = () => {
        localStorage.setItem("user_id", 96); // 임시로 user_id 저장
        if (stepIndex < steps.length - 1) {
            setStepIndex((prev) => prev + 1);
        }
    };

    let storeBusinessNumber = "";

    const goToMain = async () => {

        // storeBusinessNumber = storeInfo.STORE_BUSINESS_NUMBER || localStorage.getItem("store_business_number")
        storeBusinessNumber = storeInfo?.STORE_BUSINESS_NUMBER ?? localStorage.getItem("store_business_number") ?? ""

        const payload = {
            user_id: parseInt(localStorage.getItem("user_id"), 10),  // 🔥 int 변환
            store_business_number: storeBusinessNumber,
            insta_account: "",
            register_tag: registerTag
        };

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/update/user/store/info`,
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );
            if (response.status === 200 && response.data.success) {
                navigate("/ads/main", { state: { storeBusinessNumber: storeBusinessNumber } });
            } else {
                alert("저장 실패");
            }
        } catch (error) {
            console.error("Error saving store info:", error);
            alert("매장 정보 저장 중 오류가 발생했습니다.");
        }
    };


    const steps = [
        { Component: Step0 },
        { Component: Step1 },
        { Component: Step2 },
        { Component: Step3 },
        { Component: Step4 },
        { Component: Step5 },
        { Component: Step6 },

        // { Component: Step5, props: { goToMain } },
    ];

    const CurrentStep = steps[stepIndex].Component;



    const [, setIsNextEnabled] = useState(false);
    const { props = {} } = steps[stepIndex]; // ✅ Component 제거

    return (
        <div className="flex flex-col h-screen">
            {/* 상단 고정 아이콘 */}
            <div>
                {stepIndex > 0 && (
                    <button
                        className="shrink-0 px-7 pt-6 pb-4"
                        onClick={() => {
                            if (stepIndex === 0) {
                                navigate("/ads/login/", { state: { storeBusinessNumber } });
                            } else {
                                setStepIndex((prev) => prev - 1);
                            }
                        }}
                    >
                        <FiArrowLeft
                            className="w-6 h-6 text-gray-600"
                            style={{ transform: "translateY(-5px)" }}
                        />
                    </button>
                )}

            </div>
            {/* 가운데: 슬라이드로 전환되는 콘텐츠 */}
            <div className="flex-grow relative overflow-hidden px-6">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={stepIndex}
                        initial={{ x: 100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -100, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className=" w-full h-full  "
                    >
                        <CurrentStep
                            {...props}
                            setIsNextEnabled={setIsNextEnabled}
                            onNext={goNext}
                        />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AdsRegister;
