// src/components/adsRecords.jsx
import React, { useMemo, useState } from "react";
import { useRecordsStore } from "../../../../stores/useReordsStore";
import kakao_mini from "../../../../assets/icons/Channel/kakao_mini.svg";
import feed_mini from "../../../../assets/icons/Channel/feed_mini.svg";
import story_mini from "../../../../assets/icons/Channel/story_mini.svg";
import band_mini from "../../../../assets/icons/Channel/band_mini.svg";
import x_mini from "../../../../assets/icons/Channel/x_mini.svg"
import mms_mini from "../../../../assets/icons/Channel/mms_mini.svg"
import { useNavigate } from "react-router-dom";
import TokenPopup from "./TokenPopup";
import error from "../../../../assets/icons/warning/error_gray.svg";
import { Button } from "../../../../assets/components/ButtonGroup";

const titleMap = {
  1: "매장 홍보",
  2: "상품 소개",
  3: "이벤트",
};

// 채널 값 → 라벨/아이콘 고정 매핑
const channelBadge = {
  1: { label: "카카오톡", icon: kakao_mini },
  2: { label: "인스타 스토리", icon: story_mini },
  3: { label: "인스타 피드", icon: feed_mini },
  4: { label: "블로그", icon: null },
  5: { label: "MMS(문자)", icon: mms_mini },
  6: { label: "네이버 밴드", icon: band_mini },
  7: { label: "X(트위터)", icon: x_mini },
};

// 날짜 파싱 유틸
const parseDate = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const dateFromImagePath = (path) => {
  if (!path) return null;
  const m = path.match(/_(\d{14})\./); // e.g. ..._20250925014924.jpg
  if (!m) return null;
  const s = m[1];
  const d = new Date(
    Number(s.slice(0, 4)),
    Number(s.slice(4, 6)) - 1,
    Number(s.slice(6, 8)),
    Number(s.slice(8, 10)),
    Number(s.slice(10, 12)),
    Number(s.slice(12, 14))
  );
  return Number.isNaN(d.getTime()) ? null : d;
};
const pickDate = (r) =>
  parseDate(r.created_at) ||
  parseDate(r.updated_at) ||
  dateFromImagePath(r.image_path) ||
  parseDate(r.end_date) ||
  parseDate(r.start_date) ||
  new Date(0);

const AdsRecords = ({ tokenAll, onCreateClick = () => { } }) => {
  const records = useRecordsStore((s) => s.records);
  const navigate = useNavigate();
  const [showTokenModal, setShowTokenModal] = useState(false);

  // 이미지 있는 것만 → 날짜 계산 → 최신순
  const base = useMemo(() => {
    const withImg = (records || []).filter((r) => !!r?.image_path);
    return withImg
      .map((r) => ({ ...r, __date__: pickDate(r) }))
      .sort((a, b) => b.__date__ - a.__date__);
  }, [records]);

  // 최대 9개
  const items = base.slice(0, 9);

  const handleCreateClick = () => {
    // 토큰 검사
    if (tokenAll <= 0) {
      setShowTokenModal(true);
      return;
    }

    // 토큰 있으면 원래 동작 실행
    onCreateClick();
  };

  return (
    <section className="w-full">
      <h3 className="text-t2 text-text-default">7일간 업로드한 이미지</h3>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-[20px]">
          <img src={error} alt="주의" className="w-[48px] h-[48px]" />
          <p className="text-t4 text-text-default pt-[20px]">이미지 생성 내역이 없어요</p>
          <p className="text-b2 text-text-subtler pt-[4px]">AI가 추천하는 이미지를 생성해 보세요</p>
          <div className="w-[239px] pt-[16px]">
            <Button
              onClick={handleCreateClick}
              size="sm"
              className="text-b2"
            >
              AI 마케팅 하기
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 pt-[16px]">
          {items.map((rec, idx) => {
            const ch = Number(rec.channel);
            const badge = channelBadge[ch] || { label: "", icon: null };
            const titleText = titleMap[Number(rec.title)] || "";

            return (
              <figure
                key={(rec.image_path || "") + idx}
                className="relative w-full aspect-square overflow-hidden rounded-2xl bg-[#F2F3F8] cursor-pointer"
                title={titleText}
                onClick={() =>
                  navigate("/mycalendar/detail", {
                    state: { record: rec }, // ← 여기서 전체 record 넘김
                  })
                }
              >
                <img
                  src={rec.image_path}
                  alt={titleText ? `${badge.label} - ${titleText}` : `uploaded-${idx + 1}`}
                  className="w-full h-full object-cover block"
                  loading="lazy"
                />

                {/* 오버레이: 채널 아이콘 + 타이틀 */}
                <div
                  className="
                    absolute bottom-2 left-2
                    flex items-center gap-1
                    /* 글자 커지면 세로 스택으로 전환 (아이콘 위 / 글자 아래) */
                    max-[28em]:flex-col max-[28em]:items-start max-[28em]:gap-[2px]
                  "
                >
                  {badge.icon && (
                    <img
                      src={badge.icon}
                      alt={badge.label}
                      className="w-4 h-4 object-contain shrink-0"
                      draggable={false}
                    />
                  )}

                  {/* 항상 1줄 + … (절대 2줄 금지) */}
                  <span
                    className="
                      text-white text-sm font-semibold text-glow
                      whitespace-nowrap overflow-hidden text-ellipsis
                      /* 가로 배치일 때도 깨지지 않게 최대폭 제한 */
                      max-w-[6.5rem]
                      /* 세로 스택 시(글자 커진 상황) 폭 더 좁혀서 확실히 1줄 유지 */
                      max-[28em]:max-w-[5rem]
                    "
                    title={titleText} /* 전체 문구 툴팁 */
                  >
                    {titleText}
                  </span>
                </div>

              </figure>
            );
          })}
        </div>
      )}

      <TokenPopup
        isOpen={showTokenModal}
        onClose={() => setShowTokenModal(false)}
      />
    </section>
  );
};

export default AdsRecords;
