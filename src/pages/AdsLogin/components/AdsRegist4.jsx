import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import SectionTitle from "../../../assets/components/TitleGroup";
import { SingleButton } from "../../../assets/components/ButtonGroup";
import PlaceholderB from "../../../assets/components/PlaceholderB";
import search from "../../../assets/icons/System/search_default.svg";
import cancel from "../../../assets/icons/System/cancel.svg"
import info_red from "../../../assets/icons/warning/info_red.svg";
import { useFixedLayout } from "../../../hooks/useFixedLayout";

const AdsRegistSelf4 = ({
    goToStep,
    setStep5Items,
    setStep7Seed,
    targetStep5,
    targetStep7,
}) => {
    const [storeName, setStoreName] = useState("");
    const [zonecode, setZonecode] = useState("");       // 우편번호
    const [roadAddress, setRoadAddress] = useState(""); // 도로명 주소
    const [detailAddress, setDetailAddress] = useState("");
    const [loading, setLoading] = useState(false);
    const [storeNameTouched, setStoreNameTouched] = useState(false);

    const detailRef = useRef(null);

    const storeNameRef = useRef(null);

    const navigate = useNavigate();
    const location = useLocation();

    const { footerRef, bottomSpace } = useFixedLayout();
    const contentMinHeight = bottomSpace
        ? `calc(100dvh - ${bottomSpace}px - 60px)` // footer 높이만큼 제외
        : "100dvh";

    const PAGES_URL = "https://jyesapps.github.io/kakaomap/";

    // 공용 열기 함수
    const openPostcodeUniversal = async () => {
        const url = `${PAGES_URL}?inapp=1`;
        navigate(`/inapp/address?url=${encodeURIComponent(url)}`, {
            state: { background: location, modal: true, returnTo: location },
        });
    };

    // replace 복귀 시 state로도 값 수신 (이벤트 폴백)
    useEffect(() => {
        const r = location.state?.postcodeResult;
        if (!r) return;
        if (r.road) setRoadAddress(r.road);
        if (r.zip) setZonecode(r.zip);
        setTimeout(() => detailRef.current?.focus(), 0);
    }, [location.state?.postcodeResult]);

    // 페이지 진입 시 가게 이름 자동 선택 + 키보드 오픈
    useEffect(() => {
        // 살짝 딜레이를 줘야 모바일(webview)에서 더 안정적으로 동작함
        const timer = setTimeout(() => {
            if (storeNameRef.current) {
                storeNameRef.current.focus();
            }
        }, 200);

        return () => clearTimeout(timer);
    }, []);


    // 유효성
    const isValid =
        storeName.trim().length > 0 &&
        zonecode.trim().length > 0 &&
        roadAddress.trim().length > 0;

    // road_name 첫 단어와 DB 불일치: 떼어놓고 감
    function excludeFirstWord(addr = "") {
        const s = (addr || "").trim();
        const i = s.indexOf(" ");
        return i === -1 ? "" : s.slice(i + 1).trim();
    }

    //  “검색/다음” 클릭
    const handleSubmit = async () => {
        if (!isValid) {
            alert("가게 이름과 주소를 입력해 주세요.");
            return;
        }
        setLoading(true);

        const payload = { store_name: storeName.trim(), road_name: roadAddress };

        try {
            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/store/match`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );

            const data = res.data;

            // 성공 케이스: result === "success" 이고 store_info가 배열
            if (data?.result === "success" && Array.isArray(data.store_info)) {
                const items = data.store_info;

                // Step5용 아이템 세팅
                setStep5Items(items);

                // Step7Seed는 그냥 지금 입력한 값 기준으로만 저장해도 무방
                setStep7Seed({
                    storeName: storeName.trim(),
                    zonecode,
                    roadAddress,   // 사용자가 선택한 주소 그대로
                    detailAddress,
                });

                goToStep(targetStep5);
            } else {
                // 실패 케이스: result === false,
                // store_info: { ROAD_NAME_ADDRESS: "..." }
                const fallbackRoadAddress =
                    data?.store_info?.ROAD_NAME_ADDRESS || roadAddress;

                // 여기서 roadAddress를 "응답 안의 ROAD_NAME_ADDRESS"로 저장해야 함
                setStep7Seed({
                    storeName: storeName.trim(),
                    zonecode,
                    roadAddress: fallbackRoadAddress,
                    detailAddress,
                });

                goToStep(targetStep7);
            }
        } catch (err) {
            console.error("Search error:", err);
            alert(
                `매장 검색 중 오류:\n${err?.response?.data?.detail || err?.message}`
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col">
            <div
                className="flex-1 px-[16px] pt-[16px] flex flex-col"
                style={{ minHeight: contentMinHeight }}
            >
                <SectionTitle
                    title={"매장 정보 검색"}
                    subTitle={"wizMarket을 이용하기 위해서는 \n 매장정보가 필요해요"}
                    className={"pb-[40px]"}
                />

                {/* 가게 이름 */}
                <div className="pb-[24px]">
                    <PlaceholderB
                        ref={storeNameRef}
                        label="가게 이름"
                        placeholder="가게 이름"
                        required={true}
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        onBlur={() => setStoreNameTouched(true)}
                        validation={(value) => {
                            const trimmed = (value ?? "").trim();

                            // 아직 blur 안 했으면 에러 안 보이게
                            if (!storeNameTouched) {
                                return { status: "default", message: "" };
                            }

                            // 공백 포함해서 비어 있으면 에러
                            if (trimmed.length === 0) {
                                return {
                                    status: "error",
                                    message: "가게 이름을 입력해 주세요.",
                                };
                            }

                            // 정상일 때는 메시지 없음
                            return { status: "default", message: "" };
                        }}
                        autoComplete="name"
                        rightIconMode={"clear"}
                        rightIcon={<img src={cancel} alt="삭제" />}
                    />
                </div>

                {/* 주소 섹션 */}
                <div className="space-y-[12px]">
                    <PlaceholderB
                        label="주소"
                        placeholder="우편번호"
                        required={true}
                        mode="click"
                        value={zonecode}
                        onClick={openPostcodeUniversal}
                        rightIconMode="static"
                        rightIcon={<img src={search} alt="검색" />}
                    />
                    <PlaceholderB
                        placeholder="기본 주소"
                        mode="display"
                        value={roadAddress}
                    />
                    <PlaceholderB
                        placeholder="상세 주소"
                        value={detailAddress}
                        onChange={(e) => setDetailAddress(e.target.value)}
                        autoComplete="street-address"
                        rightIconMode={"clear"}
                        rightIcon={<img src={cancel} alt="삭제" />}
                    />
                </div>

                <div className="mt-auto text-c2 text-text-danger flex gap-[4px]">
                    <img src={info_red} alt="경고" className="w-[16px] h-[17px]" />
                    <p >
                        본인과 관계 없는 사업장을 등록하는 경우 이용 제한과 법적 제재를 받을 수 있어요.
                    </p>
                </div>
            </div>

            {/* 기존 하단 fixed 버튼 그대로 유지 */}
            <div
                ref={footerRef}
                className="fixed bottom-0 left-0 right-0 bg-surface-default"
            >
                <SingleButton
                    onClick={handleSubmit}
                    disabled={loading || !isValid}
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        "검색하기"
                    )}
                </SingleButton>
            </div>
        </div>
    );
}
export default AdsRegistSelf4;
