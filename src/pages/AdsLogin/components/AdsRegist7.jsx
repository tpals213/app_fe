import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
import { useCategories } from "../../../hooks/useCategories";
import axios from 'axios';
import SectionTitle from "../../../assets/components/TitleGroup";
import { useFixedLayout } from "../../../hooks/useFixedLayout";
import ListCard from "../../../assets/components/ListCard"
import info_red from "../../../assets/icons/warning/info_red.svg";
import PlaceholderB from "../../../assets/components/PlaceholderB";
import CategoryBottomSheet from "../../../assets/components/CategoryBottomSheet";
import help from "../../../assets/icons/System/help.svg"
import { SingleButton } from "../../../assets/components/ButtonGroup";


const AdsRegistSelf7 = ({ setStoreBusinessNumber, seed, goToStep, setStep8Shop, targetStep8 }) => {
    // const navigate = useNavigate();
    const [storeName] = useState(seed.storeName);
    const [registerTag, setRegisterTag] = useState("")
    const [zonecode] = useState(seed.zonecode);
    const [roadName] = useState(seed.roadAddress);
    const [detailAddress] = useState(seed.detailAddress);
    const [loading, setLoading] = useState(false);
    const [bsName, setBsName] = useState("");
    const [bsNum, setBsNum] = useState("");
    const [category, setCategory] = useState("");

    const isSubmitDisabled =
        !bsName.trim() ||
        !bsNum.trim() ||
        !registerTag.trim()||
        !category.trim();

    const { bottomSpace, footerRef } = useFixedLayout();

    const {
        mainCategory, setMainCategory, mainCategories,
        subCategory, setSubCategory, subCategories,
        detailCategory, setDetailCategory, detailCategories
    } = useCategories();

    const fullAddress =
        zonecode && roadName
            ? `(${zonecode}) ${roadName} ${detailAddress}`
            : "";

    const onSubmit = async () => {
        if (loading || isSubmitDisabled) return;
        setLoading(true);

        try {
            const payload = {
                user_id: Number(localStorage.getItem("user_id")),
                store_name: storeName,
                road_name: roadName,
                business_name: bsName,
                business_number: bsNum, // 숫자만 10자리
                register_tag: registerTag,
                large_category_code: mainCategory !== "0" ? mainCategory : null,
                medium_category_code: subCategory !== "0" ? subCategory : null,
                small_category_code: detailCategory !== "0" ? detailCategory : null,
                status: "active",
            };

            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/new/store/register`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            if (res?.data.success === true) {
                // 성공 → Step4로
                setStoreBusinessNumber(res.data.store_business_number)
                setStep8Shop({
                    storeName: storeName,
                    address: fullAddress,
                    businessName: bsName,
                    businessNumber: bsNum,
                    category,
                    registerTag: registerTag
                })
                // sns 입력 창으로 이동
                goToStep(targetStep8);
                // navigate("/ads/register?step=7", { replace: true });
                // if (typeof targetStep8 === "number") goToStep(targetStep8);
            } else {
                // 실패 : 현재 페이지에
                alert("실패")
            }
        } catch (err) {
            console.error("매장 정보 등록 오류:", err);
            alert(`매장 정보 등록 중 오류:\n${err?.response?.data?.detail || err.message}`);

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
        <div className="flex flex-col">
            <div
                className="flex-1 px-[16px] pt-[16px] flex flex-col"
                style={{ paddingBottom: bottomSpace }}
            >
                <SectionTitle
                    title={"매장 정보 등록"}
                    subTitle={"일치하는 매장 정보가 없어요. \n 나의 가게 정보를 등록해 주세요."}
                    className={"pb-[40px]"}
                />


                <div className="space-y-[32px] pb-[28px]">
                    <ListCard
                        title={storeName}
                        subtitle={fullAddress}
                    />

                    <div className="space-y-[12px]">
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
                    </div>

                    <CategoryBottomSheet
                        mainCategory={mainCategory}
                        setMainCategory={setMainCategory}
                        mainCategories={mainCategories}
                        subCategory={subCategory}
                        setSubCategory={setSubCategory}
                        subCategories={subCategories}
                        detailCategory={detailCategory}
                        setDetailCategory={setDetailCategory}
                        detailCategories={detailCategories}
                        setCategory={setCategory}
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
                        value={registerTag}
                        onChange={(e) => setRegisterTag(e.target.value)}
                        rightIconMode="clear"
                    />
                </div>

                <div className="mt-auto text-c2 text-text-danger flex gap-[4px]">
                    <img src={info_red} alt="경고" className="w-[16px] h-[17px]" />
                    <p >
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
                    disabled={loading || isSubmitDisabled}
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

export default AdsRegistSelf7;
