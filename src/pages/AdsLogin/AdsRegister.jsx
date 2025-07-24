import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Step1 from "./components/AdsRegistStep1";
import Step3 from "./components/AdsRegistStep3";
import Step7 from "./components/AdsRegistStep7";
import Icon from "../../assets/icon/wizMarket_icon.png";
// import BackIcon from "../../assets/login/back_icon.png";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
// import { useParams } from "react-router-dom";

const AdsRegister = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [stepIndex, setStepIndex] = useState(0);
    const storeBusinessNumber = location.state?.storeBusinessNumber
    const handleSignup = () => navigate(`/ads/login/${storeBusinessNumber}`);

    const steps = [

        { Component: Step1 },
        { Component: Step3 },
        { Component: Step7 },
    ];

    const CurrentStep = steps[stepIndex].Component;

    const goNext = () => {
        if (stepIndex < steps.length - 1) {
            setStepIndex((prev) => prev + 1);
        }
    };

    const [, setIsNextEnabled] = useState(false);


    return (
        <div className="flex flex-col h-screen">
            {/* 상단 고정 아이콘 */}
            <div>

                <button
                    className="shrink-0 px-7 pt-12 pb-4"
                    onClick={() => setStepIndex((prev) => prev - 1)}
                >
                    <FiArrowLeft
                        className="w-6 h-6 text-gray-600"
                        style={{ transform: "translateY(-5px)" }}
                    />
                </button>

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
                        <CurrentStep setIsNextEnabled={setIsNextEnabled} onNext={goNext} storeBusinessNumber={storeBusinessNumber} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AdsRegister;
