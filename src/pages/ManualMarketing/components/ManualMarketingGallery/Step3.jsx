import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { SingleButton, TwinColumn } from "../../../../assets/components/ButtonGroup";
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
import { useToast } from "../../../../hooks/useToast";
import Popup from "../../../../assets/components/PopupGroup";
import checkOn from "../../../../assets/icons/Select/check_checked.svg"
import checkOff from "../../../../assets/icons/Select/check_unchecked.svg"

const ageMap = { "1": "10대", "2": "20대", "3": "30대", "4": "40대", "5": "50대", "6": "60대 이상" };
const channelMap = { "1": "카카오톡", "2": "인스타 스토리", "3": "인스타 게시물", "6": "네이버 밴드" };
const themeMap = { "1": "매장 홍보", "2": "상품 소개", "3": "이벤트" };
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
  const location = useLocation();
  const isRegen = location.state?.isRegen === true; // 재생성 플로우 여부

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

  const [skipRegenPopup, setSkipRegenPopup] = useState(() => {
    if (!isRegen) return false;
    try {
      const v = localStorage.getItem("re_popup");
      return v === "true";
    } catch {
      return false;
    }
  });

  // 팝업창
  const [popupOpen, setPopupOpen] = useState(false);
  const onOut = () => {
    setPopupOpen(false);
  }
  const [noPopup, setNoPopup] = useState(false); // 기본: 체크 ON
  // const popupLocal = localStorage.getItem("popup");
  const NoPopup = () => {
    setNoPopup((prev) => !prev);
  };

  const popupSubtitle = (
    <div className="space-y-1 text-b2">
      <p className="text-text-danger text-b2">
        * 이미지를 재생성할 경우 토큰이 차감됩니다.
      </p>
    </div>
  );

  // placeholder는 AI 추천값으로 보지 않기
  const aiAgeValue = aiAge === "대상고객" ? "" : aiAge;
  const aiChannelValue = aiChannel === "채널 선택" ? "" : aiChannel;
  const aiTitleValue = aiTitle === "맞춤주제" ? "" : aiTitle;

  // "AI 자동 선택" = 비어있는 값만 채우는 patch
  const aiAutoPatch = useMemo(() => {
    const patch = {};

    // 1) 연령: 비어있을 때만
    if (!age && aiAgeValue) patch.age = aiAgeValue;

    // 2) 채널: 비어있을 때만
    if (!channel && aiChannelValue) patch.channel = aiChannelValue;

    // 3) 주제: 비어있을 때만
    if (!theme && aiTitleValue) patch.theme = aiTitleValue;

    // 4) 스타일: 비어있을 때만(기본 "원본 사용")
    if (!style) {
      patch.style = styleMap["7"];
      patch.bg_prompt = "";
      patch.filter = "";
    }

    return patch;
  }, [age, channel, theme, style, aiAgeValue, aiChannelValue, aiTitleValue]);

  // "이미 선택됨" = 이번에 채울 게 없음
  const isAiApplied = Object.keys(aiAutoPatch).length === 0;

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

    showToast("초기화되었습니다", {
      placement: "bottom",
      bottomOffset: "88px",
    });
  };

  const canGoNext = !!(age && channel && style);

  const handleNext = async () => {
    if (!canGoNext) return;

    const userId = localStorage.getItem("user_id");

    // 이번에 "다시 보지 않기" 체크했고, 아직 서버에 저장 안 되어 있으면
    if (noPopup && !skipRegenPopup && userId) {
      try {
        await axios.post(`${ process.env.REACT_APP_FASTAPI_ADS_URL}/ads/re_popup`, {
          user_id: userId,
          re_popup: true,
        });
        localStorage.setItem("re_popup", "true");
        setSkipRegenPopup(true);
      } catch (err) {
        console.log("re_popup save error", err);
      }
    }

    
    onSubmit && onSubmit(); // Gallery에서 navigate 처리
    setPopupOpen(false);
  };

  const handleRegenClick  = () => {
    if (!canGoNext) return;

    if (!isRegen) {
      onSubmit && onSubmit();
      return;
    }

    if (skipRegenPopup) {
      handleNext();
      return;
    }
    setPopupOpen(true);
  };


  const handleAIAutoSelect = useCallback(() => {
    if (Object.keys(aiAutoPatch).length === 0) return;
    updateData && updateData(aiAutoPatch);
  }, [aiAutoPatch, updateData]);

  // 🔹 처음 진입 시, 유저 선택이 없고 AI 값이 있으면 자동 적용
  useEffect(() => {
    if (initializedByAI) return;

    const hasUserSelection = !!age || !!channel || !!style || !!theme;
    const hasAI = !!aiAgeValue || !!aiChannelValue || !!aiTitleValue;

    if (!hasUserSelection && hasAI && !isAiApplied) {
      handleAIAutoSelect();
      setInitializedByAI(true);
    }
  }, [initializedByAI, age, channel, style, theme, aiAgeValue, aiChannelValue, aiTitleValue, isAiApplied, handleAIAutoSelect]);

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
            status="selected"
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
          onClick={handleRegenClick}
        >
          이미지 생성하기
        </SingleButton>
      </div>

      <AgeSelectSheet
        isOpen={activeSheet === "age"}
        value={age}
        aiAge={aiAge}
        onClose={closeSheet}
        onConfirm={(value) => {
          setField("age", value)
        }}
      />

      <ChanneSelectSheet
        isOpen={activeSheet === "channel"}
        onClose={closeSheet}
        value={channel}
        onSelect={(opt) => setField("channel", opt)}
        height="h-[702px]"
      />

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
        height="h-[720px]"
        image={imagePreview}
      />

      
      <Popup
        isOpen={popupOpen}
        onClose={onOut}
        title={"다시 생성하기"}        // ✅ 동적 타이틀
        subtitle={popupSubtitle}  // ✅ 동적 서브텍스트
        renderButtons={
          <>
            <button
              type="button"
              className="flex items-center p-[24px] pb-[16px]"
              onClick={NoPopup}
            >
              <img
                src={noPopup ? checkOn : checkOff}
                alt=""
                className="pr-[8px]"
              />
              <span className="text-b1 text-text-default">
                다시 보지 않기
              </span>
            </button>
            <TwinColumn
              topType={"fill"}
              topText={"다시 생성하기"}
              onTop={handleNext}
              bottomType={"empty"}
              bottomText={"취소"}
              onBottom={onOut}
            />
          </>
        }
      />
    </div>
  );
}
