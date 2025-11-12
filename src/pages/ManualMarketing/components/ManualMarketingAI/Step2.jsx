// src/pages/ManualMarketing/ManualMarketingGallery/Step2.jsx

import React, { useState, useEffect, useMemo } from "react";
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
import TitleSelectSheet from "../../../Ads/components/BottomSheet/TitleSelectSheet";
import AIStyleOptionSheet from "../../../Ads/components/BottomSheet/AIStyleOptionSheet";


const CHANNEL_OPTIONS = ["인스타그램", "카카오톡 채널", "네이버 밴드"];

export default function Step2({
  data,
  updateData,
  onBack,
  onNext,
  onHome,
  aiAge,
  aiChannel,
  aiTitle,
  aiStyle,
  exData,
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
  const aiTitleRaw = aiTitle ?? data?.aiTitle ?? null;
  const aiStyleRaw = aiStyle ?? data.aiStyle ?? null;
  const ex = exData ?? data; // ← exData 없으면 data로 대체

  const [customer, setCustomer] = useState(data.customer || "");
  const [channel, setChannel] = useState(data.channel || "");
  const [subChannel, setSubChannel] = useState(data.subChannel || "");
  // const [topic, setTopic] = useState(data.topic || "");
  const [style, setStyle] = useState(data.style || "");
  // const [selectedStyle, setSelectedStyle] = useState(aiStyle || "");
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
    // setTopic("");
    setStyle("");
    setActiveSheet(null);

    updateData({
      customer: "",
      channel: "",
      subChannel: "",
      // topic: "",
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
      // topic,
      style,
      aiAge: aiAgeRaw ?? null,
      aiChannel: aiChannelRaw ?? null,
    });

    onNext();
  };

  // ChannelSelectSheet에서 쓸 핸들러
  // const handleSelectChannel = (ch) => {
  //   setChannel(ch);
  //   updateData({ channel: ch });
  // };

  // const handleSelectSubChannel = (sub) => {
  //   setSubChannel(sub);
  //   updateData({ subChannel: sub });
  // };
  
  const STYLE_LABEL = { 1:"3D 이미지", 2:"실사 이미지", 3:"캐릭터/만화", 4:"레트로", 5:"AI모델", 6:"예술" };
  // const displayStyle = STYLE_LABEL[String(style || aiStyleRaw)] || "스타일 선택";

// 로컬스토리지 기준으로만 aiTitle 사용
  const THEME_OPTIONS = ["매장홍보", "상품소개", "이벤트"];
  const norm = (s="") => String(s).trim().replace(/\s+/g,"").toLowerCase();
  const mapAiToTheme = (val) => {
    if (val == null) return null;
    const s = String(val).trim();
    const byCode = { "1":"매장홍보", "2":"상품소개", "3":"이벤트" };
    if (byCode[s]) return byCode[s];
    const hit = THEME_OPTIONS.find(t => norm(t) === norm(s));
    return hit || null;
  };
  const aiTitleRawFromLS = useMemo(() => {
    try { return localStorage.getItem("aiTitle"); } catch { return null; }
  }, []);
  const aiTitleLabelSafe = mapAiToTheme(aiTitleRawFromLS);                 // "매장홍보"|...
  const aiTitleCodeSafe  = useMemo(() => {
    if (!aiTitleLabelSafe) return "";
    const idx = THEME_OPTIONS.indexOf(aiTitleLabelSafe);
    return idx >= 0 ? String(idx + 1) : "";
  }, [aiTitleLabelSafe]);

  // 페이지 들어오자마자 주제 비어 있으면 로컬 추천값을 기본으로 세팅
  useEffect(() => {
    if (!data?.theme && aiTitleLabelSafe) {
      updateData?.({ theme: aiTitleLabelSafe });
    }
  }, [aiTitleLabelSafe, data?.theme, updateData]);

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
            value={data.theme || ""}
            subLabel={data.customText || ""}
            subPlaceHolder="작성한 내용이 없습니다"
            placeholder="주제 선택"
            onClick={() => openSheet("topic")}
          />

          {/* 이미지 스타일 */}
          <SelectCard
            label="이미지 스타일"
            // value={style}
            value={STYLE_LABEL[String(style || aiStyleRaw)] || "스타일 선택"}
            placeholder="스타일 선택"
            onClick={() => openSheet("style")}
          />
        </div>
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
      <TitleSelectSheet
        isOpen={activeSheet === "topic"}
        onClose={closeSheet}
        value={data.theme}
        // aiTitle={data.aiReco || aiTitleRaw}
        aiTitle={aiTitleLabelSafe}   // ← 라벨 폴백에 aiTitleRaw 사용
        aiReco={aiTitleCodeSafe}     // ← 코드 폴백에 aiTitleRaw 사용
        detailValue={data.customText || data.aiTitleText || ""}
        data={data}
        exData={ex}
        updateData={updateData}
        onConfirm={({ theme, customText }) => {
          updateData({ theme, customText });
          closeSheet();
        }}
      />

      {/* 🔻 이미지 스타일 */}
        <AIStyleOptionSheet
          isOpen={activeSheet === "style"}
          onClose={closeSheet}
          exData={data}
          aiStyle={style || aiStyleRaw}
          updateData={(patch) => {
            updateData(patch);
            if (patch?.style != null) setStyle(String(patch.style));
           }}
          onConfirm={({ style: pickedStyle, prompt }) => {
            const s = String(pickedStyle)
            setStyle(s);
            updateData({ style: s, ...(prompt ? { prompt } : {}) });
            closeSheet();
          }}
          // onClose={closeSheet}
          // updateData={updateData}
        />
        

      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton type="fill" disabled={!canGoNext} onClick={handleNext}>
          이미지 생성하기
        </SingleButton>
      </div>
    </div>
  );
}
