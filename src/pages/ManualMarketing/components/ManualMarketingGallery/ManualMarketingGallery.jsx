// src/pages/ManualMarketing/ManualMarketingGallery.jsx
import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * UI 전용 컴포넌트
 * - 전달 이미지: location.state.__initialImageFromMenu = { dataUrl?: string, uri?: string }
 * - 버튼 동작은 props로 외부에서 주입 (기본 no-op)
 */
export default function ManualMarketingGallery({
  onChangeImage = () => {}, // "이미지 변경하기" 클릭
  onNext = () => {},        // "다음" 클릭
}) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const initial = state?.__initialImageFromMenu;

  // 보여줄 이미지 src 추출 (dataUrl 우선)
  const imageSrc = useMemo(() => {
    if (!initial) return undefined;
    if (initial.dataUrl) return initial.dataUrl;
    if (initial.uri && /^https?:|^data:|^blob:/.test(initial.uri)) return initial.uri;
    // RN file:// 같은 건 웹에서 보이지 않을 수 있음 → UI만 유지
    return undefined;
  }, [initial]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* 헤더 */}
      <div className="px-5 pt-4 pb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-1 -ml-1 rounded-md active:opacity-80"
          aria-label="뒤로가기"
        >
          <ArrowLeft className="w-6 h-6 text-black" />
        </button>
        <h1 className="text-xl font-extrabold ml-1">내 사진 사용</h1>
      </div>

      {/* 이미지 프리뷰 */}
      <div className="px-5 pt-2 pb-4 flex-1">
        <div className="w-full rounded-2xl overflow-hidden bg-[#F5F6F9]">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt="선택한 이미지"
              className="w-full h-auto object-cover"
              style={{ aspectRatio: "3/2" }} // 스샷처럼 가로형 비율 유지
            />
          ) : (
            <div
              className="w-full flex items-center justify-center text-gray-400"
              style={{ aspectRatio: "3/2" }}
            >
              이미지가 아직 없어요
            </div>
          )}
        </div>
      </div>

      {/* 하단 버튼 영역 */}
      <div className="sticky bottom-0 bg-white px-5 pb-8 pt-2">
        <div className="flex gap-4">
          {/* Outlined */}
          <button
            type="button"
            onClick={onChangeImage}
            className="flex-1 h-14 rounded-2xl border-2 border-[#5950FF] text-[#5950FF] font-bold active:opacity-90"
          >
            이미지 변경하기
          </button>

          {/* Filled */}
          <button
            type="button"
            onClick={onNext}
            className="flex-1 h-14 rounded-2xl bg-[#5950FF] text-white font-bold active:opacity-90"
          >
            다음
          </button>
        </div>
      </div>
    </div>
  );
}
