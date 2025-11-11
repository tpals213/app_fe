// src/pages/ManualMarketing/ManualMarketingGallery/Step2.jsx

import React, { useState, useEffect } from "react";
import { SingleButton } from "../../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../../assets/components/SelectGroup";
import { HeaderIconLActionR } from "../../../../assets/components/HeaderGroup";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { useUIState } from "../../../../bridges/uiStateContext";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";
import { Chip } from "../../../../assets/components/Chip";

import AgeSelectSheet from "../../../Ads/components/BottomSheet/AgeSelectSheet";
import AIStyleOptionSheet from "../../../Ads/components/BottomSheet/AIStyleOptionSheet";

const CHANNEL_OPTIONS = ["인스타그램", "카카오톡 채널", "네이버 밴드"];
const TOPIC_OPTIONS = ["신메뉴 출시", "이벤트 안내", "영업 시간 변경"];
const STYLE_OPTIONS = ["모던", "미니멀", "레트로", "감성 사진"];

export default function Step2({
  data,
  updateData,
  onBack,
  onNext,
  onHome,
  aiAge,
  aiChannel,
  aiStyle,
}) {
  const { registerPageBackHandler } = useUIState();

  // 하드웨어 뒤로가기 → step back
  useEffect(() => {
    if (!registerPageBackHandler) return;
    const unregister = registerPageBackHandler(() => onBack?.());
    return () => unregister();
  }, [onBack, registerPageBackHandler]);

  const aiAgeRaw = aiAge ?? data?.aiAge ?? null;
  const aiChannelRaw = aiChannel ?? data?.aiChannel ?? null;
  const aiStyleRaw = aiStyle ?? data.aiStyle ?? null;

  const [customer, setCustomer] = useState(data.customer || "");
  const [channel, setChannel] = useState(data.channel || "");
  const [subChannel, setSubChannel] = useState(data.subChannel || "");
  const [topic, setTopic] = useState(data.topic || "");
  const [style, setStyle] = useState(data.style || "");
  const [selectedStyle, setSelectedStyle] = useState(aiStyle || "");
  // 'age' | 'channel' | 'topic' | 'style' | null
  const [activeSheet, setActiveSheet] = useState(null);
  const openSheet = (key) => setActiveSheet(key);
  const closeSheet = () => setActiveSheet(null);

  // AI 채널 추천: 초기값만 채워주기 (선택 안 되어 있을 때)
  // useEffect(() => {
  //   if (channel || subChannel || !aiChannelRaw) return;

  //   const code = String(aiChannelRaw).trim();

  //   if (code === "1") {
  //     setChannel("카카오톡");
  //     updateData({ channel: "카카오톡", subChannel: "" });
  //   } else if (code === "6") {
  //     setChannel("네이버밴드");
  //     updateData({ channel: "네이버밴드", subChannel: "" });
  //   } else if (code === "3") {
  //     setChannel("인스타그램");
  //     setSubChannel("게시물 피드");
  //     updateData({ channel: "인스타그램", subChannel: "게시물 피드" });
  //   } else if (code === "2") {
  //     setChannel("인스타그램");
  //     setSubChannel("스토리");
  //     updateData({ channel: "인스타그램", subChannel: "스토리" });
  //   } else {
  //     setChannel("인스타그램");
  //     setSubChannel("스토리");
  //     updateData({ channel: "인스타그램", subChannel: "스토리" });
  //   }
  // }, [aiChannelRaw, channel, subChannel, updateData]);

  // 초기화
  const handleReset = () => {
    setCustomer("");
    setChannel("");
    setSubChannel("");
    setTopic("");
    setStyle("");
    setActiveSheet(null);

    updateData({
      customer: "",
      channel: "",
      subChannel: "",
      topic: "",
      style: "",
    });
  };

  // 채널 유효성 (인스타일 경우 subChannel 필수)
  const isChannelValid =
    !!channel && (channel !== "인스타그램" || !!subChannel);

  // 다음 활성 조건: 연령 + 채널 + 스타일
  const canGoNext = !!(customer && isChannelValid && style);

  const handleNext = () => {
    if (!canGoNext) return;

    updateData({
      customer,
      channel,
      subChannel: channel === "인스타그램" ? subChannel : "",
      topic,
      style,
      aiAge: aiAgeRaw ?? null,
      aiChannel: aiChannelRaw ?? null,
    });

    onNext();
  };

  // ChannelSelectSheet에서 쓸 핸들러
  const handleSelectChannel = (ch) => {
    setChannel(ch);
    updateData({ channel: ch });
  };

  const handleSelectSubChannel = (sub) => {
    setSubChannel(sub);
    updateData({ subChannel: sub });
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
          {/* 홍보 고객 (연령) */}
          <SelectCard
            label="홍보 고객"
            value={customer}
            placeholder="연령대 선택"
            onClick={() => openSheet("age")}
          />

          {/* 홍보 채널 */}
          <SelectCard
            label="홍보 채널"
            value={channel}
            placeholder="채널 선택"
            onClick={() => openSheet("channel")}
          />

          {/* 맞춤 주제 */}
          <SelectCardWithSub
            label="맞춤 주제"
            subLabel={topic || ""}
            subPlaceHolder="작성한 내용이 없습니다"
            value={topic}
            placeholder="주제 선택"
            onClick={() => openSheet("topic")}
          />

          {/* 이미지 스타일 */}
          <SelectCard
            label="이미지 스타일"
            value={style}
            placeholder="스타일 선택"
            onClick={() => openSheet("style")}
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton type="fill" disabled={!canGoNext} onClick={handleNext}>
          이미지 생성하기
        </SingleButton>
      </div>

      {/* 🔻 연령 선택 BottomSheet */}
      <AgeSelectSheet
        isOpen={activeSheet === "age"}
        onClose={closeSheet}
        value={customer}
        aiAge={aiAgeRaw}
        onConfirm={(age) => {
          setCustomer(age);
          updateData({ customer: age });
        }}
      />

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

      {/* 🔻 맞춤 주제 */}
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
              updateData({ topic: opt });
              closeSheet();
            }}
          >
            {opt}
          </button>
        ))}
      </BottomSheet>

      {/* 🔻 이미지 스타일 */}
      <BottomSheet
        isOpen={activeSheet === "style"}
        onClose={closeSheet}
        title="" // 내부에서 타이틀 렌더하니까 빈 값
      >
        <AIStyleOptionSheet
          exData={data}                 // store_business_number 포함된 객체
          aiStyle={data?.aiStyle ?? null}
          initialStyle={style}
          onConfirm={({ style: pickedStyle, prompt }) => {
            // 선택 완료 시 Step2 state + data 업데이트
            setStyle(pickedStyle);
            updateData({ style: pickedStyle, prompt });
          }}
          onClose={closeSheet}
        />
      </BottomSheet>
    </div>
  );
}
