// src/pages/MyPage/CancelUserComplete.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import Smile from "../../../assets/icons/Cancel/Smile.svg"

const CancelUserComplete = () => {
  const navigate = useNavigate();

  const goToRegister = () => {
    // 탈퇴 완료 후 시작 화면(회원가입/로그인)으로 이동
    navigate("/ads/register?step=0", { replace: true });
  };

  return (
    <div className="flex flex-col min-h-dvh bg-surface-default px-[20px] pt-[24px] pb-[24px]">
      {/* 상단 닫기(X) 버튼 */}
      <div className="flex justify-start">
        <button
          type="button"
          onClick={goToRegister}
          className="w-[32px] h-[32px] flex items-center justify-center"
        >
          <span className="text-[24px] leading-none text-text-subtle">×</span>
        </button>
      </div>

      {/* 중앙 이모지 + 메시지 */}
      <section className="flex-1 flex flex-col items-center justify-center text-center">
        <img
            src={Smile}
        />

        <p className="text-t2 text-[#101014] font-semibold pt-12 mb-[12px]">
          회원 탈퇴가 완료되었어요
        </p>

        <p className="text-b1 text-text-subtler leading-[22px]">
          wizMarket을 이용해주셔서 감사합니다.
          <br />
          마음이 바뀌면 언제든 다시 돌아와주세요.
        </p>
      </section>

      {/* 하단 확인 버튼 */}
      <section className="mt-[24px]">
        <button
          type="button"
          onClick={goToRegister}
          className="w-full h-[56px] rounded-[16px] bg-surface-light-primary text-text-inverse text-b1 font-semibold"
        >
          확인
        </button>
      </section>
    </div>
  );
};

export default CancelUserComplete;
