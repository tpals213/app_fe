// src/components/TopBackButton.jsx
import React from "react";
import { HeaderIconL } from "../../../../assets/components/HeaderGroup";
import back from "../../../../assets/icons/Arrow/left.svg"

export default function TopBackButton({ show, onClick }) {
  if (!show) return null;
  return (
    <HeaderIconL
      title=""
      icon={back}
      onIconClick={onClick}
    />
  );
}
