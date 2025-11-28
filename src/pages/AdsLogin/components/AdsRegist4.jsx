import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import SectionTitle from "../../../assets/components/TitleGroup";
import { SingleButton } from "../../../assets/components/ButtonGroup";
import PlaceholderB from "../../../assets/components/PlaceholderB";
import search from "../../../assets/icons/System/search_default.svg";
import cancel from "../../../assets/icons/System/cancel.svg"

const AdsRegistSelf4 = ({
    goToStep,
    setStep5Items,
    setSelf7Seed,
    targetSelf5,
    targetSelf7,
}) => {
    const [storeName, setStoreName] = useState("");
    const [zonecode, setZonecode] = useState("");       // 우편번호
    const [roadAddress, setRoadAddress] = useState(""); // 도로명 주소
    const [detailAddress, setDetailAddress] = useState("");
    const [loading, setLoading] = useState(false);

    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const postcodeRef = useRef(null);
    const detailRef = useRef(null);

    const storeNameRef = useRef(null);

    const navigate = useNavigate();
    const location = useLocation();


    const PAGES_URL = "https://jyesapps.github.io/kakaomap/";

    // 공용 열기 함수
    const openPostcodeUniversal = async () => {
        const url = `${PAGES_URL}?inapp=1`;
        navigate(`/inapp/address?url=${encodeURIComponent(url)}`, {
            state: { background: location, modal: true, returnTo: location },
        });
    };

    // ★ replace 복귀 시 state로도 값 수신 (이벤트 폴백)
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
    const submit = async () => {
        if (!isValid) {
            alert("가게 이름과 주소를 입력해 주세요.");
            return;
        }
        setLoading(true);

        const roadAddressPart = excludeFirstWord(roadAddress)

        const payload = { store_name: storeName.trim(), road_name: roadAddressPart };

        try {
            const res = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/store/match`,
                payload,
                { headers: { "Content-Type": "application/json" } }
            );
            const result = res.data;

            // 분기 처리 : DB에 없으면 신규 매장 등록
            if (result !== null && Array.isArray(result) && result.length > 0) {
                // ✅ 결과 있음 → step5로
                setStep5Items(result);
                goToStep(targetSelf5);
            } else {
                // ✅ 결과 없음(null 또는 빈 배열) → step7로
                setSelf7Seed({
                    storeName: storeName.trim(),
                    zonecode,
                    roadAddress,
                    detailAddress,
                });
                goToStep(targetSelf7);
            }
        } catch (err) {
            console.error("Search error:", err);
            alert(`매장 검색 중 오류:\n${err?.response?.data?.detail || err?.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-dvh">
            <div className="p-[16px]">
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
                    />
                </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
                <SingleButton
                    onClick={submit}
                    disabled={loading || !isValid}
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        "검색하기"
                    )}
                </SingleButton>
            </div>


            {/* 주소 검색 모달 */}
            {isPostcodeOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                    onClick={() => setIsPostcodeOpen(false)}  // ← 오버레이 클릭 시 닫기
                >
                    <div
                        className="bg-white w-[90vw] max-w-md h-[70vh] rounded-lg shadow-lg relative overflow-auto"
                        style={{ WebkitOverflowScrolling: 'touch' }}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog" aria-modal="true"
                    >
                        <button
                            onClick={() => setIsPostcodeOpen(false)}
                            className="absolute top-2 right-3 text-gray-500 hover:text-black"
                        >
                            닫기 ✕
                        </button>
                        <div ref={postcodeRef} className="w-full h-full p-2" />
                    </div>
                </div>
            )}

        </div>
    );
}
export default AdsRegistSelf4;
