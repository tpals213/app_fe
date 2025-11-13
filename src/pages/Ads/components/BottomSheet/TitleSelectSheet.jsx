// src/pages/ManualMarketing/ManualMarketingGallery/components/Step4Sheet.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import BottomSheet from "../../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import { SplitRowQuarter } from "../../../../assets/components/ButtonGroup";
import { Chip } from "../../../../assets/components/Chip";
import ClearTextArea from "../../../CommonComponents/ClearTextArea";
import trash from "../../../../assets/icons/System/delete.svg"

const THEME_OPTIONS = ["매장홍보", "상품소개", "이벤트"];

// ── helpers ─────────────────────────────────────────────
const norm = (s = "") => String(s).trim().replace(/\s+/g, "").toLowerCase();
const sanitize = (x) => {
  const s = String(x ?? "").trim();
  return s === "" || s === "null" || s === "undefined" ? "" : s;
};
// "1|2|3" 또는 라벨 → 정확 라벨
function mapAiToTheme(val) {
  if (val == null) return null;
  const s = String(val).trim();
  const byCode = { "1": "매장홍보", "2": "상품소개", "3": "이벤트" };
  if (byCode[s]) return byCode[s];
  const hit = THEME_OPTIONS.find((t) => norm(t) === norm(s));
  return hit || null;
}

// 안내문
function GuidanceByTheme({ theme }) {
  const COPY = {
    매장홍보: { title: "매장 홍보 내용(선택 작성)", required: false, hint: "위치/편의/특징을 작성해주세요." },
    상품소개: { title: "상품 소개 내용", required: true, hint: "위치/편의/특징을 작성해주세요." },
    이벤트:   { title: "이벤트 내용(선택 작성)", required: false, hint: "진행중인 이벤트를 작성해주세요." },
    default:  { title: "광고 내용", required: false, hint: "위치/편의/특징을 작성해주세요." },
  };
  const item = COPY[theme] ?? COPY.default;
  return (
    <div className="flex flex-col gap-[8px]">
      <p className="text-t3 text-text-default">
        {item.title}
        {item.required && <span className="text-text-danger"> (필수 작성)</span>}
      </p>
      <p className="text-b1 text-text-subtler">{item.hint}</p>
    </div>
  );
}

/**
 * props
 * - isOpen, onClose
 * - value, detailValue
 * - aiTitle, aiReco
 * - data, exData, updateData
 * - onConfirm({ theme, customText })
 */
