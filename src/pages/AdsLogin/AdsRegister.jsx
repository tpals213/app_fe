import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Step1 from "./components/AdsRegistStep1";
import Step2 from "./components/AdsRegistStep2";
import Step3 from "./components/AdsRegistStep3";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const AdsRegister = () => {
    const navigate = useNavigate();
    const [stepIndex, setStepIndex] = useState(0);
    const [storeInfo, setStoreInfo] = useState(null);

    const steps = [
        { Component: Step1 },
        { Component: Step2, props: { setStoreInfo } },   // ✅ 전달
        { Component: Step3, props: { storeInfo } },       // ✅ 전달
    ];

    const CurrentStep = steps[stepIndex].Component;

    const goNext = () => {
        if (stepIndex < steps.length - 1) {
            setStepIndex((prev) => prev + 1);
        }
    };

    const [, setIsNextEnabled] = useState(false);
    const { props = {} } = steps[stepIndex]; // ✅ Component 제거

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
