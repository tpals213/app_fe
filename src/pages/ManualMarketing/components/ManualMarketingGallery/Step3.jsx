import React, { useState } from "react";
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

const ageMap = { "1": "10대", "2": "20대", "3": "30대", "4": "40대", "5": "50대", "6": "60대 이상" };
const channelMap = { "1": "카카오톡", "2": "인스타 스토리", "3": "인스타그램", "6": "네이버 밴드" };
const themeMap = { "1": "매장홍보", "2": "상품소개", "3": "이벤트" };
const styleMap = { "7": "원본 사용", "8": "배경만 제거", "9": "배경 AI변경", "10": "필터" };

export default function Step3({
  data = {},
  updateData,
  onBack,
  onSubmit,
}) {
  const {
    age = "",
    channel = "",
    theme = "",
    customText = "",
    style = "",
    bg_prompt = "",
    filter = "" } = data;
  const ex = data;

  const [activeSheet, setActiveSheet] = useState(null);
  const aiAge = ageMap[localStorage.getItem("aiAge")] || "대상고객";
  const aiChannel = channelMap[localStorage.getItem("aiChannel")] || "홍보채널";
  const aiTitle = themeMap[localStorage.getItem("aiTitle")] || "맞춤주제";
  const aiStyle = styleMap[localStorage.getItem("aiStyle")] || "스타일";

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
        theme: "",
        customText: "",
        style: "",
        bg_prompt: "",
        filter: "",
      });
    setActiveSheet(null);
  };

  const canGoNext = !!(age && channel && style);

  const handleNext = () => {
    if (!canGoNext) return;
    onSubmit && onSubmit(); // Gallery에서 navigate 처리
  };


  const handleAIAutoSelect = () => {
    //   const patch = {};

    //   // 1) 연령 AI 적용
    //   if (aiAge) {
    //     if (aiAge) {
    //       setAge(aiAge);
    //       patch.age = aiAge;   // 백엔드에도 라벨 기준으로 저장
    //       patch.aiAge = aiAge; // 필요하면 AI 코드도 같이 보관
    //     }
    //   }

    //   // 2) 채널 AI 적용 (aiChannelRaw 형태에 따라 분기)
    //   if (aiChannelRaw) {
    //     const selectedForSheet = mapAiChannelCodeToSheetValue(aiChannelRaw);
    //     if (selectedForSheet) {
    //       const { channel: nextChannel, subChannel: nextSub } =
    //         fromSheetChannelValue(selectedForSheet);

    //       setChannel(nextChannel);
    //       setSubChannel(nextSub);

    //       patch.channel = nextChannel;
    //       patch.subChannel = nextSub;
    //       patch.aiChannel = String(aiChannelRaw);
    //     }
    //   }

    //   // 3) 주제 AI 적용 (localStorage → aiTitleLabelSafe)
    //   if (aiTitleLabelSafe) {
    //     patch.theme = aiTitleLabelSafe;
    //     patch.aiTitle = String(aiTitleRaw);
    //   }

    //   // 4) 스타일 AI 적용
    //   if (aiStyleRaw) {
    //     const s = String(aiStyleRaw);
    //     setStyle(s);
    //     patch.style = s;
    //     patch.aiStyle = s;
    //   }

    //   if (Object.keys(patch).length > 0) {
    //     updateData(patch);
    //   }
  };



  return (
    <div className="relative flex flex-col min-h-dvh bg-surface-default">
      <HeaderIconLActionR
        theme=""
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
            subPlaceHolder="작성한 내용이 없습니다"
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
      />


      {/* 스타일 */}
      <CameraStyleSelectSheet
        isOpen={activeSheet === "style"}
        onClose={closeSheet}
        value={style}
        onConfirm={(value, bg_prompt, filter)=>{
          setField("style", value);
          setField("bg_prompt", bg_prompt);
          setField("filter", filter);
        }}
      />
    </div>
  );
}
