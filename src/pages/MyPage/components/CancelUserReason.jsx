// src/pages/MyPage/CancelUserReason.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import { HeaderIconL } from "../../../assets/components/HeaderGroup";
import left from "../../../assets/icons/Arrow/left.svg";
import axios from "axios";
import { postToApp } from "../../../bridges/appBridge";
import ClearTextArea from "../../CommonComponents/ClearTextArea";
import trash from "../../../assets/icons/System/delete.svg";
import radio from "../../../assets/icons/Select/radio_checked_color.svg"
import radioUncheck from "../../../assets/icons/Select/radio_unchecked.svg"
import CancelUserConfirmPopup from "./CancelComponents/CancelUserConfirmPopup";

const REASONS = [
    { id: "not_often", label: "자주 사용하지 않아요" },
    { id: "not_satisfied", label: "원하는 이미지가 나오지 않아요" },
    { id: "no_store", label: "이제 가게를 운영하지 않아요" },
    { id: "error", label: "앱에 오류가 있어요" },   // 텍스트필드 필요
    { id: "custom", label: "직접 입력" },           // 텍스트필드 필요
];

const CancelUserReason = () => {
    const navigate = useNavigate();
    const { headerRef } = useFixedLayout();

    const [selectedId, setSelectedId] = useState(null);
    const [reasonDetail, setReasonDetail] = useState(""); // ✅ 상세 사유는 하나로 관리
    const [isDeleting, setIsDeleting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);  // ✅ 추가

    const userId = localStorage.getItem("user_id");

    const headerTitle = "탈퇴 사유";

    const needsText = selectedId === "error" || selectedId === "custom";
    const textValue = needsText ? reasonDetail : "";

    const canSubmit =
        !!selectedId && (!needsText || textValue.trim().length > 0);

    const handleBack = () => navigate(-1);

    // 세션/스토리지 초기화
    function resetClientSessionForRegister() {
        try {
            if (axios?.defaults?.headers?.common?.Authorization) {
                delete axios.defaults.headers.common.Authorization;
            }
        } catch { }

        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user_id");
        localStorage.removeItem("store_business_number");

        sessionStorage.removeItem("kcb_starting");
        sessionStorage.removeItem("kcb_done");
        sessionStorage.removeItem("kcb_enc");
        sessionStorage.removeItem("naver_oauth_state");
        sessionStorage.removeItem("naver_redirect_uri");
    }

    // 회원탈퇴
    const handleDeleteUser = async () => {
        if (isDeleting) return;

        setIsDeleting(true);

        const selectedReason = REASONS.find((r) => r.id === selectedId) || null;
        const reasonLabel = selectedReason?.label || null;
        const reasonDetailForDB =
            needsText && reasonDetail.trim().length > 0
                ? reasonDetail.trim()
                : null; // ✅ 직접 입력 없는 항목은 null

        const payload = {
            user_id: userId,
            reason_id: selectedId,        // 예: "not_often"
            reason_label: reasonLabel,    // 예: "자주 사용하지 않아요"
            reason_detail: reasonDetailForDB, // 예: "버벅거림이 심해요" / 없으면 null
        };

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/user/delete`,
                payload,
                {
                    headers: { "Content-Type": "application/json" },
                }
            );

            const ok = response?.data?.success === true;

            if (ok) {
                try {
                    postToApp({ type: "START_SIGNOUT" });
                } catch { }

                resetClientSessionForRegister();

                alert("탈퇴가 완료되었습니다. 모든 기기에서 로그아웃됩니다.");
                navigate("/ads/register?step=0", { replace: true });
            } else {
                const msg =
                    response?.data?.message ||
                    "탈퇴 처리에 실패했습니다. 잠시 후 다시 시도해주세요.";
                alert(msg);
            }
        } catch (error) {
            if (error?.response) {
                const apiMsg =
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "서버 오류가 발생했습니다.";
                alert(apiMsg + ` (코드: ${error.response.status})`);
            } else if (error?.request) {
                alert(
                    "네트워크 오류로 탈퇴 요청에 실패했습니다. 인터넷 연결을 확인한 후 다시 시도해주세요."
                );
            } else {
                alert("알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
                console.error("탈퇴 처리 중 오류:", error);
            }
        } finally {
            setIsDeleting(false);
        }
    };

    // 사유 클릭 시
    const handleSelectReason = (reasonId) => {
        setSelectedId((prev) => {
            const next = prev === reasonId ? null : reasonId;

            // 선택 해제되면 텍스트도 비워주고,
            // error/custom 아닌 항목 선택 시에도 일단 초기화해두는 게 깔끔
            if (next === null || (reasonId !== "error" && reasonId !== "custom")) {
                setReasonDetail("");
            }
            return next;
        });
    };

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

            {/* 타이틀 영역 */}
            <section className="pt-24 mb-[24px]">
                <h2 className="text-t2 text-text-default mb-[8px]">
                    탈퇴 사유를 알려주세요
                </h2>
                <p className="text-b1 text-text-subtler">
                    더 좋은 서비스가 되기 위해 회원님의 의견을 참고할게요.
                </p>
            </section>

            {/* 사유 리스트 */}
            <section className="flex-1 space-y-[12px]">
                {REASONS.map((reason) => {
                    const selected = selectedId === reason.id;
                    const showTextField =
                        selected && (reason.id === "error" || reason.id === "custom");

                    return (
                        <React.Fragment key={reason.id}>
                            {/* 카드 영역 */}
                            <div
                                className={`
                  rounded-[16px] border 
                  ${selected
                                        ? "border-border-primary bg-[#ECF0FF]"
                                        : "border-border-subtle bg-surface-default"
                                    }
                `}
                            >
                                <button
                                    type="button"
                                    onClick={() => handleSelectReason(reason.id)}
                                    className="w-full px-[16px] py-[14px] flex items-center gap-[12px]"
                                >
                                    {/* ✅ 항상 폭은 유지하고, 선택 시에만 아이콘 표시 */}
                                    <span className="inline-flex w-[18px] h-[18px] items-center justify-center">
                                        <img
                                            src={selected ? radio : radioUncheck}
                                            alt={selected ? "선택됨" : "미선택"}
                                            className="w-[18px] h-[18px]"
                                        />
                                    </span>


                                    <span
                                        className={
                                            selected
                                                ? "text-t4 text-text-default"
                                                : "text-b1 text-text-default"
                                        }
                                    >
                                        {reason.label}
                                    </span>
                                </button>

                            </div>

                            {/* 카드 아래 텍스트 필드 */}
                            {showTextField && (
                                <div className="px-[4px] pt-[4px]">
                                    <ClearTextArea
                                        maxLength={100}
                                        rows={5}
                                        placeholder="탈퇴 사유를 자유롭게 입력해주세요"
                                        value={reasonDetail}
                                        onChange={(e) => setReasonDetail(e.target.value)}
                                    />

                                    {/* 전체 삭제 + 카운트 */}
                                    <div className="flex items-center justify-between pt-[8px]">
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                                            onClick={() => setReasonDetail("")}
                                            disabled={!reasonDetail}
                                        >
                                            <img src={trash} alt="삭제" />
                                            <span className="text-b2 text-text-danger">
                                                전체 삭제
                                            </span>
                                        </button>
                                        <div className="text-b2 text-text-subtler">
                                            {reasonDetail.length} / 100자 이내
                                        </div>
                                    </div>
                                </div>
                            )}
                        </React.Fragment>
                    );
                })}
            </section>

            {/* 하단 제출 버튼 */}
            <section className="mt-[24px]">
                <button
                    type="button"
                    onClick={() => {
                        if (!canSubmit || isDeleting) return;
                        setShowConfirm(true);            // ✅ 팝업만 연다
                    }}
                    disabled={!canSubmit || isDeleting}
                    className={`w-full h-[52px] rounded-[16px] text-b1 font-semibold ${canSubmit && !isDeleting
                        ? "bg-surface-light-primary text-text-inverse"
                        : "bg-btn-disabled-fill text-text-disabled"
                        }`}
                >
                    {isDeleting ? "처리 중..." : "제출"}
                </button>
            </section>

            <CancelUserConfirmPopup
                open={showConfirm}
                onConfirm={() => {
                    setShowConfirm(false);
                    handleDeleteUser();   // 실제 탈퇴 API 호출
                }}
                onCancel={() => setShowConfirm(false)}
            />

        </div>
    );
};

export default CancelUserReason;
