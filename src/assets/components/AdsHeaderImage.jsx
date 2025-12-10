import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import AI from "../image/icon/star_icon.png";
import { useNavigate } from "react-router-dom";
import TokenPopup from "../../pages/Ads/components/detailComponents/TokenPopup";
import "../../styles/AdsHeader.css"

const AdsHeader = ({ imageList, data, tokenAll }) => {
    const navigate = useNavigate();
    const [activeIndex, setActiveIndex] = useState(0);
    const [showTokenModal, setShowTokenModal] = useState(false);

    const aiAgeMap = {
        1: "10대",
        2: "20대",
        3: "30대",
        4: "40대",
        5: "50대",
        6: "60대이상",
    };

    const aiChannelMap = {
        1: "카카오톡",
        2: "인스타 스토리",
        3: "인스타 게시물",
        4: "네이버 블로그",
        6: "네이버 밴드"
    };

    const aiStyleMap = {
        1: "3D감성",
        2: "포토실사",
        3: "캐릭터/만화",
        4: "레트로",
        5: "AI모델",
        6: "예술",
    };

    const aiAge = localStorage.getItem("aiAge");
    const aiChannel = localStorage.getItem("aiChannel");
    const aiStyle = localStorage.getItem("aiStyle");

    // 문자열로 저장된 값을 숫자로 변환해서 매핑
    const displayAge = aiAgeMap[Number(aiAge)];
    const displayChannel = aiChannelMap[Number(aiChannel)];
    const displayStyle = aiStyleMap[Number(aiStyle)];

    // ✅ 백엔드에서 내려온 이미지 리스트만 사용
    const normalizedImageList = Array.isArray(imageList)
        ? imageList
        : imageList
            ? [imageList]
            : [];

    // ✅ 리포트/직접 업로드 전부 제거, 항상 이 캡션만 사용
    const CAPTION_DEFAULT = {
        title: "오늘의 AI 추천 마케팅",
        line1: `#${displayAge} #${displayChannel} #${displayStyle}`,
    };

    // 실제 AI 마케팅 페이지 이동 로직
    const navAutoPage = () => {
        if (!normalizedImageList.length) return;

        const currentImage = normalizedImageList[activeIndex]; // ✅ 현재 보고 있는 이미지

        navigate(`/manual/marketing/ai`, {
            state: {
                ...data,
                image_list: normalizedImageList,          // 혹시 없을 수도 있으니 확실히 넣어줌
                headerSelectedPath: currentImage?.path,   // ✅ 선택한 이미지 path
                headerSelectedPrompt : currentImage?.prompt
            },
        });
    };

    // "AI 마케팅 하기" 버튼 클릭 시 호출
    const handleClickAIMarketing = () => {
        if (tokenAll <= 0) {
            // 토큰 없으면 팝업만
            setShowTokenModal(true);
            return;
        }
        // 토큰 있으면 이동
        navAutoPage();
    };

    const handleCloseTokenModal = () => {
        setShowTokenModal(false);
    };

    return (
        <div className="relative w-full px-4">
            {/* Swiper 영역 */}
            <div>
                <Swiper
                    key={normalizedImageList.length}
                    modules={[Pagination]}
                    loop={normalizedImageList.length > 1}
                    slidesPerView={"auto"}
                    centeredSlides
                    // centeredSlidesBounds
                    watchSlidesProgress
                    onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    className="mySwiper w-full relative overflow-visible"
                    touchEventsTarget="container"
                    onSwiper={(swiper) => {
                        const slideCount = normalizedImageList.length;
                        if (!slideCount) return;

                        // DOM 계산 끝난 다음 프레임에서 실행
                        requestAnimationFrame(() => {
                            const targetIndex = slideCount > 1 ? 1 : 0;  // 1장이면 0, 2장 이상이면 1

                            if (swiper.params.loop && slideCount > 1) {
                                swiper.slideToLoop(targetIndex, 0, false);
                            } else {
                                swiper.slideTo(targetIndex, 0, false);
                            }
                        });
                    }}
                >
                    {normalizedImageList.map((img, index) => {
                        const cap = CAPTION_DEFAULT;

                        return (
                            <SwiperSlide
                                key={`${img.design_id}-${index}`}
                                className="relative !w-[80%]"
                            >
                                {/* 모든 배너 공통 UI */}
                                <div className="relative w-full aspect-square rounded-2xl overflow-hidden">
                                    <img
                                        src={img.path}
                                        alt={`슬라이드 이미지 ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                    <div
                                        className="absolute inset-0 rounded-xl"
                                        style={{
                                            background:
                                                "linear-gradient(0deg, rgba(0, 0, 0, 0.6) 14.19%, rgba(150, 150, 150, 0) 88.64%)",
                                        }}
                                    />
                                </div>

                                {/* 마케팅하기 문구 + 버튼 */}
                                <div className="absolute -bottom-3 p-8 -left-3 flex flex-col items-start z-10 pointer-events-none">
                                    <div>
                                        <p className="text-white text-xl font-extrabold pb-2">
                                            {cap.title}
                                        </p>
                                        {cap.line1 && (
                                            <p className="text-white leading-tight">
                                                {cap.line1}
                                            </p>
                                        )}
                                        {cap.line2 && (
                                            <p className="text-white leading-tight">
                                                {cap.line2}
                                            </p>
                                        )}
                                    </div>

                                    <div className="pt-4 pointer-events-auto flex gap-4">
                                        <div
                                            onClick={handleClickAIMarketing}
                                            className="cursor-pointer border-2 border-white rounded-xl px-8 py-2 flex items-center"
                                        >
                                            <span className="text-white font-bold">
                                                AI 마케팅 하기
                                            </span>
                                            <img
                                                src={AI}
                                                alt="AI 아이콘"
                                                className="inline-block pl-2"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>

            {/* 공용 토큰 팝업 */}
            <TokenPopup
                isOpen={showTokenModal}
                onClose={handleCloseTokenModal}
            />
        </div>
    );
};

export default AdsHeader;
