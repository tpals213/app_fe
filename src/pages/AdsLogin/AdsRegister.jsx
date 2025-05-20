import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from "framer-motion";
import Step0 from "./components/AdsRegistStep0"
import Step1 from "./components/AdsRegistStep1"
import Step2 from "./components/AdsRegistStep2"
import Step3 from "./components/AdsRegistStep3"


const steps = [Step0, Step1, Step2, Step3];


const AdsRegister = () => {
    const [stepIndex, setStepIndex] = useState(0);

    const CurrentStep = steps[stepIndex];

    return (
        <div className="flex items-center justify-center  bg-gray-100">
            <div className="w-full bg-white shadow-md">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={stepIndex}
                        initial={{ x: 100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -100, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="absolute w-full"
                    >
                        <CurrentStep onNext={() => setStepIndex((prev) => prev + 1)} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AdsRegister;
