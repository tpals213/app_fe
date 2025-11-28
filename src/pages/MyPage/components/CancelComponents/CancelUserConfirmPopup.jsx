// src/pages/MyPage/components/CancelUserConfirmPopup.jsx
import React from "react";

const CancelUserConfirmPopup = ({ open, onConfirm, onCancel }) => {
  if (!open) return null;

  return (
    <div onClick={onCancel} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-[320px] max-w-[calc(100%-40px)] rounded-[24px] bg-surface-default px-[30px] pt-[20px] pb-[16px] shadow-lg bg-white">
        <h2 className="text-t3 text-text-default mb-[8px]">
          정말로 탈퇴하시겠어요?
        </h2>
        <p className="text-b2 text-text-subtler mb-[20px]">
          회원 탈퇴 시 계정 정보 및 보유 중인 토큰이
          삭제되어 복구가 불가능합니다.
        </p>

        <div className="space-y-[8px]">
          {/* 탈퇴 버튼 (연한 빨간 배경 + 빨간 텍스트) */}
          <button
            type="button"
            onClick={onConfirm}
            className="w-full h-[48px] rounded-xl bg-[#FAEAEA] text-b1 text-text-danger"
          >
            탈퇴
          </button>

          {/* 계속 사용 버튼 (보라색 라인) */}
          <button
            type="button"
            onClick={onCancel}
            className="w-full h-[48px] rounded-xl border border-btn-secondary-border bg-surface-default text-b1 text-text-primary"
          >
            계속 사용
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelUserConfirmPopup;
