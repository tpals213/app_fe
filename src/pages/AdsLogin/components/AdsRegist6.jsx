// AdsRegistSelf6.jsx
import React, { useState } from "react";
import axios from 'axios';
import SectionTitle from "../../../assets/components/TitleGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import ListCard from "../../../assets/components/ListCard"
import info_red from "../../../assets/icons/warning/info_red.svg";
import PlaceholderB from "../../../assets/components/PlaceholderB";
import help from "../../../assets/icons/System/help.svg"
import { SingleButton } from "../../../assets/components/ButtonGroup";

const AdsRegistSelf6 = ({
    shop,
    registerTag,
    setRegisterTag,
    setStoreBusinessNumber,
    setStep8Shop,
    goToStep,
    targetStep8,
    targetStep4,
}) => {
    const [bsName, setBsName] = useState("");
    const [bsNum, setBsNum] = useState("");
    const [loading, setLoading] = useState(false);

    const { bottomSpace, footerRef } = useFixedLayout();

    const enabled = !bsName || !bsNum || !registerTag

    const formattedAddress = [
        shop?.zonecode ? `(${shop.zonecode})` : null,
        shop?.ROAD_NAME_ADDRESS || "",
        shop?.FLOOR_INFO ? `${shop.FLOOR_INFO}층` : null,
    ]
        .filter(Boolean)
        .join(" ");

    const categoryText = [
        shop?.LARGE_CATEGORY_NAME,
        shop?.MEDIUM_CATEGORY_NAME,
        shop?.SMALL_CATEGORY_NAME,
    ]
        .filter(Boolean)
        .join(" > ");

    const onSubmit = async () => {
        // 입력 검증은 loading 세팅 전에
        if (!bsName || !bsNum || !registerTag) {
            window.alert("반드시 모든 항목을 입력해주세요.");
            return;
        }
        if (loading) return;
        setLoading(true);

        const DUP_MSG =
            "이미 등록된 매장입니다.\n매장명과 주소가 맞는지 확인해주세요.\n매장은 한 개의 아이디만 등록 가능합니다.\n재검색 해주세요";

        const isDuplicateError = (err, data) => {
            // 서버가 409 반환
            if (err?.response?.status === 409) return true;

            // 메시지 기반 탐지(1062 Duplicate)
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                data?.detail ||
                data?.message ||
                "";
            if (/1062|duplicate|중복/i.test(String(msg))) return true;

            // { available:false, reason:'duplicate' } 형태
            if (data?.available === false && /duplicate|중복/i.test(String(data?.reason || data?.message || ""))) {
                return true;
            }
            return false;
        };

        try {
            const payload = {
                user_id: Number(localStorage.getItem("user_id")),
                business_name: bsName,
                business_number: bsNum,
                register_tag: registerTag,
                store_business_number: shop?.STORE_BUSINESS_NUMBER,
                road_name: shop?.ROAD_NAME_ADDRESS || "",
                status: "active",
            };

            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/store/register`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            // 성공
            if (res?.data === true || res?.data?.available === true) {
                setStoreBusinessNumber(shop?.STORE_BUSINESS_NUMBER);
                setStep8Shop({
                    storeName: shop.STORE_NAME,
                    address: formattedAddress,
                    businessName: bsName,
                    businessNumber: bsNum,
                    category: categoryText,
                    registerTag: registerTag
                })
                if (typeof targetStep8 === "number") goToStep(targetStep8);
                return;
            }

            // 실패(200이지만 중복 신호)
            if (res?.data?.available === false || isDuplicateError(null, res?.data)) {
                window.confirm(DUP_MSG);
                return;
            }

            // 그 외 일반 실패 → 기존 플로우
            if (typeof targetStep4 === "number") goToStep(targetStep4);

        } catch (err) {
            console.error("매장 정보 등록 오류:", err);

            // 서버 에러 중 중복
            if (isDuplicateError(err)) {
                window.confirm(DUP_MSG);
                goToStep(targetStep4);
            } else {
                window.alert(`매장 정보 등록 중 오류:\n${err?.response?.data?.detail || err.message}`);
                if (typeof targetStep4 === "number") goToStep(targetStep4);
            }
        } finally {
            setLoading(false);
        }
    };


    // 사업자등록번호 표시용 포맷터
    const formatBizNumber = (value) => {
        const digits = value.replace(/\D/g, "").slice(0, 10); // 숫자만 10자리까지
        const len = digits.length;

        if (len < 4) return digits;                         // 1~3: 그냥 그대로
        if (len < 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;          // 3-2
        return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;  // 3-2-5
    };

    return (
        <div className="flex flex-col h-full">
            <div
                className="flex-1 px-[16px] pt-[16px] flex flex-col"
                style={{ paddingBottom: bottomSpace }}
            >
                <SectionTitle
                    title={"매장 정보 등록"}
                    subTitle={"추가 정보를 입력해 주세요."}
                    className={"pb-[40px]"}
                />

                <div className="pb-[36px]">
                    <ListCard
                        title={shop?.STORE_NAME}
                        subtitle={formattedAddress}
                    />

                    <div className="pt-[24px] space-y-[12px]">
                        <PlaceholderB
                            label="대표자 이름"
                            mode="input"
                            placeholder="실명으로 작성해 주세요"
                            required
                            value={bsName}
                            onChange={(e) => setBsName(e.target.value)}
                            autoComplete="name"
                            rightIconMode="clear"
                        />

                        <PlaceholderB
                            label="사업자등록번호"
                            mode="input"
                            required
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={12}
                            value={formatBizNumber(bsNum)}
                            onChange={(e) => {
                                const onlyDigits = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                                setBsNum(onlyDigits);
                            }}
                            autoComplete="off"
                            placeholder="예) 123-45-67890"
                            rightIconMode="clear"
                        />

                        <PlaceholderB
                            label="세부업종/주요 판매상품"
                            labelIcon={<img
                                src={help}
                                alt="help"
                                className="w-[16px] h-[16px]" />}
                            labelTooltip={"AI가 이미지를 더 구체적으로 생성하기 위해 필요해요. \n 주요 판매상품 1개만 작성해주세요."}
                            maxLength={20}
                            showCounter
                            required
                            placeholder="예) 삼겹살/아메리카노/송편"
                            rightIconMode="clear"
                            value={registerTag}
                            onChange={(e) => setRegisterTag(e.target.value)}
                        />
                    </div>
                </div>

                <div className="mt-auto text-c2 text-text-danger flex gap-[4px]">
                    <img src={info_red} alt="경고" className="w-[16px] h-[17px]" />
                    <p>
                        본인과 관계 없는 사업장을 등록하는 경우 이용 제한과 법적 제재를 받을 수 있습니다.
                    </p>
                </div>
            </div>

            {/* 하단 다음 버튼 */}
            <div
                ref={footerRef}
                className="fixed bottom-0 left-0 right-0 bg-surface-default"
            >
                <SingleButton
                    onClick={onSubmit}
                    disabled={loading || enabled}
                >
                    {loading ? (
                        "처리 중..."
                    ) : (
                        "등록하기"
                    )}
                </SingleButton>
            </div>
        </div>
    );
};

export default AdsRegistSelf6;
