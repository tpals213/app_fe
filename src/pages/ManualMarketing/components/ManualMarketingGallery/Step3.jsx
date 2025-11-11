// src/pages/ManualMarketing/ManualMarketingGallery/Step3.jsx

import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { SingleButton } from "../../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../../assets/components/SelectGroup";
import { HeaderIconLActionR } from "../../../../assets/components/HeaderGroup";
import { Chip } from "../../../../assets/components/Chip";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";

// 예시 바텀시트
const CUSTOMER_OPTIONS = ["단골 고객", "신규 고객", "휴면 고객"];
const CHANNEL_OPTIONS = ["인스타그램", "카카오톡 채널", "네이버 밴드"];
const TOPIC_OPTIONS = ["신메뉴 출시", "이벤트 안내", "영업 시간 변경"];
const STYLE_OPTIONS = ["모던", "미니멀", "레트로", "감성 사진"];

export default function Step3() {
  const navigate = useNavigate();
  const location = useLocation();
  const rawState = location.state || {};
  const data = rawState.data || rawState;

  // 선택 값
  const [customer, setCustomer] = useState("");
  const [channel, setChannel] = useState("");
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("");

  // 어떤 바텀시트가 열려있는지
  const [activeSheet, setActiveSheet] = useState(null); // 'customer' | 'channel' | 'topic' | 'style' | null

  const openSheet = (type) => setActiveSheet(type);
  const closeSheet = () => setActiveSheet(null);

  // 초기화
  const handleReset = () => {
    setCustomer("");
    setChannel("");
    setTopic("");
    setStyle("");
    setActiveSheet(null);
  };

  // 버튼 활성 조건(필요에 맞게 조정)
  const canGoNext = !!(customer && channel && style);

  const handleBack = () => navigate(-1);

  const handleNext = () => {
    if (!canGoNext) return;
    navigate("/manual/marketing/camera/loading", {
      replace: true,
      state: {
        data: {
          ...data,
          customer,
          channel,
          topic,
          style,
        },
      },
    });
  };

  return (
    <div className="relative flex flex-col min-h-dvh bg-surface-default">
      {/* 헤더 (상단 고정 느낌) */}
      <HeaderIconLActionR
        title=""
        actionText="초기화"
        onAction={handleReset}
        icon={arrowleft}
        onIconClick={handleBack}
      />

      {/* 내용 영역 (스크롤) */}
      <div className="flex-1 overflow-y-auto p-[16px]">
        <div className="flex items-center justify-between pb-[32px]">
          <h2 className="text-t2">
            옵션 설정
          </h2>
          <Chip
            chip="d"
            label="AI 자동 선택"
            status="default"
          />
        </div>

        <div className="flex flex-col gap-[16px]">
          {/* 홍보 고객 */}
          <SelectCard
            label="홍보 고객"
            value={customer}
            placeholder="고객 선택"
            onClick={() => openSheet("customer")}
          />

          {/* 홍보 채널 */}
          <SelectCard
            label="홍보 채널"
            value={channel}
            placeholder="채널 선택"
            onClick={() => openSheet("channel")}
          />

          {/* 맞춤 주제 (서브타이틀 있는 버전) */}
          <SelectCardWithSub
            label="맞춤 주제"
            subLabel={topic || ""}
            subPlaceHolder="작성한 내용이 없습니다"
            value={topic}
            placeholder="주제 선택"
            onClick={() => openSheet("topic")}
          />

          {/* 이미지 스타일 (서브타이틀 없는 or 있는 건 취향대로) */}
          <SelectCard
            label="이미지 스타일"
            value={style}
            placeholder="스타일 선택"
            onClick={() => openSheet("style")}
          />
        </div>
      </div>

      {/* 하단 고정 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton
          type="fill"
          disabled={!canGoNext}
          onClick={handleNext}
        >
          이미지 생성하기
        </SingleButton>
      </div>

      {/* ───── 바텀시트: 예시용. 추후 대체 ───── */}

      {/* 홍보 고객 */}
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
              setCustomer(opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* 홍보 채널 */}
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
              setChannel(opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* 맞춤 주제 */}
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
              setTopic(opt);
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* 이미지 스타일 */}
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
              setStyle(opt);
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
