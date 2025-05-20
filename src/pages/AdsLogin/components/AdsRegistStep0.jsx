import Icon from "../../../assets/icon/wizMarket_icon.png";
import Gif1 from "../../../assets/login/regist.gif"
import Gif2 from "../../../assets/login/regist.gif"
import Gif3 from "../../../assets/login/regist.gif"
import Gif4 from "../../../assets/login/regist.gif"

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import { useNavigate } from "react-router-dom";

const steps = [
    {
        image: Gif1,
        title: "버튼 한번이면 끝!",
        subtitle: "AI가 알아서 매력적인 이미지를 빠르게 만들어줘요",
    },
    {
        image: Gif2,
        title: "한 번에 광고 이미지 완성",
        subtitle: "브랜드에 딱 맞는 디자인을 자동으로 추천해줘요",
    },
    {
        image: Gif3,
        title: "SNS 올리기도 간편하게",
        subtitle: "완성된 이미지를 바로 업로드하세요",
    },
];



const AdsRegistStep0 = ({ onNext }) => {
    const navigate = useNavigate(); // ✅ 여기로 옮김

    const handleSignup = () => {
        navigate("/ads/login"); // 원하는 경로
    };

    return (
        <div className="p-12">
            <div className="pb-32">
                <img src={Icon} alt="아이콘" />
            </div>

            <div className="text-center pb-48">
                <Swiper
                    pagination={{ clickable: true }}
                    modules={[Pagination]}
                    className="w-full max-w-md"
                >
                    {steps.map((step, i) => (
                        <SwiperSlide key={i}>
                            <div className="flex flex-col items-center justify-between h-full px-6 py-12">
                                <img src={step.image} alt="gif" className="pb-24" />
                                <div className="text-center">
                                    <p className="text-[24px] font-bold font-pretendard tracking-[-0.15px] pb-3">
                                        {step.title}
                                    </p>
                                    <p className="text-[14px] font-pretendard tracking-[-0.15px] font-semibold pb-4">
                                        {step.subtitle}
                                    </p>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>

            <div className="pb-8">
                <button
                    onClick={onNext}
                    className="w-full bg-[#7864F9] text-white py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2"
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>

            <div>
                <p className="text-center text-gray-800">
                    이미 계정이 있나요?{" "}
                    <button
                        onClick={handleSignup} // ✅ 다시 활성화
                        className="text-[#7864F9] font-semibold hover:underline"
                    >
                        로그인
                    </button>
                </p>
            </div>
        </div>
    );
};


export default AdsRegistStep0;
