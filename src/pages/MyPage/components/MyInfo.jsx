import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import left from "../../../assets/icons/Arrow/left.svg"
import Placeholder from "../../../assets/components/Placeholder";
import { FillButton, GrayButton, TwinColumn } from "../../../assets/components/ButtonGroup";
import Popup from "../../../assets/components/PopupGroup";

// const FIELD_BY_CHANNEL = {
//   instagram: 'insta_account',
//   kakao: 'kakao_account',
//   naver_blog: 'blog_account',
//   naver_band: 'band_account',
//   x: 'x_account',
// };
// const PLACEHOLDER_BY_CHANNEL = {
//   instagram: '예) wizmarket__',
//   kakao: '예) 채널ID 또는 URL',
//   naver_blog: '예) 블로그 주소 또는 ID',
//   naver_band: '예) 밴드 주소 또는 ID',
//   x: '예) @handle 또는 URL',
// };
// const fieldOf = (value) => FIELD_BY_CHANNEL[value] ?? `${value}_account`;
// const uid = () => Math.random().toString(36).slice(2, 9);
// const safe = (v) => (v && v !== "null" && v !== "undefined" ? v : "");

// function rowsFromInfo(raw = {}) {
//   const out = [];
//   if (safe(raw.insta_account)) out.push({ id: uid(), channel: "instagram", account: safe(raw.insta_account) });
//   if (safe(raw.kakao_account)) out.push({ id: uid(), channel: "kakao", account: safe(raw.kakao_account) });
//   if (safe(raw.blog_account ?? raw.naver_blog_account)) out.push({ id: uid(), channel: "naver_blog", account: safe(raw.blog_account ?? raw.naver_blog_account) });
//   if (safe(raw.band_account ?? raw.naver_band_account)) out.push({ id: uid(), channel: "naver_band", account: safe(raw.band_account ?? raw.naver_band_account) });
//   if (safe(raw.x_account)) out.push({ id: uid(), channel: "x", account: safe(raw.x_account) });
//   return out.length ? out : [{ id: uid(), channel: "instagram", account: "" }];
// }

const MyInfo = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  console.log("myinfo_state", state);
  
  const info = state?.info || {};
  const roadName = state?.roadName || "";
  const business_name = state?.business_name ?? "";


  // const [phone, setPhone] = useState(info.phone?.trim() || "");
  // const [gender,] = useState(info.gender || "남");
  const [registerTag, setRegisterTag] = useState(info.register_tag || "");

  // 추가: 로딩/토스트 상태
  const [loading, setLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastFade, setToastFade] = useState(false); // true면 서서히 사라짐

  const { headerRef, headerSpace } = useFixedLayout();

  const isValid = registerTag.trim().length > 0;
  const [open, setOpen] = useState(false);


  const handleSave = async () => {

    try {
      setLoading(true); // 로딩 시작
      const payload = {
        user_id: localStorage.getItem("user_id"),
        register_tag: registerTag,
      }
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/update/user/info`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      if (response?.data?.success) {
        // 로컬 저장 동기화
        const tag = (registerTag ?? "").trim();
        if (tag) localStorage.setItem("registerTag", tag);
        else localStorage.removeItem("registerTag");

        // ✅ 성공 토스트(중앙) 표시 → 서서히 사라짐 → 네비게이트 취소(그대로 머무름)
        setToastVisible(true);
        setToastFade(false);
        // 1초 후 페이드 아웃 시작
        setTimeout(() => setToastFade(true), 1000);
        // 1.7초 후 토스트 완전히 제거
        setTimeout(() => setToastVisible(false), 1700);
      } else {
        alert(response?.data?.message || "저장에 실패했습니다.");
      }
    } catch (error) {
      console.error("요청 실패:", error);
      alert("저장 오류");
    } finally {
      setLoading(false); // 로딩 종료
    }
  };

  const goMypage = () => {
    navigate("/ads/main", { state: { tab: "mypage" } });
  };

  const infoRows = [
    { label: "가게 이름", value: state.data.store_name || "" },
    { label: "가게 주소", value: roadName || "" },
    { label: "대표자 이름", value: state.data.business_name || "" },
  ];

  return (
    <div className="h-dvh bg-surface-light-white">

      <div
        className="fixed top-0 left-0 right-0 z-20"
        ref={headerRef}
      >
        <HeaderIconL className="headerRef"
          title="내 정보 수정"
          icon={left}
          onIconClick={goMypage}
        />
      </div>

      {/* 본문 */}
      <div className="p-[16px]" style={{ paddingTop: headerSpace }}>
        
        <div className="flex justify-between pb-[16px]">
          <h2 className="text-t2 text-text-subtle">기본정보</h2>
          <button 
            onClick={() => setOpen(true)}
            className="underline text-b2 text-text-subtler">
            수정 요청
          </button>
        </div>
        <Popup
          isOpen={open}
          onClose={() => setOpen(false)}
          title="기본 정보 수정 요청"
          subtitle={"변경사항을 문의로 전달해주세요.\n\n문의: 콜센터 전화번호"}
     
          // 아래 버튼은 직접 구성 (ButtonGroup 아무거나 사용 가능)
          renderButtons={
            <>
            <TwinColumn 
              topType={"default"}
              topText={"1:1 문의 남기기"}
              bottomType={"empty"}
              bottomText={"닫기"}
              onBottom={() => setOpen(false)}
            />
            </>
          }
        />

        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white px-[12px]">
          {infoRows.map((item, idx) => (
            <div
              key={item.label}
              className={`flex py-3 ${
                idx !== infoRows.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              {/* 왼쪽 라벨 */}
              <div className="w-28 shrink-0 text-sm text-gray-500">
                {item.label}
              </div>

              {/* 오른쪽 값 (줄바꿈 허용) */}
              <div className="flex-1 text-sm text-gray-900 leading-relaxed">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-[32px]">
          <Placeholder
            label="세부 업종/주요 판매 상품"
            maxLength={20}
            value={registerTag}
            onChange={(e) => setRegisterTag(e.target.value)}
          />
        </div>

        <div>
          {isValid ? (
            <FillButton onClick={handleSave}>다음</FillButton>
          ) : (
            <GrayButton disabled>수정</GrayButton>
          )}
        </div>
      </div>

      {/* 로딩 오버레이 */}
      {loading && (
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center z-50">
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded shadow">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" d="M4 12a8 8 0 018-8v4" fill="currentColor" />
            </svg>
            <span className="text-sm text-gray-700">저장 중...</span>
          </div>
        </div>
      )}

      {/* 성공 토스트(중앙) */}
      {toastVisible && (
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center z-50 transition-opacity duration-700
            ${toastFade ? "opacity-0" : "opacity-100"}`}
        >
          <p className="px-4 py-2 rounded-lg bg-black/75 text-white text-sm">
            수정되었습니다
          </p>
        </div>
      )}
    </div>
  );
};

export default MyInfo;
