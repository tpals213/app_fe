import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import AdsSideBar from "./AdsSideBar";
import AI from "../image/icon/star_icon.png";
import { useNavigate } from "react-router-dom";
import AppManualBottomSheet from "./AppManualBottomSheet";
import BottomSheet from "../../pages/AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import BannerFilter from "../image/main/banner_gr.png";
import AdsHeaderCss from "../../styles/AdsHeader.css";
import { tr } from "date-fns/locale";
import { SplitRowHalf } from "../../assets/components/ButtonGroup"

const AdsHeader = ({ imageList, data, tokenAll }) => {
    const navigate = useNavigate();
    const [activeIndex, setActiveIndex] = useState(0);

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
        2: "인스타그램 스토리",
        3: "인스타그램 피드",
        4: "네이버 블로그",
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

    const displayAge = aiAgeMap[aiAge];
    const displayChannel = aiChannelMap[aiChannel];
    const displayStyle = aiStyleMap[aiStyle];

    const tokenModalOpen = tokenAll <= 0 ? true : false

    // ✅ 백엔드에서 내려온 이미지 리스트만 사용 (undefined 방지)
    const normalizedImageList = Array.isArray(imageList)
        ? imageList
        : imageList
            ? [imageList]
            : [];

    const CAPTION_DEFAULT = {
        title: "오늘의 AI 추천 마케팅",
        line1: `#${displayAge} #${displayChannel} #${displayStyle}`,
    };

    const CAPTION_BY_ID = {
        99: { title: "내 사진을 올려보세요!" },
        100: { title: "오늘의 리포트를 확인해보세요" },
        101: {
            title: "좋은 가게에도 홍보루틴이 필요합니다.",
            line1: "AI 가 대신 올려주는 스마트 마케팅 wizAD,",
            line2: "점주님은 장사에만 집중하세요",
        },
    };

    const getCaption = (img) => CAPTION_BY_ID[img?.design_id] ?? CAPTION_DEFAULT;

    const navAutoPage = () => {
        if (!normalizedImageList.length) return;

        const currentImage = normalizedImageList[activeIndex];

        if (currentImage.design_id === 99) {
            navigate(`/manual/marketing/gallery`, {
                state: { ...data, fromHeader: true },
            });
            return;
        }
        if (currentImage.design_id === 100) {
            // 앱 사용법 보기 처리 등
            return;
        }

        navigate(`/manual/marketing/ai`, { state: data });
    };

    return (
        <div className="relative w-full px-4">
            {/* Swiper 영역 */}
            <div className="">
                <Swiper
                    modules={[Pagination]}
                    loop={normalizedImageList.length > 1}
                    slidesPerView={"auto"}
                    centeredSlides
                    centeredSlidesBounds
                    watchSlidesProgress
                    onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    className="mySwiper w-full relative overflow-visible"
                    touchEventsTarget="container"
                >
                    {normalizedImageList.map((img, index) => {
                        const cap = getCaption(img);

                        return (
                            <SwiperSlide
                                key={`${img.design_id}-${index}`}
                                className="relative !w-[80%]"
                            >
                                {img.design_id === 99 ? (
                                    <div
                                        className="relative w-full aspect-square rounded-2xl overflow-hidden"
                                        style={{
                                            background:
                                                "linear-gradient(113.87deg, rgba(182, 109, 255, 0.7) 17.59%, rgba(109, 66, 153, 0.7) 100.03%)",
                                        }}
                                    >
                                        <img
                                            src={img.path}
                                            alt={`직접 업로드 이미지 ${index + 1}`}
                                            className="object-contain"
                                        />
                                        <img
                                            src={BannerFilter}
                                            alt="배너 필터"
                                            className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
                                        />
                                    </div>
                                ) : img.design_id === 100 ? (
                                    <div
                                        className="relative w-full aspect-square rounded-2xl overflow-hidden"
                                        style={{
                                            background:
                                                "linear-gradient(113.87deg, rgba(109, 223, 255, 0.7) 17.59%, rgba(66, 109, 153, 0.7) 100.03%)",
                                            boxShadow:
                                                "0px 6px 16px 0px rgba(19, 44, 74, 0.05)",
                                        }}
                                    >
                                        <img
                                            src={img.path}
                                            alt={`직접 업로드 이미지 ${index + 1}`}
                                            className="object-contain"
                                        />
                                        <img
                                            src={BannerFilter}
                                            alt="배너 필터"
                                            className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
                                        />
                                    </div>
                                ) : (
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
                                )}

                                {/* 마케팅하기 문구 영역 */}
                                <div className="absolute -bottom-3 p-8 -left-3 flex flex-col items-start z-10 pointer-events-none">
                                    <div>
                                        <p className="text-white text-xl font-extrabold pb-2">
                                            {cap.title}
                                        </p>
                                        {cap.line1 && (
                                            <p className="text-white leading-tight">{cap.line1}</p>
                                        )}
                                        {cap.line2 && (
                                            <p className="text-white leading-tight">{cap.line2}</p>
                                        )}
                                    </div>

                                    {/* 버튼 렌더링 */}
                                    <div className="pt-4">
                                        {img.design_id === 99 ? (
                                            <div className="pointer-events-auto">
                                                <button
                                                    onClick={navAutoPage}
                                                    className="cursor-pointer border border-[#8A19D6] bg-[#8A19D6] rounded-xl px-8 py-2 flex items-center"
                                                >
                                                    <span className="text-white text-base">
                                                        사진 올리기
                                                    </span>
                                                    <img
                                                        src={require("../image/icon/camera_icon.png")}
                                                        alt="카메라 아이콘"
                                                        className="inline-block pl-2"
                                                    />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="pointer-events-auto flex gap-4">
                                                <div
                                                    onClick={navAutoPage}
                                                    className="cursor-pointer border-2 border-white rounded-xl px-8 py-2 flex items-center"
                                                >
                                                    <span className="text-white font-bold">
                                                        AI 마케팅하기
                                                    </span>
                                                    <img
                                                        src={AI}
                                                        alt="AI 아이콘"
                                                        className="inline-block pl-2"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>

            {tokenModalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50">
                    <div className="w-[84%] max-w-[360px] bg-white rounded-[24px] p-[24px]">
                        <h2 className="text-b1 text-text-default mb-[8px]">
                            토큰이 필요해요
                        </h2>
                        <p className="text-b2 text-text-subtle mb-[16px] leading-[1.5]">
                            AI 이미지를 만드려면 토큰이 필요합니다.
                            현재 보유한 토큰이 없어 이용이 어려워요.
                            토큰을 구매한 뒤 다시 이용해 주세요.
                        </p>

                        {/* 버튼 영역 */}
                        <SplitRowHalf
                            topType="fill"
                            topText="수신 거부"
                            bottomType="border"
                            bottomText="취소"
                        // onTop={handleConfirmReject}
                        // onBottom={handleCancelReject}
                        />
                    </div>
                </div>
            )}


        </div>
    );
};

export default AdsHeader;
