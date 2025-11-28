// src/pages/MyPage/CancelUser.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFixedLayout } from '../../../hooks/useFixedLayout';
import { HeaderIconL } from '../../../assets/components/HeaderGroup';
import left from "../../../assets/icons/Arrow/left.svg"
import { SplitRowHalf } from "../../../assets/components/ButtonGroup";

const CancelUser = ({ currentTokens = 300 }) => {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  const { headerRef } = useFixedLayout();

  const handleBack = () => {
    navigate(-1);
  };

  const handleStay = () => {
    // “더 써볼래요”
    navigate(-1);
  };

  const handleLeave = () => {
    if (!agreed) return;
    // 실제 탈퇴 처리 로직 추가 (API 호출 등)
    // navigate("/ads/register?step=0");
  };

  const headerTitle = "회원 탈퇴"

  return (
    <div className="flex flex-col min-h-dvh bg-surface-default px-[20px] pt-[12px] pb-[24px]">
      {/* 헤더 */}
      <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
        <HeaderIconL
          className=""
          title={headerTitle}
          icon={left}
          onIconClick={handleBack}
        />
      </div>

      {/* 상단 경고 문구 */}
      <section className="text-center pt-24 mb-[24px]">
        <p className="text-b1 text-text-subtle mb-[4px]">탈퇴하시면</p>
        <p className="text-t4 text-text-danger">
          현재 가지고 계신 토큰이 사라져요!
        </p>
      </section>

      {/* 토큰 박스 */}
      <section className="mb-[32px] text-center">
        <div className="rounded-[16px] border border-border-subtle bg-surface-light px-[20px] py-[18px]">
          <p className="text-b1 text-text-subtler mb-[8px]">
            AI 이미지 생성 토큰
          </p>
          <div className="flex items-baseline justify-center gap-[4px]">
            <span className="text-t2 leading-[38px] text-text-default">
              {currentTokens}개
            </span>
            <span className="text-t2 text-text-danger">
              즉시 소멸
            </span>
          </div>

        </div>
      </section>

      {/* 이모지 & 안내 타이틀 */}
      <section className="flex flex-col items-center mb-[20px]">
        <div className="text-[72px] leading-none mb-[12px]">😭</div>
        <p className="text-t4 text-text-default mb-[4px]">
          잠깐! 정말 마지막!
        </p>
        <p className="text-c1 text-text-subtle">
          탈퇴하기 전에 아래 정보를 확인해주세요
        </p>
      </section>

      {/* 안내 카드 4줄 */}
      <section className="mb-[24px] bg-surface-light-subtle rounded-xl">
        <div className=" px-[16px] py-[18px] space-y-[12px]">
          <div>
            <p className="text-c1 text-text-subtle mb-[4px]">
              계정과 이용내역은 삭제 돼요
            </p>
            <p className="text-c2 text-text-subtler">
              회원님의 계정 정보, 매장 연동 정보, 이용 내역은 모두 삭제되며,
              이후 복구가 불가능해요.
            </p>
          </div>

          <div>
            <p className="text-c1 text-text-subtle mb-[4px]">
              보유 토큰들이 사라져요
            </p>
            <p className="text-c2 text-text-subtler">
              탈퇴 시점에 사용하지 않은 토큰은 자동으로 소멸되며,
              재가입하셔도 복구되지 않아요.
            </p>
          </div>

          <div>
            <p className="text-c1 text-text-subtle mb-[4px]">
              유료 구독은 따로 해지해야 해요
            </p>
            <p className="text-c2 text-text-subtler">
              유료 구독 결제는 각 결제 앱에서 해지해야 하며, 잔여 기간이
              있더라도 별도 환불은 불가해요.
              (단, 관련 법령에 따른 환불 규정이 우선 적용됩니다)
            </p>
          </div>

          <div>
            <p className="text-c1 text-text-subtle mb-[4px]">
              처음부터 다시 가입해야 해요
            </p>
            <p className="text-c2 text-text-subtler">
              관련 법령에서 보존이 필요한 최소한의 정보(결제/거래 기록 등)를
              제외하고는 모든 개인정보는 즉시 파기돼서 다시 처음부터
              가입해야 해요.
            </p>
          </div>
        </div>
      </section>

      {/* 체크박스 + 텍스트 */}
      <section className="mb-[20px]">
        <button
          type="button"
          onClick={() => setAgreed((v) => !v)}
          className="flex items-start gap-[8px] w-full"
        >
          <span
            className={`mt-[2px] inline-flex h-5 w-5 rounded-full border ${agreed
              ? "border-primary-500 bg-primary-500"
              : "border-border-subtle bg-surface-default"
              }`}
          >
            {agreed && (
              <span className="m-auto h-[11px] w-[11px] rounded-full bg-surface-default" />
            )}
          </span>
          <span className="text-c1 text-text-default text-left">
            <span className="font-semibold">(필수)</span> 위 내용을 모두
            숙지했고, 탈퇴에 동의합니다
          </span>
        </button>
      </section>

      {/* 하단 버튼들 */}

      <SplitRowHalf
        leftText="더 써볼래요"
        onLeft={() => { alert("false") }}
        rightText="떠날래요"
        leftType={"border"}  // 예: 회색 라인 버튼
        rightType={"gray"}   // 예: 빨간 버튼
      />

    </div>
  );
};

export default CancelUser;
