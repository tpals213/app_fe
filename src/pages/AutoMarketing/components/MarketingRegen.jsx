// src/pages/AutoMarketing/components/MarketingRegen.jsx

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { SingleButton } from "../../../assets/components/ButtonGroup";
import {
  SelectCard,
  SelectCardWithSub,
} from "../../../assets/components/SelectGroup";
import { HeaderIconLActionR } from "../../../assets/components/HeaderGroup";
import arrowleft from "../..//../assets/icons/Arrow/left.svg";
import { Chip } from "../../../assets/components/Chip";
import AgeSelectSheet from "../../Ads/components/BottomSheet/AgeSelectSheet";
import ChannelSelectSheet from "../../Ads/components/BottomSheet/ChannelSelectSheet";
import TitleSelectSheet from "../../Ads/components/BottomSheet/TitleSelectSheet";
import AIStyleOptionSheet from "../../Ads/components/BottomSheet/AIStyleOptionSheet";
// import useImageListStore from "../../../stores/imageList";
import Popup from "../../../assets/components/PopupGroup";
import { TwinColumn } from "../../../assets/components/ButtonGroup";
import checkOn from "../../../assets/icons/Select/check_checked.svg"
import checkOff from "../../../assets/icons/Select/check_unchecked.svg"
import { useToast } from "../../../hooks/useToast";

// ───────── 코드 ↔ 라벨 매핑 ─────────
const THEME_OPTIONS = ["매장 홍보", "상품 소개", "이벤트", "감사 인사"];

const TITLE_LABEL_MAP = {
  "1": "매장 홍보",
  "2": "상품 소개",
  "3": "이벤트",
  "4": "감사 인사",
};

const AGE_LABEL_MAP = {
  "1": "10대",
  "2": "20대",
  "3": "30대",
  "4": "40대",
  "5": "50대",
  "6": "60대 이상",
};

const AGE_CODE_BY_LABEL = Object.fromEntries(
  Object.entries(AGE_LABEL_MAP).map(([code, label]) => [label, code])
);

const STYLE_LABEL = {
  1: "3D 이미지",
  2: "실사 이미지",
  3: "캐릭터/만화",
  4: "레트로",
  5: "AI모델",
  6: "예술",
};

const norm = (s = "") => String(s).trim().replace(/\s+/g, "").toLowerCase();
const mapAiToTheme = (val) => {
  if (val == null) return null;
  const s = String(val).trim();
  const byCode = { "1": "매장 홍보", "2": "상품 소개", "3": "이벤트", "4": "감사 인사" };
  if (byCode[s]) return byCode[s];
  const hit = THEME_OPTIONS.find((t) => norm(t) === norm(s));
  return hit || null;
};

const mapAiAgeCodeToLabel = (aiAge) => {
  if (!aiAge) return "";
  const code = String(aiAge);
  return AGE_LABEL_MAP[code] || "";
};

