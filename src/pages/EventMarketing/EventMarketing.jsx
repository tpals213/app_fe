import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import event from "../../assets/image/evnet/evnet.svg";
import shine from "../../assets/image/evnet/Shines.svg";
import calender from "../../assets/image/evnet/calendar.svg";
import arrowleft from "../../assets/icons/Arrow/left.svg";
import { HeaderIconL } from "../../assets/components/HeaderGroup";


const EventMarketing = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state;
  const storeBusinessNumber = data.store_business_number;

  const redirectGallery = () => {
    navigate(`/event/marketing/gallery`, { state: data });
    };

  const redirectAI = () => {
    navigate(`/event/marketing/ai`, { state: { data } });
  };

  const onHome = () => {
        navigate("/ads/main", { state: { storeBusinessNumber } });
    }

  return (
    <div className="min-h-screen">
      <HeaderIconL
        title="이벤트 만들기"
        icon={arrowleft}
        onIconClick={onHome}
      />

      <div className="pt-[40px] items-center flex flex-col">
        <img src={event} alt="이벤트" className="pb-[20px]"/>
        <div className="pt-[8px] text-center">
          <p className="text-b1 text-text-subtler">홍보용, 포스트용</p>
          <p className="text-t2 text-text-default"><span className="text-text-primary">가게 홍보 이벤트</span>를 만들어봐요</p>
        </div>
      </div>

      <div className="grid grid-cols-2 pt-[40px] justify-center gap-[12px] px-[12px]">
        <button className="bg-surface-light-subtle rounded-[16px] px-[12px] flex flex-col items-center" onClick={redirectGallery}>
            <img src={calender} alt="캘린더" className="pt-[16px]" />
            <div className="py-[16px] text-center text-t4 text-text-subtle">내 사진 사용하기</div>
        </button>
        <button className="bg-surface-light-subtle rounded-[16px] px-[12px] flex flex-col items-center" onClick={redirectAI}>
            <img src={shine} alt="shine" className="pt-[16px]" />
            <div className="py-[16px] text-center text-t4 text-text-subtle">AI로 만들기</div>
        </button>
          
          <div className="pt-[32px] text-c2 text-text-subtler text-center">
            <span className="text-c1">내가 가지고 있는 사진</span><br />또는<br />
            <span className="text-c1">지금 촬영한 사진</span>으로<br />
            홍보용 이미지 만들기
          </div>
          <div className="pt-[32px] text-c2 text-text-subtler text-center">
            <span className="text-c1">AI 자동 추천</span><br />또는<br />
            <span className="text-c1">내가 선택한 옵션</span>으로<br />
            홍보용 이미지 만들기
          </div>
      </div>
      
    </div>
  );
};

export default EventMarketing;
