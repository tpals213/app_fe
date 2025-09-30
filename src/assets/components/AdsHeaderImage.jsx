import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import AdsSideBar from "./AdsSideBar";
import AI from "../image/icon/star_icon.png";
import { useNavigate } from "react-router-dom";
import AppManualBottomSheet from "./AppManualBottomSheet";
import axios from "axios";
import BottomSheet from "../../pages/AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import BannerFilter from "../image/main/banner_gr.png"

const AdsHeader = ({ imageList, data }) => {
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [showSheet, setShowSheet] = useState(false);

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

    const normalizedImageList = Array.isArray(imageList)
        ? imageList
        : [imageList];

    // 슬라이드 인덱스에 따라 바뀌는 문구
    const captions = [
        {
            title: "오늘의 AI 추천 마케팅",
            line1:
                "#" + displayAge + " #" + displayChannel + " #" + displayStyle,
        },
        {
            title: "내 사진을 올려보세요!",
        },
        {
            title: "오늘의 리포트를 확인해보세요",
        },
        {
            title: "좋은 가게에도 홍보루틴이 필요합니다.",
            line1: "AI 가 대신 올려주는 스마트 마케팅 wizAD,",
            line2: "점주님은 장사에만 집중하세요",
        },
        // {
        //   title: "AI 추천 마케팅",
        //   line1: "맑은 오후, 10대 타깃 전략",
        //   line2: "키치한 3D 스타일로",
        //   line3: "이목 집중 유도",
        // },
    ];

    const hardcodedImage = {
        path: require("../../assets/image/main/header.png"),
        design_id: 99,
    };

    const headerImage2 = {
        path: require("../../assets/image/main/headerImage2.gif"),
        design_id: 100,
    };

    const headerImage3 = {
        path: require("../../assets/image/main/headerImage3.png"),
        design_id: 101,
    };

    const mergedImageList = [
        ...normalizedImageList,
        hardcodedImage,
        headerImage2,
        headerImage3,
    ];

    // const navMyPage = () => {
    //   navigate(`/mypage`, { state: data });
    // }

    const navAutoPage = () => {
        const currentImage = mergedImageList[activeIndex];

        if (currentImage.design_id === 99) {
            navigate(`/manual/marketing`, {
                state: { ...data, fromHeader: true },
            });
            return;
        }
        if (currentImage.design_id === 100) {
            // 앱 사용법 보기 처리 등
            return;
        }

        navigate(`/auto/marketing/prompt/loading`, {
            state: {
                data: data,
            },
        });
    };

    const handleTabChange = async () => {
        try {
            const payload = {
                store_business_id: data.store_business_number,
            };

            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_REPORT_URL}/report/get/store/uuid`,
                payload,
                {
                    headers: { "Content-Type": "application/json" },
                }
            );

            const { uuid } = response.data
            const REPORT_PATH = `/wizmarket/report/${encodeURIComponent(uuid)}`;
            const REPORT_URL = `${process.env.REACT_APP_REPORT}${REPORT_PATH}?uuid=${encodeURIComponent(uuid)}`;
            // // ✅ Android WebView 환경이면 native로 열기 요청
            // if (window.Android?.openExternalLink) {
            //     window.Android.openExternalLink(REPORT_URL);
            // } else {
            //     // ✅ 일반 브라우저 환경
            //     window.open(REPORT_URL, '_blank', 'noopener,noreferrer');
            // }
            navigate(`/inapp?url=${encodeURIComponent(REPORT_URL)}`);
        } catch (error) {
            console.error("리포트 열기 실패:", error);
            alert("리포트 조회 중 오류가 발생했습니다.");
        }
    };

    return (
        <div className="relative w-full px-4">
            {/* Swiper 영역 */}
            <div className="">
                <Swiper
                    modules={[Pagination]}
                    pagination={{
                        el: ".custom-pagination",
                        clickable: true,
                        bulletClass: "short-bullet",
                        bulletActiveClass: "short-bullet-active",
                    }}
                    loop={mergedImageList.length > 1}
                    onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    className="w-full aspect-[1.6/1] relative rounded-2xl overflow-hidden" // ✅ 비율 고정
                    touchEventsTarget="container"
                >
                    {mergedImageList.map((img, index) => (
                        <SwiperSlide
                            key={index}
                            className="relative w-full h-full"
                        >
                            {index === 1 && img.design_id === 99 ? (
                                <div
                                    className="w-full h-full flex items-center justify-center rounded-xl"
                                    style={{
                                        background:
                                            " linear-gradient(113.87deg, rgba(182, 109, 255, 0.7) 17.59%, rgba(109, 66, 153, 0.7) 100.03%)",
                                    }}
                                >
                                    <img
                                        src={img.path}
                                        alt={`직접 업로드 이미지 ${index + 1}`}
                                        className="w-4/5 h-4/5 object-contain"
                                    />
                                    <img src={BannerFilter} alt="배너 필터"
                                        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10" />
                                </div>
                            ) : index === 2 && img.design_id === 100 ? (
                                <div
                                    className="w-full h-full flex items-center justify-center rounded-xl"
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
                                        className=" object-contain"
                                    />
                                    <img src={BannerFilter} alt="배너 필터"
                                        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10" />
                                </div>
                            ) : (
                                <div className="relative w-full h-full rounded-xl overflow-hidden">
                                    {/* 이미지 */}
                                    <img
                                        src={img.path}
                                        alt={`슬라이드 이미지 ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />

                                    {/* 그라디언트 오버레이 */}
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
                                        {captions[index]?.title}
                                    </p>
                                    <p className="text-white leading-tight">
                                        {captions[index]?.line1}
                                    </p>
                                    <p className="text-white leading-tight">
                                        {captions[index]?.line2}
                                    </p>

                                </div>

                                {/* 버튼 렌더링 */}
                                <div className="pt-4">
                                    {mergedImageList[index]?.design_id ===
                                        99 ? (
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
                                    ) : mergedImageList[index]?.design_id ===
                                        100 ? (
                                        <div className="pointer-events-auto">
                                            <button
                                                type="button"
                                                onClick={handleTabChange}
                                                className="cursor-pointer border border-[#8A19D6] bg-[#8A19D6] rounded-xl px-8 py-2 flex items-center"
                                            >
                                                <span className="text-white text-base">
                                                    리포트 보기
                                                </span>
                                            </button>
                                        </div>
                                    ) : mergedImageList[index]?.design_id ===
                                        101 ? (
                                        <div className="pointer-events-auto">
                                            <button
                                                // onClick={navManualPage} // 예시: 다른 동작을 원할 경우 별도 함수
                                                onClick={() =>
                                                    setShowSheet(true)
                                                }
                                                className="cursor-pointer border border-[#8A19D6] bg-[#8A19D6] rounded-xl px-8 py-2 flex items-center"
                                            >
                                                <span className="text-white text-base">
                                                    앱 사용법 보기
                                                </span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="pointer-events-auto flex gap-4">
                                            <div
                                                onClick={navAutoPage}
                                                className="cursor-pointer border-2 border-white rounded-xl px-8 py-2 flex items-center"
                                            >
                                                <span className="text-white font-bold">
                                                    광고 만들기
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
                    ))}
                </Swiper>
                {/* 페이지네이션 */}
                <div className="custom-pagination absolute bottom-0 left-0 right-0 flex justify-center z-10 transform translate-y-6"></div>
            </div>

            {/* 사이드바 및 배경 오버레이 */}
            <AdsSideBar
                isOpen={isSidebarOpen}
                onClose={() => setSidebarOpen(false)}
                data={data}
            />
            {isSidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/50 z-40"
                ></div>
            )}
            <BottomSheet
                isOpen={showSheet}
                onClose={() => setShowSheet(false)}
                height="h-[63vh]"
            >
                <AppManualBottomSheet onClose={() => setShowSheet(false)} />
            </BottomSheet>
        </div>
    );
};

export default AdsHeader;
