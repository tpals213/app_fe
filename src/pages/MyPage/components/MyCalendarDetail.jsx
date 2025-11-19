// src/pages/Ads/RecordDetail.jsx
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import left from "../../../assets/icons/Arrow/left.svg";
import Kakao from "../../../assets/icons/Channel/kakao_mini.svg";
import Feed from "../../../assets/icons/Channel/feed_mini.svg";
import Story from "../../../assets/icons/Channel/story_mini.svg";
import Band from "../../../assets/image/sns/band_mini.png";

const channelMap = {
  1: "카카오톡",
  2: "인스타 스토리",
  3: "인스타 피드",
  6: "밴드",
};

const channelIconMap = {
  "카카오톡": Kakao,
  "인스타 스토리": Story,
  "인스타 피드": Feed,
  "밴드": Band,
};

const titleMap = {
  1: "매장 홍보",
  2: "상품 소개",
  3: "이벤트",
};

// 필요하면 실제 값에 맞게 수정
const ageMap = {
  1: "10대",
  2: "20대",
  3: "30대",
  4: "40대",
  5: "50대",
  6: "60대 이상",
};

const styleMap = {
  1: "3D감성",
  2: "포토실사",
  3: "캐릭터/만화",
  4: "레트로",
  5: "AI모델",
  6: "예술",
  7: "원본 사용",
  8: "배경만 제거",
  9: "배경 AI변경",
  10: "필터"
};

const MyCalendarDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rec = location.state?.record;

  // 직접 URL로 들어오면 뒤로 보내기
  useEffect(() => {
    if (!rec) navigate(-1);
  }, [rec, navigate]);

  if (!rec) return null;

  const channelName = channelMap[rec.channel] || "";
  const channelIcon = channelIconMap[channelName];
  const titleLabel = titleMap[rec.title] || "";
  const ageLabel = ageMap[rec.age] || rec.age || "-";
  const styleLabel = styleMap[rec.style] || "-";
  const instaText = rec.insta_copyright || rec.insta_copyright || "";
  const copyright = rec.copyright;
  const cleanCopyright = (copyright || "").replace(/^["']+|["']+$/g, "");
  const dateLabel = dayjs(rec.start_date).isValid()
    ? dayjs(rec.start_date).format("YYYY.MM.DD")
    : "";

  return (
    <div className="min-h-screen">
      {/* 상단 헤더 */}
      <div className="sticky top-0 z-10">
        <HeaderIconL
          title=""
          icon={left}
          onIconClick={() => navigate(-1)}          
        />
      </div>

      <main className="px-[16px] pb-[24px] flex flex-col gap-[16px]">
        {/* 카드 1: 채널 + 이미지 */}
        <section className="w-full rounded-[12px] bg-surface-light-subtle border border-border-subtle px-[16px] pt-[12px] justify-center">
          {/* 상단 채널 정보 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[8px]">
              {channelIcon && (
                <img
                  src={channelIcon}
                  alt={channelName}
                  className="w-[24px] h-[24px]"
                />
              )}
              <div className="flex items-center gap-[4px]">
                <span className="text-t4 text-text-subtle">{channelName}</span>
                <span className="text-b2 text-text-subtler">・</span>
                {dateLabel && (
                  <span className="text-b2 text-text-subtle">{dateLabel}</span>
                )}
              </div>
            </div>
          </div>

          {/* 가운데 정렬 이미지 */}
          <div className="w-full flex flex-col items-center pt-[24px]">
            <div className={`
              overflow-hidden bg-surface-light-subtler
              ${[1, 2].includes(rec.channel)
                ? "w-[180px] rounded-[12px] mb-[24px]"
                : "w-[200px] rounded-[16px] mb-[16px]"}
            `}>
              <img
                src={rec.image_path}
                alt={titleLabel}
                className="w-full h-full object-contain block"
              />
            </div>
            {instaText && (
                <p className="pb-[16px] text-c2 text-text-subtler">
                  {instaText}
                </p>
            )}
          </div>
        </section>

        {/* 카드 2: 옵션 정보 */}
        <section className="w-full bg-surface-light-white pt-[32px]">
            <h2 className="text-t4 text-text-subtle pb-[8px]">옵션 정보</h2>

            {/* 옵션 내용 박스 */}
            <div className="rounded-[12px] border border-border-subtle overflow-hidden">
                {/* 행 1: 고객 */}
                <div className="flex items-center justify-between p-[12px] gap-[12px]">
                  <span className="text-c2 text-text-subtler">고객</span>
                  <span className="text-c1 text-text-subtle">
                      {ageLabel}대
                  </span>
                </div>

                {/* 행 2: 채널 */}
                <div className="flex items-center justify-between p-[12px] gap-[12px] border-t border-border-subtle">
                  <span className="text-c2 text-text-subtler">채널</span>
                  <span className="text-c1 text-text-subtle">
                      {channelName}
                  </span>
                </div>

                {/* 행 3: 맞춤 주제 + 아래 한 줄 문구 */}
                <div className="p-[12px] gap-[12px] border-t border-border-subtle">
                  <div className="flex items-center justify-between">
                      <span className="text-c2 text-text-subtler">맞춤 주제</span>
                      <span className="text-c1 text-text-subtle">
                        {titleLabel}
                      </span>
                  </div>
                  <div className="text-c1 text-text-subtle pt-[4px]">{cleanCopyright}</div>
                </div>

                {/* 행 4: 이미지 스타일 */}
                <div className="flex items-center justify-between p-[12px] gap-[12px] border-t border-border-subtle">
                <span className="text-c2 text-text-subtler">이미지 스타일</span>
                <span className="text-c1 text-text-subtle">
                    {styleLabel}
                </span>
                </div>
            </div>
        </section>
      </main>
    </div>
  );
};

export default MyCalendarDetail;
