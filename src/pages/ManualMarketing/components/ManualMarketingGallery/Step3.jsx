import React, { useState, useEffect, useCallback } from "react";
import { SingleButton } from "../../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../../assets/components/SelectGroup";
import AgeSelectSheet from "../../../Ads/components/BottomSheet/AgeSelectSheet";
import ChanneSelectSheet from "../../../Ads/components/BottomSheet/ChannelSelectSheet";
import TitleSelectSheet from "../../../Ads/components/BottomSheet/TitleSelectSheet";
import CameraStyleSelectSheet from "../../../Ads/components/BottomSheet/CameraStyleSelectSheet"
import { HeaderIconLActionR } from "../../../../assets/components/HeaderGroup";
import { Chip } from "../../../../assets/components/Chip";
import arrowleft from "../../../../assets/icons/Arrow/left.svg";
import { useToast } from "../../../../assets/components/ToastGroup";
// import bgPrompts from "../ManualMarketingCamera/components/detailComponents/bgPrompts";

const ageMap = { "1": "10대", "2": "20대", "3": "30대", "4": "40대", "5": "50대", "6": "60대 이상" };
const channelMap = { "1": "카카오톡", "2": "인스타 스토리", "3": "인스타그램", "6": "네이버 밴드" };
const themeMap = { "1": "매장홍보", "2": "상품소개", "3": "이벤트" };
const styleMap = {
  "7": "원본 사용",
  "8": "배경 제거",
  "9": "배경 AI 변경",
  "10": "이미지 필터",
};

export default function Step3({
  data = {},
  updateData,
  onBack,
  onSubmit,
  image,
}) {
  const {
    age = "",
    channel = "",
    theme = "",
    customText = "",
    style = "",
    // bg_prompt = "",
    // filter = "" 
  } = data;
  const ex = data;

  const [activeSheet, setActiveSheet] = useState(null);
  const [initializedByAI, setInitializedByAI] = useState(false); // AI 기본 적용
  const aiAge = ageMap[localStorage.getItem("aiAge")] || "대상고객";
  const aiTitle = themeMap[localStorage.getItem("aiTitle")] || "맞춤주제";
  const aiChannel = channelMap[localStorage.getItem("aiChannel")] || "채널 선택";
  const imagePreview = image?.imagePreview;
  const { showToast } = useToast();

  const openSheet = (type) => setActiveSheet(type);
  const closeSheet = () => setActiveSheet(null);

  // AI 선택값으로 기본값 설정
  const isAiApplied =
    (!!aiAge && age === aiAge) ||
    (!!aiChannel && channel === aiChannel) ||
    (style === styleMap["7"]);

  const setField = (field, value) => {
    updateData && updateData({ [field]: value });
  };

  // ✅ 초기화 가능 여부 (값이 하나라도 있으면 true)
  const canReset =
    !!age ||
    !!channel ||
    !!theme ||
    !!customText ||
    !!style ||
    !!data.bg_prompt ||
    !!data.filter;

  const handleReset = () => {
    updateData &&
      updateData({
        age: "",
        channel: "",
        theme: "",
        customText: "",
        style: "",
        bg_prompt: "",
        filter: "",
      });
    setActiveSheet(null);
    setInitializedByAI(true); // 초기화 후에는 AI 자동 적용 막기

    showToast("초기화 되었습니다", {
      placement: "bottom",
      bottomOffset: "88px",
    });
  };

  const canGoNext = !!(age && channel && style);

  const handleNext = () => {
    if (!canGoNext) return;
    onSubmit && onSubmit(); // Gallery에서 navigate 처리
  };


  const handleAIAutoSelect = useCallback(() => {
    const patch = {};

    // 1) 연령
    if (aiAge) {
      patch.age = aiAge
    }

    // 2) 채널
    if (aiChannel) {
      patch.channel = aiChannel;
    }

    // 3) 주제(테마)
    if (aiTitle) {
      patch.theme = aiTitle;
    }

    // 4) 스타일
    patch.style = styleMap["7"];
    patch.bg_prompt = ""
    // patch.bg_prompt = bgPrompts["cafe"] ?? ""
    patch.filter = "";

    if (Object.keys(patch).length > 0) {
      updateData && updateData(patch);
    }
  }, [aiAge, aiChannel, aiTitle, updateData]);

  // 🔹 처음 진입 시, 유저 선택이 없고 AI 값이 있으면 자동 적용
  useEffect(() => {
    if (initializedByAI) return;

    const hasUserSelection = !!age || !!channel || !!style || !!theme;
    const hasAI =
      (aiAge && aiAge !== "대상고객") ||
      (aiChannel && aiChannel !== "채널 선택") ||
      (aiTitle && aiTitle !== "맞춤주제");

    if (!hasUserSelection && hasAI) {
      handleAIAutoSelect();
      setInitializedByAI(true);
    }
  }, [initializedByAI, age, channel, style, theme, aiAge, aiChannel, aiTitle, handleAIAutoSelect]);



  return (
    <div className="relative flex flex-col min-h-dvh bg-surface-default">
      <HeaderIconLActionR
        title=""
        actionText="초기화"
        onAction={canReset ? handleReset : undefined}
        icon={arrowleft}
        onIconClick={onBack}
      />

      <div className="flex-1 overflow-y-auto p-[16px]">
        <div className="flex items-center justify-between pb-[32px]">
          <h2 className="text-t2">옵션 설정</h2>
          <Chip
            chip="d"
            label="AI 자동 선택"
            // status="default"
            status={isAiApplied ? "selected" : "default"}
            onClick={() => {
              if (isAiApplied) {
                showToast("이미 선택되어 있습니다", {
                  placement: "bottom",
                  bottomOffset: "88px",
                });
              } else {
                handleAIAutoSelect();
              }
            }}
          />
        </div>

        <div className="flex flex-col gap-[16px]">
          <SelectCard
            label="홍보 고객"
            value={age}
            placeholder="고객 선택"
            onClick={() => openSheet("age")}
          />

          <SelectCard
            label="홍보 채널"
            value={channel}
            placeholder="채널 선택"
            onClick={() => openSheet("channel")}
          />

          <SelectCardWithSub
            label="맞춤 주제"
            subLabel={customText || ""}
            subPlaceholder="작성한 내용이 없습니다"
            value={theme}
            placeholder="주제 선택"
            onClick={() => openSheet("theme")}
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
      <AgeSelectSheet
        isOpen={activeSheet === "age"}
        value={age}
        aiAge={aiAge}
        onClose={closeSheet}
        onConfirm={(value) => {
          setField("age", value)
        }}
      />


      {/* 채널 */}
      <ChanneSelectSheet
        isOpen={activeSheet === "channel"}
        onClose={closeSheet}
        value={channel}
        onSelect={(opt) => setField("channel", opt)}
        height="h-[702px]"
      />

      {/* 주제 */}
      <TitleSelectSheet
        isOpen={activeSheet === "theme"}
        onClose={closeSheet}
        value={theme}
        aiTitle={aiTitle}
        detailValue={customText}
        data={data}
        exData={ex}
        updateData={updateData}
        onConfirm={({ theme, customText }) => {
          setField("theme", theme);
          setField("customText", customText);
        }}
        height="h-[702px]"
      />


      {/* 스타일 */}
      <CameraStyleSelectSheet
        isOpen={activeSheet === "style"}
        onClose={closeSheet}
        value={style}
        aiStyle={"원본 사용"}
        onConfirm={(value, bg_prompt, filter) => {
          setField("style", value);
          setField("bg_prompt", bg_prompt);
          setField("filter", filter);
        }}
        image={imagePreview}
      />
    </div>
  );
}
