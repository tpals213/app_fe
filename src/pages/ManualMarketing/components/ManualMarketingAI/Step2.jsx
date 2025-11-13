// src/pages/ManualMarketing/ManualMarketingGallery/Step2.jsx

import React, { useState, useEffect, useMemo } from "react";
import { SingleButton } from "../../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../../assets/components/SelectGroup";
import { HeaderIconLActionR } from "../../../../assets/components/HeaderGroup";
import { useUIState } from "../../../../bridges/uiStateContext";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";
import { Chip } from "../../../../assets/components/Chip";

import AgeSelectSheet from "../../../Ads/components/BottomSheet/AgeSelectSheet";
import ChannelOptionSheetWithImage from "../../../Ads/components/BottomSheet/ChannelSelectSheet";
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

  const ex = exData ?? data; // ← exData 없으면 data로 대체
  // 🔹 localStorage + props 통합 읽기 (로컬 우선)
  const readLS = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const aiAgeLS = useMemo(() => readLS("aiAge"), []);
  const aiChannelLS = useMemo(() => readLS("aiChannel"), []);
  const aiStyleLS = useMemo(() => readLS("aiStyle"), []);
  const aiTitleLS = useMemo(() => readLS("aiTitle"), []);

  const aiAgeRaw = aiAge ?? data?.aiAge ?? aiAgeLS ?? null;
  const aiChannelRaw = aiChannel ?? data?.aiChannel ?? aiChannelLS ?? null;
  const aiTitleRaw = aiTitle ?? data?.aiTitle ?? aiTitleLS ?? null;
  const aiStyleRaw = aiStyle ?? data?.aiStyle ?? aiStyleLS ?? null;

  // ★ customer → age 로 변경 (폼도 age 사용)
  const [age, setAge] = useState(data.age || "");
  const [channel, setChannel] = useState(data.channel || "");
  const [subChannel, setSubChannel] = useState(data.subChannel || "");
  const [style, setStyle] = useState(data.style || "");
  const [activeSheet, setActiveSheet] = useState(null);
  const openSheet = (key) => setActiveSheet(key);
  const closeSheet = () => setActiveSheet(null);

  // 현재 상태(channel, subChannel) -> 시트에서 쓸 값
  const toSheetChannelValue = (channel, subChannel) => {
    if (!channel) return "";

    if (channel === "카카오톡") return "카카오톡";
    if (channel === "네이버밴드" || channel === "네이버 밴드") return "네이버 밴드";

    if (channel === "인스타그램") {
      if (subChannel === "스토리") return "인스타 스토리";
      if (subChannel === "게시물 피드") return "인스타 게시물";
    }
    return "";
  };

  // 시트에서 고른 값 -> { channel, subChannel } (백엔드 규격에 맞게)
  const fromSheetChannelValue = (selected) => {
    if (selected === "카카오톡") {
      return { channel: "카카오톡", subChannel: "" };
    }
    if (selected === "네이버 밴드" || selected === "네이버밴드") {
      return { channel: "네이버밴드", subChannel: "" };
    }

    if (selected.startsWith("인스타")) {
      return {
        channel: "인스타그램",
        subChannel: selected.includes("스토리") ? "스토리" : "게시물 피드",
      };
    }

    // 혹시 모를 예외용
    return { channel: selected, subChannel: "" };
  };

  // 🔹 aiChannel 코드 → 채널 BottomSheet에서 쓰는 문자열로 변환
  const mapAiChannelCodeToSheetValue = (code) => {
    const c = String(code);
    switch (c) {
      case "1":
        return "카카오톡"; // 인스타 피드
      case "2":
        return "인스타 스토리";
      case "3":
        return "인스타 게시물";
      case "6":
        return "네이버 밴드";
      default:
        return "";
    }
  };

  // 초기화
  const handleReset = () => {
    setAge("");
    setChannel("");
    setSubChannel("");
    setStyle("");
    setActiveSheet(null);

    updateData({
      age: "",
      channel: "",
      subChannel: "",
      style: "",
      theme: "",
      customText: "",
    });
  };

  const handleAIAutoSelect = () => {
    console.log("AI AUTO >>>", {
      aiAge,
      aiChannel,
      aiTitle,
      aiStyle,
    });
    const patch = {};

    // 1) 연령 AI 적용
    if (aiAgeRaw) {
      const ageLabel = mapAiAgeCodeToLabel(aiAgeRaw);
      if (ageLabel) {
        setAge(ageLabel);
        patch.age = ageLabel;   // 백엔드에도 라벨 기준으로 저장
        patch.aiAge = aiAgeRaw; // 필요하면 AI 코드도 같이 보관
      }
    }

    // 2) 채널 AI 적용 (aiChannelRaw 형태에 따라 분기)
    if (aiChannelRaw) {
      const selectedForSheet = mapAiChannelCodeToSheetValue(aiChannelRaw);
      if (selectedForSheet) {
        const { channel: nextChannel, subChannel: nextSub } =
          fromSheetChannelValue(selectedForSheet);

        setChannel(nextChannel);
        setSubChannel(nextSub);

        patch.channel = nextChannel;
        patch.subChannel = nextSub;
        patch.aiChannel = String(aiChannelRaw);
      }
    }

    // 3) 주제 AI 적용 (localStorage → aiTitleLabelSafe)
    if (aiTitleLabelSafe) {
      patch.theme = aiTitleLabelSafe;
      patch.aiTitle = String(aiTitleRaw);
    }

    // 4) 스타일 AI 적용
    if (aiStyleRaw) {
      const s = String(aiStyleRaw);
      setStyle(s);
      patch.style = s;
      patch.aiStyle = s;
    }

    if (Object.keys(patch).length > 0) {
      updateData(patch);
    }
  };

  // 채널 유효성 (인스타일 경우 subChannel 필수)
  const isChannelValid =
    !!channel && (channel !== "인스타그램" || !!subChannel);

  // 다음 활성 조건: 연령 + 채널 + 스타일
  const canGoNext = !!(age && isChannelValid && style);

  const handleNext = () => {
    if (!canGoNext) return;

    const patch = {
      age, // ★ customer 대신 age로 저장
      channel,
      subChannel: channel === "인스타그램" ? subChannel : "",
      style,
      aiAge: aiAgeRaw ?? null,
      aiChannel: aiChannelRaw ?? null,
    };

    // 부모 state 갱신 (formData.age 포함)
    updateData(patch);
    // 부모에서 이미지 생성 / 페이지 이동 처리
    onNext?.(patch);
  };

  const AGE_LABEL_MAP = {
    "1": "10대",
    "2": "20대",
    "3": "30대",
    "4": "40대",
    "5": "50대",
    "6": "60대 이상",
  };

  const mapAiAgeCodeToLabel = (aiAge) => {
    if (!aiAge) return "";
    const code = String(aiAge);
    return AGE_LABEL_MAP[code] || "";
  };

  const STYLE_LABEL = {
    1: "3D 이미지",
    2: "실사 이미지",
    3: "캐릭터/만화",
    4: "레트로",
    5: "AI모델",
    6: "예술",
  };

  // 로컬스토리지 기준으로만 aiTitle 사용
  const THEME_OPTIONS = ["매장홍보", "상품소개", "이벤트"];
  const norm = (s = "") => String(s).trim().replace(/\s+/g, "").toLowerCase();
  const mapAiToTheme = (val) => {
    if (val == null) return null;
    const s = String(val).trim();
    const byCode = { "1": "매장홍보", "2": "상품소개", "3": "이벤트" };
    if (byCode[s]) return byCode[s];
    const hit = THEME_OPTIONS.find((t) => norm(t) === norm(s));
    return hit || null;
  };
  const aiTitleLabelSafe = mapAiToTheme(aiTitleRaw); // "매장홍보"|...
  const aiTitleCodeSafe = useMemo(() => {
    if (!aiTitleLabelSafe) return "";
    const idx = THEME_OPTIONS.indexOf(aiTitleLabelSafe);
    return idx >= 0 ? String(idx + 1) : "";
  }, [aiTitleLabelSafe]);

  // 페이지 들어오자마자 주제 비어 있으면 로컬 추천값을 기본으로 세팅
  // useEffect(() => {
  //   if (!data?.theme && aiTitleLabelSafe) {
  //     updateData?.({ theme: aiTitleLabelSafe });
  //   }
  // }, [aiTitleLabelSafe, data?.theme, updateData]);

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
          <Chip
            chip="d"
            label="AI 자동 선택"
            status={
              // 대충이라도 "AI 값이 어느 정도 들어간 상태"면 selected 로 보여주기
              age === mapAiAgeCodeToLabel(aiAgeRaw) ||
              style === String(aiStyleRaw || "") ||
              data.theme === aiTitleLabelSafe
                ? "selected"
                : "default"
            }
            onClick={handleAIAutoSelect}
          />
        </div>

        <div className="flex flex-col gap-[16px]">
          {/* 홍보 고객 (연령) */}
          <SelectCard
            label="홍보 고객"
            value={age} // ★ 연령 값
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
            value={STYLE_LABEL[String(style)] || ""}
            placeholder="스타일 선택"
            onClick={() => openSheet("style")}
          />
        </div>
      </div>

      {/* 🔻 연령 선택 BottomSheet */}
      <AgeSelectSheet
        isOpen={activeSheet === "age"}
        onClose={closeSheet}
        value={age}
        aiAge={aiAgeRaw}
        onConfirm={(nextAge) => {
          setAge(nextAge);
          updateData({ age: nextAge }); // ★ formData.age 갱신
        }}
      />

      {/* 홍보 채널 */}
      <ChannelOptionSheetWithImage
        isOpen={activeSheet === "channel"}
        onClose={closeSheet}
        value={toSheetChannelValue(channel, subChannel)}
        onConfirm={(selected) => {
          const { channel: nextChannel, subChannel: nextSub } =
            fromSheetChannelValue(selected);
          setChannel(nextChannel);
          setSubChannel(nextSub);
          updateData({ channel: nextChannel, subChannel: nextSub });
        }}
      />

      {/* 🔻 맞춤 주제 */}
      <TitleSelectSheet
        isOpen={activeSheet === "topic"}
        onClose={closeSheet}
        value={data.theme}
        aiTitle={aiTitleLabelSafe}
        aiReco={aiTitleCodeSafe}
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
        value={style}
        aiStyle={aiStyleRaw}
        updateData={(patch) => {
          updateData(patch);
          if (patch?.style != null) setStyle(String(patch.style));
        }}
        onConfirm={({ style: pickedStyle, prompt }) => {
          const s = String(pickedStyle);
          setStyle(s);
          updateData({ style: s, ...(prompt ? { prompt } : {}) });
          closeSheet();
        }}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton type="fill" disabled={!canGoNext} onClick={handleNext}>
          이미지 생성하기
        </SingleButton>
      </div>
    </div>
  );
}