export default function TitleSelectSheet({
  isOpen,
  onClose,
  value,
  detailValue,
  aiTitle,
  aiReco,
  data,
  exData,
  updateData,
  onConfirm,
}) {
  // 추천값: aiTitle 우선, 없으면 aiReco
  const recommendedTheme = useMemo(
    () => mapAiToTheme(sanitize(aiTitle)) || mapAiToTheme(sanitize(aiReco)),
    [aiTitle, aiReco]
  );

  // 최초 추천값을 고정해 배지/선택이 흔들리지 않도록 함
  const recommendedRef = useRef(null);
  useEffect(() => {
    if (!recommendedRef.current && recommendedTheme) {
      recommendedRef.current = recommendedTheme;
    }
  }, [recommendedTheme]);
  const frozenReco = recommendedRef.current || recommendedTheme || null;

  const [selectedTheme, setSelectedTheme] = useState("");
  const [customText, setCustomText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // 열릴 때: 추천 우선 → 없으면 value 사용
  useEffect(() => {
    if (!isOpen) return;

    const raw = sanitize(value);
    const explicit = mapAiToTheme(raw) || raw; // 숫자/라벨 모두 허용
    const exists = !!explicit && THEME_OPTIONS.some((t) => norm(t) === norm(explicit));

    // 우선순위: 사용자 값(value)이 있으면 그걸 사용, 없으면 추천값
    const initial = exists
      ? (THEME_OPTIONS.find((t) => norm(t) === norm(explicit)) || "")
      : (frozenReco || "");

    setSelectedTheme(initial);
    setCustomText(detailValue ?? "");
    setIsLoading(false);

    // 부모에 theme이 없으면 초기 선택값 반영
    if (!data?.theme && initial) {
      updateData?.({ theme: initial });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, value, detailValue, frozenReco]);

  const isValid =
    !!selectedTheme &&
    (selectedTheme !== "상품소개" || (customText && customText.trim() !== ""));

  const handleSave = () => {
    if (!isValid) return;
    onConfirm?.({ theme: selectedTheme, customText });
    onClose?.();
  };

  // AI 자동 생성 (요구사항 그대로: data.theme 기반 + updateData로 반영)
  const genMarketingCopy = async () => {
    const themeToUse = data?.theme || selectedTheme;
    if (!themeToUse) {
      alert("주제를 선택해 주세요.");
      return;
    }
    // 부모에 theme이 없다면 먼저 동기화
    if (!data?.theme) {
      updateData?.({ theme: themeToUse });
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/event/gen/copy`,
        {
          store_name: exData?.store_name,
          main: exData?.main,
          temp: exData?.temp,
          road_name: exData?.road_name,
          category: data?.category || data?.customMenu,
          // age: data?.age,
          // channel: data?.channel,
          // subChannel: data?.subChannel,
          theme: themeToUse,
        },
        { headers: { "Content-Type": "application/json" } }
      );
      const text = response?.data?.copyright ?? "";
      setCustomText(text);
      updateData?.({ customText: text });
    } catch (error) {
      console.error("자동화 광고 생성 중 오류:", error);
      alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="맞춤 주제">
      <div className="p-[12px] pb-[96px]">
        {/* 헤더 */}
        <div className="pb-[12px]">
          <h2 className="text-t2 text-text-default">맞춤 주제</h2>
          <div className="text-b1 text-text-subtler">무엇을 홍보하고 싶나요?</div>
        </div>

        {/* 칩 선택 */}
        <div className="pt-[4px] flex overflow-x-auto gap-[8px]  no-scrollbar cursor-grab active:cursor-grabbing">
          {THEME_OPTIONS.map((th) => {
            const isSelected = norm(selectedTheme) === norm(th);
            const isReco = frozenReco && norm(frozenReco) === norm(th);
            return (
              <div key={th} className="flex-shrink-0">
                <Chip
                  chip="a"
                  status={isSelected ? "selected" : "default"}
                  label={th}
                  badgeLabel={isReco ? "AI 추천" : undefined}
                  allowBadge
                  onClick={() => {
                    setSelectedTheme(th);
                    updateData?.({ theme: th }); // 부모와 즉시 동기화
                  }}
                />
              </div>
              
            );
          })}
        </div>

        {/* 안내 + 입력 + 작은 'AI 자동 생성' 버튼 */}
        <div className="mt-[20px] flex flex-col gap-[12px]">
          <div className="flex items-center justify-between">
            <GuidanceByTheme theme={selectedTheme || "default"} />
            <Chip chip="d" label="AI 자동 생성" onClick={genMarketingCopy}/>
          </div>

          <ClearTextArea
            maxLength={100}
            rows={5}
            placeholder="텍스트를 입력해주세요"
            value={customText}
            onChange={(e) => {
              setCustomText(e.target.value);
              updateData?.({ customText: e.target.value });
            }}
          />

          {/* 전체 삭제 + 카운트 */}
          <div className="flex items-center justify-between pt-[6px]">
            <button
              type="button"
              className="inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
              onClick={() => {
                setCustomText("");
                updateData?.({ customText: "" });
              }}
              disabled={!customText}
            >
              <img src={trash} alt="삭제" />
              <span className="text-b2 text-text-danger">전체 삭제</span>
            </button>
            <div className="text-b2 text-text-subtler">
              {(customText || "").length} / 100자 이내
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="fixed bottom-0 left-0 right-0">
          <SplitRowQuarter
            leftText="닫기"
            onLeft={onClose}
            rightType="fill"
            rightText="저장"
            onRight={handleSave}
            rightDisabled={!isValid}
          />
        </div>
      </div>
    </BottomSheet>
  );
}
