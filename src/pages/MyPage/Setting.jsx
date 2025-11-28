// src/pages/Setting.jsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import left from "../../assets/icons/Arrow/left.svg";
import { HeaderIconL } from "../../assets/components/HeaderGroup";
import { useFixedLayout } from "../../hooks/useFixedLayout";

// 재사용 가능한 토글 컴포넌트
function Toggle({ checked, onChange }) {
    return (
        <button
            type="button"
            onClick={onChange}
            className={`w-[52px] h-[30px] rounded-full flex items-center px-[3px] transition-all
        ${checked ? "bg-[#5950FF]" : "bg-[#E5E8F0]"}`}
        >
            <span
                className={`
          w-[24px] h-[24px] rounded-full bg-white shadow-sm transition-transform
          ${checked ? "translate-x-[20px]" : "translate-x-0"}
        `}
            />
        </button>
    );
}

// 날짜 포맷 (2025년 10월 30일)
function formatKoreanDate(date) {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    return `${y}년 ${m}월 ${d}일`;
}

const Setting = () => {
    const navigate = useNavigate();
    const { headerRef } = useFixedLayout();

    // ✅ 로컬 UI 상태
    const [marketingOptIn, setMarketingOptIn] = useState(false);
    const [autoLogin, setAutoLogin] = useState(false);

    // ✅ 토스트 상태
    const [toastOpen, setToastOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    // ✅ 거부 팝업 상태
    const [rejectModalOpen, setRejectModalOpen] = useState(false);

    const handleHome = () => {
        navigate("/ads/main", { state: { tab: "mypage" } });
    };

    // 토스트 띄우기
    const showToast = (message) => {
        setToastMessage(message);
        setToastOpen(true);

        // 3초 후 자동 닫힘
        setTimeout(() => {
            setToastOpen(false);
        }, 3000);
    };

    // 마케팅 토글 클릭 핸들러
    const handleToggleMarketing = () => {
        if (!marketingOptIn) {
            // OFF → ON : 바로 켜고 토스트
            setMarketingOptIn(true);
            const today = new Date();
            showToast(
                `마케팅 정보 수신에 동의했습니다. (${formatKoreanDate(today)})`
            );
        } else {
            // ON → OFF : 바로 끄지 않고 팝업 먼저
            setRejectModalOpen(true);
        }
    };

    // 팝업에서 "수신 거부" 선택
    const handleConfirmReject = () => {
        setMarketingOptIn(false);
        setRejectModalOpen(false);

        const today = new Date();
        showToast(
            `마케팅 정보 수신을 거부했습니다. (${formatKoreanDate(today)})`
        );
    };


    // 팝업에서 "취소" 선택
    const handleCancelReject = () => {
        setRejectModalOpen(false);
    };

    return (
        <div className="flex flex-col h-dvh bg-surface-default">
            {/* 상단 헤더 */}
            <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
                <HeaderIconL
                    leftIcon={left}
                    onLeftClick={handleHome}
                    icon={left}
                    title="환경 설정"
                />
            </div>

            {/* 내용 영역 */}
            <div className="flex-1 px-[24px] pt-[60px]">
                {/* 마케팅 정보 수신 설정 */}
                <div className="flex items-center justify-between py-[16px]">
                    <span className="text-b1 text-text-default">
                        마케팅 정보 수신 설정
                    </span>
                    <Toggle checked={marketingOptIn} onChange={handleToggleMarketing} />
                </div>

                {/* 자동 로그인 설정 */}
                <div className="flex items-center justify-between py-[16px]">
                    <span className="text-b1 text-text-default">자동 로그인 설정</span>
                    <Toggle
                        checked={autoLogin}
                        onChange={() => setAutoLogin((v) => !v)}
                    />
                </div>
            </div>

            {/* ✅ 토스트 메시지 */}
            {toastOpen && (
                <div className="fixed left-1/2 -translate-x-1/2 bottom-[80px] z-40">
                    <div className="px-[20px] py-[10px] bg-[#333333] rounded-[20px]">
                        <span className="text-c2 text-white whitespace-pre">
                            {toastMessage}
                        </span>
                    </div>
                </div>
            )}

            {/* ✅ 마케팅 수신 거부 팝업 */}
            {rejectModalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50">
                    <div className="w-[84%] max-w-[360px] bg-white rounded-[24px] p-[24px]">
                        <h2 className="text-b1 text-text-default mb-[8px]">
                            마케팅 정보 수신 거부
                        </h2>
                        <p className="text-b2 text-text-subtle mb-[16px] leading-[1.5]">
                            할인 혜택, 이벤트 소식, 맞춤 추천 등 유용한 정보를 안내받지 못할 수
                            있어요.
                            <br />
                            <br />
                            그래도 거부하시겠습니까?
                        </p>

                        {/* 버튼 영역 */}
                        <div className="flex flex-col gap-[8px] mt-[8px]">
                            <button
                                type="button"
                                onClick={handleConfirmReject}
                                className="w-full h-[48px] rounded-[24px] bg-[#5950FF] text-white text-b1"
                            >
                                수신 거부
                            </button>
                            <button
                                type="button"
                                onClick={handleCancelReject}
                                className="w-full h-[48px] rounded-[24px] border border-[#5950FF] text-[#5950FF] text-b1 bg-white"
                            >
                                취소
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Setting;
