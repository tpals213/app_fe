// src/pages/AdsIntro.jsx
import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "./components/detailComponents/AdsRegistStep0.css"; // Assuming you have a CSS file for custom styles

import registIcon1 from "../../assets/image/login/regist1.gif";
import registIcon2 from "../../assets/image/login/regist2.gif";
import registIcon3 from "../../assets/image/login/regist3.gif";
import registIcon4 from "../../assets/image/login/regist4.gif";
import wizAdIcon from "../../assets/image/icon/wizAd_icon.png";

// 슬라이드 데이터
const slides = [
    {
        img: registIcon1,
        title: "버튼 한 번이면 끝!",
        lines: ["AI가 알아서 매력적인 홍보콘텐츠를 빠르게 만들어줘요"],
    },
    {
        img: registIcon2,
        title: "반응이 터지는 이미지 찾기!",
        lines: ["생성된 이미지를 AI가 SNS 반응을 분석해줘요."],
    },
    {
        img: registIcon3,
        title: "예약만 해두면 자동 업로드!",
        lines: ["매일, 매주, 매월 원하는 일정에 맞춰 알아서 척척!"],
    },
    {
        img: registIcon4,
        title: "내 가게, 더 스마트하게 성장!",
        lines: ["AI가 매장 데이터를 분석해 성장 팁까지 알려줘요."],
    },
];

// 내부 Step0 컴포넌트 (동일 파일에 포함)
const Step0 = ({ onNext }) => {
    const swiperRef = useRef(null);
    const [index, setIndex] = useState(0);

    const handleNext = () => {
        const swiper = swiperRef.current?.swiper;
        if (!swiper) return;
        if (swiper.isEnd) {
            onNext?.();
        } else {
            swiper.slideNext();
        }
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                {/* 상단 로고/아이콘 */}
                <div className="pb-10 pt-6">
                    <img src={wizAdIcon} alt="WizAd Icon" className="" />
                </div>

                {/* Swiper */}
                <div className="w-full">
                    <Swiper
                        ref={swiperRef}
                        modules={[Pagination]}
                        slidesPerView={1}
                        spaceBetween={0}
                        centeredSlides={false}
                        resistanceRatio={0.85}
                        onSlideChange={(s) => setIndex(s.activeIndex)}
                        pagination={{
                            el: ".regist-custom-pagination",
                            clickable: true,
                            type: "bullets",
                            dynamicBullets: false,
                        }}
                        className="w-full"
                    >
                        {slides.map((s, i) => (
                            <SwiperSlide key={i} className="!w-full">
                                {/* 이미지 */}
                                <div className="w-full h flex items-center justify-center">
                                    <img
                                        src={s.img}
                                        alt={`회원가입 안내 ${i + 1}`}
                                        className="w-full h-auto block"
                                    />
                                </div>
                                {/* 텍스트 */}
                                <div className="pt-8 px-2">
                                    <h2 className="text-xl pb-4 font-bold">{s.title}</h2>
                                    {s.lines.map((line, li) => (
                                        <h2
                                            key={li}
                                            className={`text-sm ${li === s.lines.length - 1 ? "pb-4" : ""
                                                }`}
                                        >
                                            {line}
                                        </h2>
                                    ))}
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    {/* 커스텀 페이지네이션 컨테이너 */}
                    <div className="regist-custom-pagination pt-2 flex items-center justify-center" />
                </div>
            </div>

            {/* 하단 버튼 */}
            <div className="pt-8">
                <button
                    onClick={handleNext}
                    className="w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"
                >
                    {index < slides.length - 1 ? "다음" : "시작하기"}{" "}
                    <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

const AdsIntro = () => {
    const [stepIndex, setStepIndex] = useState(0);

    // 다음 단계로 (현재는 1단계만 있지만 확장 대비)
    const goNext = () => {
        setStepIndex((prev) => prev + 1);
    };

    const steps = [{ Component: Step0 }];
    const CurrentStep = steps[stepIndex]?.Component || Step0;

    // 확장 대비: setIsNextEnabled 패턴 유지
    const [, setIsNextEnabled] = useState(false);
    const { props = {} } = steps[stepIndex] || {};

    return (
        <div className="flex flex-col h-screen">
            <div className="flex-grow relative overflow-hidden px-6">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={stepIndex}
                        initial={{ x: 100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -100, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="w-full h-full"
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

export default AdsIntro;
