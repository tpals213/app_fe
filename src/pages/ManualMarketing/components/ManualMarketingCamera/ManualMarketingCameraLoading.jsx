import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const ManualMarketingCameraLoading = () => {
  const location = useLocation();
  const data = location.state; // 이전 페이지에서 넘겨준 데이터
  // const { store_business_number } = useParams(); // URL 파라미터
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const formData = new FormData();

      // ✅ 이미지 처리 분기: imageFile 또는 imageUrl
      if (data.imageFile) {
        formData.append("image", data.imageFile); // 파일 업로드
      } else if (data.imageUrl) {
        formData.append("image_url", data.imageUrl); // URL 업로드
      } else {
        console.error("이미지 정보가 없습니다.");
        alert("이미지 정보가 없습니다.");
        navigate(-1);
        return;
      }

      formData.append("channel", data.channel);
      formData.append("title", data.title);
      formData.append("age", data.age);
      formData.append("style", data.style);
      formData.append("category", data.category);
      formData.append("store_name", data.store_name);
      formData.append("road_name", data.road_name);
      formData.append("main", data.main);
      formData.append("temp", data.temp);

      try {
        const response = await axios.post(
          `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/manual/app/camera`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        navigate("/manual/marketing/camera/result", {
          state: { state: response.data, data: data.data }
        });
      } catch (error) {
        console.error("요청 실패:", error);
        alert("오류 발생");
        navigate(-1);
      }
    };

    fetchData();
  }, [
    data.imageFile,
    data.imageUrl,
    data.channel,
    data.title,
    data.age,
    data.style,
    data.category,
    data.store_name,
    data.road_name,
    data.main,
    data.temp,
    data.data,
    navigate
  ]);




  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col justify-center items-center">
      <div className="text-5xl text-purple-500 pb-8 animate-bounce">
        <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0z" />
        </svg>
      </div>
      <p className="text-center font-bold text-lg pb-2">토큰 1개가 소모됩니다.</p>
      <p className="text-center text-sm text-gray-500 pb-4">(잔여토큰 14/50)</p>
      <p className="text-center font-semibold pb-4">조금만 기다려주세요...</p>
      <p className="text-center font-bold text-lg pb-2">내 가게에 딱! 맞는</p>
      <div className="text-center font-bold text-lg">
        <div className="flex items-center space-x-2 text-gray-400 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
          <span>홍보메뉴를 분석중이에요</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-400 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
          <span>맞춤광고를 분석중이에요</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-400 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
          <span>스타일을 분석중이에요</span>
        </div>
      </div>
    </div>
  );
};

export default ManualMarketingCameraLoading;
