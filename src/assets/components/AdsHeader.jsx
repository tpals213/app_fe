import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import AdsAlarm from "./AdsAlarm";
import AdsSideBar from "./AdsSideBar";
import AI from "../icon/star_icon.png";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FiMenu } from "react-icons/fi"; // 상단에 추가


const AdsHeader = ({ imageList, data, showPop, setShowPop }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const userId = localStorage.getItem("user_id");
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const sendGenerateRequest = async () => {
      try {
        const response = await axios.post(
          `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/profile`,
          { userId },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const imageUrl = response.data.profile_image?.profile_image;
        setProfile(imageUrl || "/assets/profile/default_profile.png");  // ✅ 기본 이미지로 설정
      } catch (error) {
        console.error("프로필 이미지 불러오기 오류:", error);
        setProfile("/assets/profile/default_profile.png");  // ✅ 예외 상황도 기본 이미지
      }
    };

    sendGenerateRequest();
  }, [userId]);



  // 슬라이드 인덱스에 따라 바뀌는 문구
  const captions = [
    {
      title: "AI 추천 마케팅",
      line1: "청명한 오늘, 20대 고객에게",
      line2: "인스타 스토리에 지브리스타일로",
      line3: "마케팅해보기",
    },
    {
      title: "직접 사진을 올려보세요!",
      line1: "매장사진이나 상품 사진을 직접촬영",
      line2: "하거나 이미지를 올려보세요.",
      line3: "AI가 알아서 마케팅해드립니다.",
    },
    // {
    //   title: "AI 추천 마케팅",
    //   line1: "비 오는 날, 30대 직장인 공략!",
    //   line2: "실사 이미지로 감성 자극",
    //   line3: "마케팅해보기",
    // },
    // {
    //   title: "AI 추천 마케팅",
    //   line1: "맑은 오후, 10대 타깃 전략",
    //   line2: "키치한 3D 스타일로",
    //   line3: "이목 집중 유도",
    // },
  ];

  const hardcodedImage = {
    path: require("../../assets/main/main.png"),
    design_id: 99
  };

  const mergedImageList = imageList.length === 1 ? [...imageList, hardcodedImage] : imageList;

  const navMyPage = () => {
    navigate(`/mypage`, { state: data });
  }

  const navAutoPage = () => {
    const currentImage = mergedImageList[activeIndex];

    // 하드코딩 이미지일 경우에는 다른 페이지 or 무시 or 다르게 처리
    if (currentImage.design_id === 99) {
      navigate(`/manual/marketing`, {
        state: {
          ...data,
          fromHeader: true,
        },
      });
      return;
    }
    const prompt = imageList[activeIndex]?.prompt || "";  // 안전하게 접근
    const design_id = imageList[activeIndex]?.design_id || "";  // 안전하게 접근

    navigate(`/auto/marketing/prompt/loading`, {
      state: {
        data: data,
        prompt: prompt,
        designId: design_id
      },
    });
  };

  return (
    <div className="relative w-full ">
      {/* Swiper 영역 */}
      <div className="relative w-full ">
        <Swiper
          modules={[Pagination]}
          pagination={{
            el: ".custom-pagination",
            clickable: true,
            bulletClass: "custom-bullet",
            bulletActiveClass: "custom-bullet-active",
          }}
          // loop={imageList.length > 1}  // ✅ 슬라이드 2개 이상일 때만 loop 활성화
          loop={mergedImageList.length > 1}  // 하드코딩(임시)
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)} // ✅ realIndex 사용
          className="w-full h-full relative"
          touchEventsTarget="container"
        >
          {mergedImageList.map((img, index) => (
            <SwiperSlide key={index} className="relative">
              {img.design_id === 99 ? (
                <div
                  className="w-full min-h-[412px] flex items-center justify-center"
                  style={{ background: "radial-gradient(circle, #D2D2D2 0%, #6C6C6C 100%)" }}
                >
                  <div className="w-full h-full flex items-center justify-center px-4">
                    <img
                      src={img.path}
                      alt="직접 업로드 이미지"
                      className="object-contain"
                      style={{
                        // ✅ 너비 1.5배, 높이 5배
                        transformOrigin: "center",       // ✅ 중앙 기준으로 확대
                      }}
                    />
                  </div>
                </div>
              ) : (
                <img
                  src={img.path}
                  alt={`추천 이미지 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              )}
            </SwiperSlide>
          ))}
        </Swiper>



        {/* 페이지네이션 */}
        <div className="custom-pagination absolute bottom-4 left-0 right-0 flex justify-center z-20"></div>
      </div>

      {/* 버튼 영역 */}
      <div className="absolute top-0 left-0 right-0 flex justify-between items-start p-8 z-20">
        <button
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="z-10"
        >
          <FiMenu className="w-6 h-6 text-white" />
        </button>

        <div className="flex items-center space-x-4 z-10">
          <AdsAlarm data={data} />
          <button onClick={navMyPage}>
            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
              <img
                src={profile || "/assets/profile/default_profile.png"}
                alt="마이페이지 아이콘"
                className="w-6 h-6 rounded-full"
              />
            </div>
          </button>
        </div>
      </div>

      {/* 마케팅하기 문구 영역 */}
      <div className="absolute bottom-1 p-8 left-0 right-0 flex flex-col items-start z-10 pointer-events-none">
        <div>
          <p className="text-white text-3xl font-extrabold pb-2">
            {captions[activeIndex]?.title}
          </p>
          <p className="text-white text-lg">{captions[activeIndex]?.line1}</p>
          <p className="text-white text-lg">{captions[activeIndex]?.line2}</p>
          <p className="text-white text-lg">{captions[activeIndex]?.line3}</p>
        </div>

        {/* 버튼 렌더링 */}
        <div className="pt-4">
          {mergedImageList[activeIndex]?.design_id === 99 ? (
            <div className="pointer-events-auto">
              <button
                onClick={navAutoPage}
                className="cursor-pointer border border-[#7864F9] bg-[#7864F9] rounded-xl px-4 py-2  flex items-center"
              >
                <span className="text-white text-base">사진 올리기</span>
                <img src={require("../icon/camera_icon.png")} alt="카메라 아이콘" className="inline-block pl-2" />
              </button>
            </div>
          ) : (
            <div className="pointer-events-auto flex gap-4">
              <div
                onClick={navAutoPage} // 또는 원하는 클릭 함수
                className="cursor-pointer border border-[#7864F9] bg-[#7864F9] rounded-xl px-4 py-2  flex items-center"
              >
                <span className="text-white text-base">마케팅하기</span>
                <img
                  src={AI}
                  alt="AI 아이콘"
                  className="inline-block pl-2"
                />
              </div>
              <div
                onClick={() => setShowPop(!showPop)}
                className="cursor-pointer border border-[#7864F9] bg-[#7864F9] rounded-xl px-4 py-2  flex items-center"
              >
                <span className="text-white text-base">꿀팁 보기</span>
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

      {/* 사이드바 및 배경 오버레이 */}
      <AdsSideBar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} data={data} />
      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40"
        ></div>
      )}
    </div>
  );
};

export default AdsHeader;
