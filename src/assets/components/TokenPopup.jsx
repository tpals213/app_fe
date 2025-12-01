// src/pages/.../TokenPopup.jsx
import React from "react";
import Popup from "./PopupGroup";
import { TwinColumn } from "../../assets/components/ButtonGroup";

export default function TokenPopup({ isOpen, onClose, onPurchase }) {
  return (
    <Popup
      isOpen={isOpen}
      title="토큰이 필요해요"
      subtitle={`AI 이미지를 만들려면 토큰이 필요합니다. 
        현재 보유한 토큰이 없어 이용이 어려워요.
        토큰을 구매한 뒤 다시 이용해 주세요.`}
      renderButtons={
        <TwinColumn
          bottomText="닫기"
          bottomType="empty"
          topText="토큰 구매하기"
          onTop={onPurchase}
          onBottom={onClose}
        />
      }
    />
  );
}
