import React, { useState } from "react";
import { SingleButton } from "../../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../../assets/components/SelectGroup";
import { HeaderIconLActionR } from "../../../../assets/components/HeaderGroup";
import { Chip } from "../../../../assets/components/Chip";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";

const CUSTOMER_OPTIONS = ["10대", "20대", "30대"];
const CHANNEL_OPTIONS = ["카카오톡", "인스타그램 피드", "네이버 밴드"];
const TOPIC_OPTIONS = ["매장홍보", "상품소개", "이벤트"];
const STYLE_OPTIONS = ["원본 사용", "배경만 제거", "레트로", "감성 사진"];

export default function Step3({
  data = {},
  updateData,
  onBack,
  onSubmit,
}) {
  const { customer = "", channel = "", topic = "", style = "" } = data;

  const [activeSheet, setActiveSheet] = useState(null);

  const openSheet = (type) => setActiveSheet(type);
  const closeSheet = () => setActiveSheet(null);

  const setField = (field, value) => {
    updateData && updateData({ [field]: value });
  };

  const handleReset = () => {
    updateData &&
      updateData({
        customer: "",
        channel: "",
        topic: "",
        style: "",
      });
    setActiveSheet(null);
  };

  const canGoNext = !!(customer && channel && style);

  const handleNext = () => {
    if (!canGoNext) return;
    onSubmit && onSubmit(); // Gallery에서 navigate 처리
  };

  return (
    <div className="relative flex flex-col min-h-dvh bg-surface-default">
      <HeaderIconLActionR
        title=""
        actionText="초기화"
        onAction={handleReset}
        icon={arrowleft}
        onIconClick={onBack}
      />

      <div className="flex-1 overflow-y-auto p-[16px]">
        <div className="flex items-center justify-between pb-[32px]">
          <h2 className="text-t2">옵션 설정</h2>
          <Chip chip="d" label="AI 자동 선택" status="default" />
        </div>

        <div className="flex flex-col gap-[16px]">
          <SelectCard
            label="홍보 고객"
            value={customer}
            placeholder="고객 선택"
            onClick={() => openSheet("customer")}
          />

          <SelectCard
            label="홍보 채널"
            value={channel}
            placeholder="채널 선택"
            onClick={() => openSheet("channel")}
          />

          <SelectCardWithSub
            label="맞춤 주제"
            subLabel={topic || ""}
            subPlaceHolder="작성한 내용이 없습니다"
            value={topic}
            placeholder="주제 선택"
            onClick={() => openSheet("topic")}
          />

          <SelectCard
            label="이미지 스타일"
            value={style}
            placeholder="스타일 선택"
            onClick={() => openSheet("style")}
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton
          type="fill"
          disabled={!canGoNext}
          onClick={handleNext}
        >
          이미지 생성하기
        </SingleButton>
      </div>

      {/* 고객 */}
      <BottomSheet
        isOpen={activeSheet === "customer"}
        onClose={closeSheet}
        title="홍보 고객 선택"
      >
        {CUSTOMER_OPTIONS.map((opt) => (
          <button
            key={opt}
            className="w-full text-left py-3 text-b1 text-ink-default"
            onClick={() => {
              setField("customer", opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* 채널 */}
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

      {/* 주제 */}
      <BottomSheet
        isOpen={activeSheet === "topic"}
        onClose={closeSheet}
        title="맞춤 주제 선택"
      >
        {TOPIC_OPTIONS.map((opt) => (
          <button
            key={opt}
            className="w-full text-left py-3 text-b1 text-ink-default"
            onClick={() => {
              setField("topic", opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* 스타일 */}
      <BottomSheet
        isOpen={activeSheet === "style"}
        onClose={closeSheet}
        title="이미지 스타일 선택"
      >
        {STYLE_OPTIONS.map((opt) => (
          <button
            key={opt}
            className="w-full text-left py-3 text-b1 text-ink-default"
            onClick={() => {
              setField("style", opt);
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
