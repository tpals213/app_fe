import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Gif1 from "../../../assets/login/regist.gif"
import Gif2 from "../../../assets/login/regist.gif"
import Gif3 from "../../../assets/login/regist.gif"
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";


const steps = [
    {
        image: Gif1,
        title: "버튼 한번이면 끝!",
        subtitle: "AI가 알아서 매력적인 이미지를 빠르게 만들어줘요.",
    },
    {
        image: Gif2,
        title: "한 번에 광고 이미지 완성",
        subtitle: "브랜드에 딱 맞는 디자인을 자동으로 추천해줘요.",
    },
    {
        image: Gif3,
        title: "SNS 올리기도 간편하게",
        subtitle: "완성된 이미지를 바로 업로드하세요.",
    },
];

const AdsRegistStep0 = ({ setIsNextEnabled, onNext, storeBusinessNumber }) => {

    useEffect(() => {
        setIsNextEnabled(true);
    }, [setIsNextEnabled]);

    const navigate = useNavigate();
    const goLogin = () => {
            navigate(`/ads/login/${storeBusinessNumber}`);
        }

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <Swiper
                    pagination={{ clickable: true }}
                    modules={[Pagination]}
                    className="w-full max-w-md mx-auto"
                >
                    {steps.map((step, i) => (
                        <SwiperSlide key={i}>
                            <div className="flex flex-col items-center text-center px-4 py-12">
                                <img src={step.image} alt="gif" className="pb-24" />
                                <p className="text-2xl font-bold font-pretendard tracking-tight pb-3">
                                    {step.title}
                                </p>
                                <p className="text-sm font-pretendard tracking-tight pb-4">
                                    {step.subtitle}
                                </p>

                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={"w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white"}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
            <div className="pt-4 pd-2 text-center text-gray-500 text-sm">
                <p>
                    이미 계정이 있나요?{" "}
                    <button className="text-[#654AEE] font-semibold hover:underline" onClick={goLogin}>
                        로그인
                    </button>
                </p>
            </div>
        </div>
    );
};


export default AdsRegistStep0;