// 채널 코드 → 시트 value
const mapAiChannelCodeToSheetValue = (code) => {
  const c = String(code);
  switch (c) {
    case "1":
      return "카카오톡";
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

// 시트 value → (channel, subChannel)
const fromSheetChannelValue = (selected) => {
  if (selected === "카카오톡") {
    return { channel: "카카오톡", subChannel: "" };
  }
  if (selected === "네이버 밴드" || selected === "네이버밴드") {
    return { channel: "네이버 밴드", subChannel: "" };
  }

  if (selected.startsWith("인스타")) {
    return {
      channel: "인스타그램",
      subChannel: selected.includes("스토리") ? "스토리" : "게시물",
    };
  }

  return { channel: selected, subChannel: "" };
};

// 현재 channel/subChannel → 시트 value
const toSheetChannelValue = (channel, subChannel) => {
  if (!channel) return "";

  if (channel === "카카오톡") return "카카오톡";
  if (channel === "네이버밴드" || channel === "네이버 밴드") return "네이버 밴드";

  if (channel === "인스타그램") {
    if (subChannel === "스토리") return "인스타 스토리";
    if (subChannel === "게시물") return "인스타 게시물";
  }
  return "";
};



const MarketingRegen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rawState = location.state || {};
  const data = rawState.data || rawState;
  const { showToast } = useToast();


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

  const [skipRegenPopup, setSkipRegenPopup] = useState(() => {
    try {
      const v = localStorage.getItem("re_popup");      
      console.log("repopup true", v)
      return v === "true";
    } catch {
      alert("popup 감지 못함")
      return false;
    }
  });

  // 🔹 “다시 생성하기” 버튼 클릭 시 → 팝업만 열기
  const handleRegenClick = () => {
    if (!canGoNext) return;

    // 이미 re_popup == true면 팝업 없이 바로 다음 단계
    if (skipRegenPopup) {
      handleNext();
      return;
    }
    // 아직 설정 안 됐으면 안내 팝업 한 번 띄움
    setPopupOpen(true);
  };

  const handleRegenConfirm = async () => {
    const userId = localStorage.getItem("user_id");

    // "다시 보지 않기" 체크 + 아직 re_popup 안 저장된 상태이면 서버/로컬에 저장
    if (noPopup && !skipRegenPopup && userId) {
      try {
        const res = await axios.post(`${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/re_popup`,
          {
            user_id: userId,
            re_popup: true,
          }
        );
        console.log("res", res);
      } catch (err) {
        console.log("re_popup save error", err);
      }
      localStorage.setItem("re_popup", "true");
      setSkipRegenPopup(true);
    }

    // 실제 재생성 진행
    handleNext();
    setPopupOpen(false);
  };

  const popupSubtitle = (
    <span  className="text-text-danger text-b2">
      * 이미지를 재생성할 경우 토큰이 차감됩니다.
    </span >
  );


  const {
    store_business_number,
    style: initStyle,
    title: initTitle,
    channel: initChannel,
    age: initAge,
    aiThumbnail,
    prompt,
    main,
    temp,
    store_name,
    detail_category_name,
    road_name,
    district_name,
    register_tag,
    custom_menu,
    ad_text,
    ad_text_override,
    copyright,
  } = data || {};
  
  const extractContentOnly = (copyright = "") => {
    if (!copyright) return "";

    const idx = copyright.indexOf("내용");
    if (idx === -1) return copyright.trim();

    return copyright
      .slice(idx)
      .replace(/^내용\s*:\s*/i, "")
      .trim();
  };

  // 즉시 생성에서 넘어온 텍스트
  const incomingText = useMemo(() => {
    if (copyright) {
      return extractContentOnly(copyright);
    }
    return (ad_text_override ?? ad_text ?? data?.customText ?? "").trim();
  }, [copyright, ad_text_override, ad_text, data?.customText]);

  // 🔹 AI 추천값 (로컬스토리지 기준)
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

  const aiAgeRaw = data?.aiAge ?? aiAgeLS ?? null;
  const aiChannelRaw = data?.aiChannel ?? aiChannelLS ?? null;
  const aiStyleRaw = data?.aiStyle ?? aiStyleLS ?? null;
  const aiTitleRaw = data?.aiTitle ?? aiTitleLS ?? null;

  const aiTitleLabelSafe = mapAiToTheme(aiTitleRaw);
  const aiTitleCodeSafe = useMemo(() => {
    if (!aiTitleLabelSafe) return "";
    const idx = THEME_OPTIONS.indexOf(aiTitleLabelSafe);
    return idx >= 0 ? String(idx + 1) : "";
  }, [aiTitleLabelSafe]);

  // 🔹 이미지 리스트 (스타일/썸네일용)
  // const { getImageList } = useImageListStore();
  // const storeBusinessNumber =
  //   data?.store_business_number ||
  //   (typeof localStorage !== "undefined"
  //     ? localStorage.store_business_number
  //     : null);

  // const imageManualList = storeBusinessNumber
  //   ? getImageList(storeBusinessNumber) || []
  //   : [];

  // ── 상태 초기값 세팅 ──────────────────────────────
  // 연령: 코드 → 라벨로 바꿔서 표시
  const [age, setAge] = useState(mapAiAgeCodeToLabel(initAge) || "");

  // 채널/서브채널: 코드 → 시트 value → (channel, subChannel)
  const initialSheetChannel = mapAiChannelCodeToSheetValue(initChannel);
  const initChannelObj = fromSheetChannelValue(initialSheetChannel);
  const [channel, setChannel] = useState(initChannelObj.channel || "");
  const [subChannel, setSubChannel] = useState(initChannelObj.subChannel || "");

  // 주제(테마) + 상세 텍스트
  const initialThemeLabel = (data?.ad_text_theme ?? TITLE_LABEL_MAP[String(initTitle)]) || "";
  const [theme, setTheme] = useState(initialThemeLabel);
  const [customText, setCustomText] = useState(copyright ?? ad_text_override ?? ad_text ?? data?.customText ?? "");

  // 스타일(코드), 프롬프트, 썸네일
  const [style, setStyle] = useState(initStyle || "");
  const [localPrompt, setLocalPrompt] = useState(prompt || "");
  // const [aiThumbnail, setAiThumbnail] = useState(data?.aiThumbnail || null);

  // 어떤 시트 열려있는지
  const [activeSheet, setActiveSheet] = useState(null);
  // const openSheet = (key) => setActiveSheet(key);
  const closeSheet = () => setActiveSheet(null);

  // 즉시 생성에서 들어온 값을 customText에 반영
  const userEditedRef = useRef(false); // 사용자가 수정했는지 여부(자동 덮어쓰기 방지)

  useEffect(() => {
    if (!incomingText) return;

    // 사용자가 아직 편집 안 했을 때만 자동 반영
    if (!userEditedRef.current) {
      setCustomText(incomingText);
    }
  }, [incomingText]);

  const incomingTheme = useMemo(() => {
    return (data?.ad_text_theme ?? TITLE_LABEL_MAP[String(initTitle)] ?? "").trim();
  }, [data?.ad_text_theme, initTitle]);

  useEffect(() => {
    if (!incomingTheme) return;
    // theme이 비어있을 때만 채우기(사용자 선택 덮어쓰기 방지)
    setTheme((prev) => (prev ? prev : incomingTheme));
  }, [incomingTheme]);

  // data 형태로도 넘겨야 하는 부분 (TitleSelectSheet, AIStyleOptionSheet용)
  const mergedData = {
    ...data,
    theme,
    customText,
    aiTitleText: customText,
    prompt: localPrompt,
    // aiThumbnail,
    category: data?.custom_menu ?? register_tag ?? data?.category,
    ad_text,
    ad_text_theme: theme,
    ad_text_override: customText || ad_text || "",
  };

  const updateData = (patch) => {
    if (patch.theme !== undefined) setTheme(patch.theme);
    if (patch.customText !== undefined)
      setCustomText(patch.customText || "");
    if (patch.prompt !== undefined && patch.prompt) {
      setLocalPrompt(patch.prompt);
    }
    // if (patch.aiThumbnail !== undefined)
    //   setAiThumbnail(patch.aiThumbnail);
    if (patch.style !== undefined)
      setStyle(String(patch.style));
  };

  // AI 자동 선택
  const handleAIAutoSelect = () => {
    // 1) 연령
    if (aiAgeRaw) {
      const ageLabel = mapAiAgeCodeToLabel(aiAgeRaw);
      if (ageLabel) {
        setAge(ageLabel);
      }
    }

    // 2) 채널
    if (aiChannelRaw) {
      const selectedForSheet = mapAiChannelCodeToSheetValue(aiChannelRaw);
      if (selectedForSheet) {
        const { channel: nextChannel, subChannel: nextSub } =
          fromSheetChannelValue(selectedForSheet);
        setChannel(nextChannel);
        setSubChannel(nextSub);
      }
    }

    // 3) 주제
    if (aiTitleLabelSafe) {
      setTheme(aiTitleLabelSafe);
    }

    // 4) 스타일 + 썸네일
    if (aiStyleRaw) {
      const s = String(aiStyleRaw);
      setStyle(s);

      try {
        localStorage.setItem("aiStyle", s);
      } catch (e) {
        console.warn("aiStyle localStorage set 실패", e);
      }

      // const candidates = imageManualList.filter(
      //   (img) => String(img.design_id) === s
      // );
      // if (candidates.length > 0) {
      //   const randomImg =
      //     candidates[Math.floor(Math.random() * candidates.length)];
      //   setAiThumbnail(randomImg.path);
      // }
    }
  };

  // AI 값과 동일한지 여부(칩 상태)
  const aiAgeLabel = mapAiAgeCodeToLabel(aiAgeRaw);
  const aiChannelSheetVal = mapAiChannelCodeToSheetValue(aiChannelRaw);
  const aiChannelObj = fromSheetChannelValue(aiChannelSheetVal);

  const isAIApplied =
    (age && age === aiAgeLabel) ||
    (channel &&
      channel === aiChannelObj.channel &&
      subChannel === aiChannelObj.subChannel) ||
    (style && String(style) === String(aiStyleRaw || "")) ||
    (theme && theme === aiTitleLabelSafe);


  // 버튼 활성 조건
  const isChannelValid =
    !!channel && (channel !== "인스타그램" || !!subChannel);
  const canGoNext = !!(age && isChannelValid && style);

  const handleReset = () => {
    userEditedRef.current = false;
    setAge("");
    setChannel("");
    setSubChannel("");
    setStyle("");
    setTheme("");
    setCustomText("");
    setLocalPrompt(prompt || "");
    setActiveSheet(null);
  };

  const handleBack = () => navigate(-1);

  // “이미지 생성하기” → regen/loading
  const handleNext = () => {
    if (!canGoNext) return;

    // 연령 코드 변환
    const ageCode =
      AGE_CODE_BY_LABEL[age] || String(initAge || "") || "";

    // 타이틀 코드 변환 (테마 기준)
    let titleCode = String(initTitle || "");
    if (theme) {
      const idx = THEME_OPTIONS.indexOf(theme);
      if (idx >= 0) titleCode = String(idx + 1);
    }

    // 채널 코드 변환
    // const channelCode = channelToCode(
    //   channel,
    //   subChannel,
    //   String(initChannel || "")
    // );

    // 스타일 코드는 이미 code string
    const styleCode = String(style || initStyle || "");

    const payload = {
      store_business_number,
      style: styleCode,
      title: titleCode,
      channel,
      subChannel,
      age: ageCode,
      prompt: localPrompt || prompt || "",
      main,
      temp,
      store_name,
      category: detail_category_name,
      road_name,
      district_name,
      register_tag,
      custom_menu,
      ad_text,
      ad_text_theme: theme || null,
      ad_text_override: customText || ad_text || "",
    };
    // console.log("maketingRegen의 ", payload)

    navigate("/manual/marketing/ai/loading", {
      state: payload,
    });
  };

  return (
    <div className="relative flex flex-col min-h-dvh bg-surface-default">
      {/* 헤더 */}
      <HeaderIconLActionR
        title="옵션 설정"
        actionText="초기화"
        onAction={handleReset}
        icon={arrowleft}
        onIconClick={handleBack}
      />

      {/* 내용 영역 */}
      <div className="flex-1 overflow-y-auto p-[16px]">
        <div className="flex items-center justify-between pb-[32px]">
          <h2 className="text-t2 font-semibold text-ink-default">
            옵션 설정
          </h2>
          <Chip
            chip="d"
            label="AI 자동 선택"
            status={"selected"}
            onClick={() => {
              if (isAIApplied) {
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
          {/* 홍보 고객(연령) */}
          <SelectCard
            label="홍보 고객"
            value={age}
            placeholder="연령대 선택"
            onClick={() => setActiveSheet("age")}
          />

          {/* 홍보 채널 */}
          <SelectCard
            label="홍보 채널"
            value={
              channel === "인스타그램"
                ? subChannel
                  ? `인스타 ${subChannel}`
                  : "인스타그램"
                : channel
            }
            placeholder="채널 선택"
            onClick={() => setActiveSheet("channel")}
          />

          {/* 맞춤 주제 */}
          <SelectCardWithSub
            label="맞춤 주제"
            value={theme}
            subLabel={customText || ""}
            subPlaceHolder="작성한 내용이 없습니다"
            placeholder="주제 선택"
            onClick={() => setActiveSheet("topic")}
          />

          {/* 이미지 스타일 */}
          <SelectCard
            label="이미지 스타일"
            value={STYLE_LABEL[String(style)] || ""}
            placeholder="스타일 선택"
            onClick={() => setActiveSheet("style")}
          />
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
        <SingleButton type="fill" disabled={!canGoNext} onClick={handleRegenClick}>
          이미지 생성하기
        </SingleButton>
      </div>

      {/* ───── 시트들 ───── */}

      {/* 연령 시트 */}
      <AgeSelectSheet
        isOpen={activeSheet === "age"}
        onClose={closeSheet}
        value={age}
        aiAge={aiAgeRaw}
        onConfirm={(nextAge) => {
          setAge(nextAge);
        }}
      />

      {/* 채널 시트 */}
      <ChannelSelectSheet
        isOpen={activeSheet === "channel"}
        onClose={closeSheet}
        value={toSheetChannelValue(channel, subChannel)}
        onConfirm={(selected) => {
          const { channel: nextChannel, subChannel: nextSub } =
            fromSheetChannelValue(selected);
          setChannel(nextChannel);
          setSubChannel(nextSub);
        }}
        height="h-[702px]"
      />

      {/* 맞춤 주제 시트 */}
      <TitleSelectSheet
        isOpen={activeSheet === "topic"}
        onClose={closeSheet}
        value={theme}
        aiTitle={aiTitleLabelSafe}
        aiReco={aiTitleCodeSafe}
        detailValue={customText}
        data={mergedData}
        exData={mergedData}
        updateData={updateData}
        onConfirm={({ theme: nextTheme, customText: nextText }) => {
          userEditedRef.current = true;
          setTheme(nextTheme);
          setCustomText(nextText || "");
          closeSheet();
        }}
        height="h-[702px]"
      />

      {/* 스타일 시트 */}
      <AIStyleOptionSheet
        isOpen={activeSheet === "style"}
        onClose={closeSheet}
        exData={mergedData}
        value={style}
        aiStyle={aiStyleRaw}
        updateData={updateData}
        onConfirm={({ style: pickedStyle, prompt: nextPrompt }) => {
          const s = String(pickedStyle);
          setStyle(s);
          if (nextPrompt) setLocalPrompt(nextPrompt);
          // if (aiThumbnail) setAiThumbnail(aiThumbnail);
          closeSheet();
        }}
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
              topText={"다시 생성하기"}   // ✅ 버튼 텍스트도 분기
              onTop={handleRegenConfirm}   // ✅ 위에서 만든 함수 사용
              bottomType={"empty"}
              bottomText={"취소"}
              onBottom={onOut}
            />
          </>
        }
      />
    </div>
  );
};

export default MarketingRegen;
