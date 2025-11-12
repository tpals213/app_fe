// src/pages/ManualMarketing/ManualMarketingGallery/Step3.jsx

import React, { useState } from "react";
import { SingleButton } from "../../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../../assets/components/SelectGroup";
import { HeaderIconLActionR } from "../../../../assets/components/HeaderGroup";
import { Chip } from "../../../../assets/components/Chip";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import AgeSelectSheet from "../../../Ads/components/BottomSheet/AgeSelectSheet";
import CameraStyleOptionSheet from "../../../Ads/components/BottomSheet/CameraStyleSelectSheet";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";

// 채널/주제만 기본 BottomSheet 사용
const CHANNEL_OPTIONS = ["카카오톡", "인스타그램 피드", "네이버 밴드"];
const TOPIC_OPTIONS = ["매장홍보", "상품소개", "이벤트"];

export default function Step3({
  data = {},
  updateData,
  onBack,
  onSubmit,
}) {
  const { age = "", channel = "", title = "", style = "" } = data;

  const [activeSheet, setActiveSheet] = useState(null); // 'age' | 'channel' | 'title' | 'style' | null

  const openSheet = (type) => setActiveSheet(type);
  const closeSheet = () => setActiveSheet(null);

  const setField = (field, value) => {
    updateData && updateData({ [field]: value });
  };

  const handleReset = () => {
    updateData &&
      updateData({
        age: "",
        channel: "",
        title: "",
        style: "",
      });
    setActiveSheet(null);
  };

  const canGoNext = !!(age && channel && style);

  const handleNext = () => {
    if (!canGoNext) return;
    onSubmit && onSubmit(); // Gallery에서 navigate 처리
  };

  return (
    <div className="relative flex flex-col min-h-dvh bg-surface-default">
      {/* 헤더 */}
      <HeaderIconLActionR
        title=""
        actionText="초기화"
        onAction={handleReset}
        icon={arrowleft}
        onIconClick={onBack}
      />

      {/* 내용 */}
      <div className="flex-1 overflow-y-auto p-[16px]">
        <div className="flex items-center justify-between pb-[32px]">
          <h2 className="text-t2">옵션 설정</h2>
          <Chip chip="d" label="AI 자동 선택" status="default" />
        </div>

        <div className="flex flex-col gap-[16px]">
          {/* 홍보 고객 → AgeSelectSheet */}
          <SelectCard
            label="홍보 고객"
            value={age}
            placeholder="고객 선택"
            onClick={() => openSheet("age")}
          />

          {/* 홍보 채널 (기본 BottomSheet 유지) */}
          <SelectCard
            label="홍보 채널"
            value={channel}
            placeholder="채널 선택"
            onClick={() => openSheet("channel")}
          />

          {/* 맞춤 주제 */}
          <SelectCardWithSub
            label="맞춤 주제"
            subLabel={title || ""}
            subPlaceHolder="작성한 내용이 없습니다"
            value={title}
            placeholder="주제 선택"
            onClick={() => openSheet("title")}
          />

          {/* 이미지 스타일 → CameraStyleOptionSheet */}
          <SelectCard
            label="이미지 스타일"
            value={style}
            placeholder="스타일 선택"
            onClick={() => openSheet("style")}
          />
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton
          type="fill"
          disabled={!canGoNext}
          onClick={handleNext}
        >
          이미지 생성하기
        </SingleButton>
      </div>

      {/* === 커스텀 시트 연결 영역 === */}

      {/* 홍보 고객: AgeSelectSheet 사용 */}
      <AgeSelectSheet
        isOpen={activeSheet === "age"}
        onClose={closeSheet}
        value={age}
        // aiAge={aiAgeRaw}
        onConfirm={(value) => {
          setField("age", value);
        }}
      />

      {/* 이미지 스타일: CameraStyleOptionSheet 사용 */}
      <CameraStyleOptionSheet
        isOpen={activeSheet === "style"}
        onClose={closeSheet}
        value={style}
        onConfirm={(value) => {
          setField("style", value);
        }}
      />

      {/* === 기본 BottomSheet: 채널 === */}
      <BottomSheet
        isOpen={activeSheet === "channel"}
        onClose={closeSheet}
        title="홍보 채널 선택"
      >
        {CHANNEL_OPTIONS.map((opt) => (
          <button
            key={opt}
            className="w-full text-left py-3 text-b1 text-ink-default"
            onClick={() => {
              setField("channel", opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* === 기본 BottomSheet: 주제 === */}
      <BottomSheet
        isOpen={activeSheet === "title"}
        onClose={closeSheet}
        title="맞춤 주제 선택"
      >
        {TOPIC_OPTIONS.map((opt) => (
          <button
            key={opt}
            className="w-full text-left py-3 text-b1 text-ink-default"
            onClick={() => {
              setField("title", opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>
    </div>
  );
}
