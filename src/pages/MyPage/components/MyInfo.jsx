import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import left from "../../../assets/icons/Arrow/left.svg"
import help from "../../../assets/icons/System/help.svg"
import PlaceholderB from "../../../assets/components/PlaceholderB";
import { FillButton, GrayButton, TwinColumn } from "../../../assets/components/ButtonGroup";
import Popup from "../../../assets/components/PopupGroup";
import { useToast } from "../../../hooks/useToast";


const MyInfo = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;
  const { showToast } = useToast(); 
  
  const info = state?.info || {};
  const roadName = state?.roadName || "";
  const data = state?.data || {};

  // const [phone, setPhone] = useState(info.phone?.trim() || "");
  // const [gender,] = useState(info.gender || "남");
  // 초기 registerTag를 따로 state로 보관
  const [initialTag, setInitialTag] = useState(
    (info.register_tag ?? "").trim()
  );
  const [registerTag, setRegisterTag] = useState(info.register_tag || "");

  // 추가: 로딩/토스트 상태
  const [loading, setLoading] = useState(false);

  const { headerRef, footerRef, headerSpace, bottomSpace } = useFixedLayout();

  // 🔹 값 유효 + 기존 값에서 변경되었을 때만 true
  const trimmed = registerTag.trim();
  const isChanged = trimmed !== initialTag;
  const isValid = trimmed.length > 0 && isChanged;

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
        // 저장 성공 시, 기준(initialTag)을 현재 값으로 업데이트
        setInitialTag(tag);
        if (tag) localStorage.setItem("registerTag", tag);
        else localStorage.removeItem("registerTag");

        showToast("수정되었습니다.", {
          placement: "bottom",
          bottomOffset: "88px",
        });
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

  const goInquiry = () => {
    navigate("/ads/inquiry", { state: { 
      name: data.business_name || "",     // 필요하면 맞는 값으로 교체
      phone: info.phone || "",            // 필요하면 맞는 값으로 교체
      from: { pathname: location.pathname, state: location.state ?? null },  
    } });
  };

  const infoRows = [
    { label: "가게 이름", value: data.store_name || "" },
    { label: "가게 주소", value: roadName || "" },
    { label: "대표자 이름", value: data.business_name || "" },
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
      <div className="p-[16px]" style={{ paddingTop: headerSpace, paddingBottom: bottomSpace }}>
        
        <div className="flex justify-between py-[16px]">
          <h2 className="text-t2 text-text-subtle">기본 정보</h2>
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
          subtitle={"변경사항을 문의로 전달해 주세요.\n\n문의 : 02-2655-9600"}
     
          // 아래 버튼은 직접 구성 (ButtonGroup 아무거나 사용 가능)
          renderButtons={
            <>
            <TwinColumn 
              topType={"default"}
              topText={"1:1 문의 남기기"}
              onTop={goInquiry}
              bottomType={"empty"}
              bottomText={"닫기"}
              onBottom={() => setOpen(false)}
            />
            </>
          }
        />

        <div className="px-[12px] gap-[12px] w-full rounded-[16px] border-[1px] border-border-subtle bg-surface-light-white-layered">
          {infoRows.map((item, idx) => (
            <div
              key={item.label}
              className={`flex py-[12px] text-c2 ${
                idx !== infoRows.length - 1 ? "border-b border-border-subtle" : ""
              }`}
            >
              {/* 왼쪽 라벨 */}
              <div className="w-[80px] shrink-0 text-text-subtler">
                {item.label}
              </div>

              {/* 오른쪽 값 (줄바꿈 허용) */}
              <div className="pl-[24px] flex-1 text-text-subtle leading-relaxed">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-[32px]">
          <PlaceholderB
            labelIcon={<img src={help} alt="help" className="w-[16px] h-[16px]" />}
            label="세부업종/주요 판매상품"
            required={true}
            placeholder="예) 삼겹살/아메리카노/송편"
            showCounter
            labelTooltip={"AI가 이미지를 더 구체적으로 생성하기 위해 필요해요. \n 주요 판매상품 1개만 작성해 주세요."}
            maxLength={20}
            value={registerTag}
            onChange={(e) => setRegisterTag(e.target.value)}
            rightIconMode="clear"
          />
        </div>

        <div ref={footerRef} className="fixed bottom-0 left-0 right-0 z-10">
          {isValid ? (
            <FillButton onClick={handleSave}>수정</FillButton>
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
    </div>
  );
};

export default MyInfo;
