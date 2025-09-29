import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import StepIndicator from "./detailComponents/StepIndicator";
import { useLocation } from "react-router-dom";

const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistSelf4 = ({
    goToStep,
    setStep5Items,
    // setStep7Seed,
    targetSelf5,
    // targetSelf7,
}) => {
    const [storeName, setStoreName] = useState("");
    const [zonecode, setZonecode] = useState("");       // 우편번호
    const [roadAddress, setRoadAddress] = useState(""); // 도로명 주소
    const [detailAddress, setDetailAddress] = useState("");
    const [loading, setLoading] = useState(false);

    const [isPostcodeOpen, setIsPostcodeOpen] = useState(false);
    const postcodeRef = useRef(null);
    const detailRef = useRef(null);

    const routerLocation = useLocation();

    function parseAddressFromURL(url = window.location.href) {
        try {
            const u = new URL(url);
            // 1) 쿼리 ?road=&zip=
            const roadQ = u.searchParams.get("road");
            const zipQ = u.searchParams.get("zip");

            // 2) 해시 #road=&zip=
            const hash = u.hash?.startsWith("#") ? u.hash.slice(1) : "";
            const hs = new URLSearchParams(hash);
            const roadH = hs.get("road");
            const zipH = hs.get("zip");

            const road = roadQ || roadH || "";
            const zip = zipQ || zipH || "";
            return { road, zip };
        } catch {
            return { road: "", zip: "" };
        }
    }

    const applyAddressFromURL = React.useCallback(() => {
        const { road, zip } = parseAddressFromURL();
        if (road) setRoadAddress(road);
        if (zip) setZonecode(zip);
        if (road || zip) {
            const clean = window.location.pathname + (routerLocation.search || "");
            window.history.replaceState(null, "", clean);
        }
    }, [setRoadAddress, setZonecode, routerLocation.search]);

    // 페이지 상단에 유틸
    const isIOSWebKit = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);

    // // 깃허브 페이지스 주소 (예: https://yourname.github.io/postcode.html)
    // const PAGES_URL = "http://wizmarket.ai/ads/postcode";

    // // 검색 결과를 다시 돌아올 곳(현재 페이지 경로)
    // const RETURN_URL = `http://wizmarket.ai/ads/register`;

    function loadPostcodeScript() {
        return new Promise((resolve, reject) => {
            if (window?.daum?.Postcode) return resolve(true);
            const s = document.createElement('script');
            s.src = '//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
            s.onload = () => resolve(true);
            s.onerror = reject;
            document.body.appendChild(s);
        });
    }

    // body 최상단에 전역 레이어 생성/제거
    function ensureGlobalLayer() {
        let el = document.getElementById('postcode-layer');
        if (!el) {
            el = document.createElement('div');
            el.id = 'postcode-layer';
            Object.assign(el.style, {
                position: 'fixed', inset: '0', zIndex: '2147483647',
                width: '100vw', height: '100vh', background: '#fff',
                overflow: 'hidden', WebkitOverflowScrolling: 'touch'
            });
            document.body.appendChild(el);
        }
        return el;
    }

    function removeGlobalLayer() {
        const el = document.getElementById('postcode-layer');
        if (el) el.remove();
    }

    // 공용 열기 함수
    const openPostcodeUniversal = async () => {
        // iOS: 팝업 차단 회피 → body 최상단 레이어에 임베드
        if (isIOSWebKit()) {
            try {
                await loadPostcodeScript();
                const layer = ensureGlobalLayer();
                // 스크롤 잠금
                const prevOverflow = document.documentElement.style.overflow;
                document.documentElement.style.overflow = 'hidden';

                const pc = new window.daum.Postcode({
                    oncomplete: (data) => {
                        const fullRoadAddr = data.roadAddress || data.jibunAddress || "";
                        setZonecode(data.zonecode || "");
                        setRoadAddress(fullRoadAddr);
                        // 정리
                        removeGlobalLayer();
                        document.documentElement.style.overflow = prevOverflow;
                        setTimeout(() => detailRef.current?.focus(), 0);
                    },
                    width: '100%',
                    height: '100%',
                });
                pc.embed(layer);
            } catch (e) {
                alert('주소 검색 도구를 불러오지 못했습니다.');
            }
            return;
        }

        // Android/웹: 기존 모달 + embed 로직
        await openPostcodeEmbed(); // 아래 2)에서 정의
    };


    // 안드/웹 임베드용 (최소 버전)
    function openPostcodeEmbed() {
        setIsPostcodeOpen(true);
    }

    // // GH Pages에서 복귀 시 hash 파싱 (#road=...&zip=...)
    // useEffect(() => {
    //     const h = window.location.hash;
    //     if (h && h.startsWith("#")) {
    //         const params = new URLSearchParams(h.slice(1));
    //         const road = params.get("road");
    //         const zip = params.get("zip");
    //         if (road) setRoadAddress(road);
    //         if (zip) setZonecode(zip);
    //         // 깔끔하게 해시 제거
    //         window.history.replaceState(null, "", window.location.pathname + window.location.search);
    //     }
    // }, []);

    useEffect(() => {
        // 1) 최초 진입/복귀 시 한 번 파싱
        applyAddressFromURL();

        // 2) 해시 변경으로 돌아오는 경우(일부 iOS WebView에서 발생)
        const onHash = () => applyAddressFromURL();
        window.addEventListener("hashchange", onHash);

        // 3) BFCache(뒤로 가기)로 복귀 시도 커버
        const onPageShow = () => applyAddressFromURL();
        window.addEventListener("pageshow", onPageShow);

        return () => {
            window.removeEventListener("hashchange", onHash);
            window.removeEventListener("pageshow", onPageShow);
            removeGlobalLayer();
        };
    }, [applyAddressFromURL]);

    // 도로명 위젯
    useEffect(() => {
        if (!isPostcodeOpen || !postcodeRef.current) return;
        if (!(window && window.daum && window.daum.Postcode)) return;

        const pc = new window.daum.Postcode({
            oncomplete: (data) => {
                const fullRoadAddr = data.roadAddress || data.jibunAddress || "";
                setZonecode(data.zonecode || "");
                setRoadAddress(fullRoadAddr);
                setIsPostcodeOpen(false);
                setTimeout(() => detailRef.current && detailRef.current.focus(), 0);
            },
        });
        pc.embed(postcodeRef.current);
    }, [isPostcodeOpen]);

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
                // setStep7Seed({
                //     storeName: storeName.trim(),
                //     zonecode,
                //     roadAddress,
                //     detailAddress,
                // });
                alert("존재하지 않는 매장입니다.")
                // goToStep(targetSelf7);
            }
        } catch (err) {
            console.error("Search error:", err);
            alert(`매장 검색 중 오류:\n${err?.response?.data?.detail || err?.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                <StepIndicator currentStep={4} totalSteps={4} />

                {/* 타이틀/설명 */}
                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-4">
                        매장 정보 등록
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                        위즈마켓을 이용하기 위해서는 매장정보가 필요합니다.
                    </p>
                    <p className="font-pretendard text-md pt-6">
                        본인과 관계 없는 사업장을 등록하는 경우 이용 제한과 법적 제재를 받으실 수 있습니다.
                    </p>
                </div>

                {/* 가게 이름 */}
                <div className="py-4">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 rounded-md">
                        <legend className={legendCls}>가게 이름</legend>
                        <input
                            className="w-full text-black outline-none"
                            placeholder="예) 서울커피 대치점"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            autoComplete="name"
                        />
                    </fieldset>
                </div>

                {/* 주소 섹션 */}
                <div className="space-y-3">
                    {/* 도로명 주소 */}
                    <div
                        className="relative"
                        onClick={openPostcodeUniversal}  // 라벨/칸 어디 눌러도 검색 모달
                    >
                        <input
                            className="w-full border rounded-md p-2 text-sm bg-white cursor-pointer focus:outline-none focus:border-[#7864F9]"
                            placeholder="도로명 주소를 선택해 주세요."
                            value={roadAddress}
                            readOnly
                        />
                        <span className="absolute -top-2 left-3 text-xs text-gray-400 bg-white px-1">
                            주소
                        </span>
                    </div>

                    {/* 우편번호 + 버튼 한 줄 */}
                    <div className="flex gap-2">
                        <input
                            className="flex-1 border p-2 rounded-md text-sm bg-white"
                            placeholder="우편번호를 입력해 주세요."
                            value={zonecode}
                            readOnly
                            // onClick={() => setIsPostcodeOpen(true)}
                            onClick={openPostcodeUniversal}
                        />
                        <button
                            type="button"
                            // onClick={() => setIsPostcodeOpen(true)}
                            onClick={openPostcodeUniversal}
                            className="w-28 rounded-md bg-blue-500 text-white text-sm font-semibold"
                        >
                            주소 검색
                        </button>
                    </div>

                    {/* 세부 주소 */}
                    <input
                        ref={detailRef}
                        className="border p-2 w-full rounded-md text-sm bg-white"
                        placeholder="세부 주소를 입력해 주세요."
                        value={detailAddress}
                        onChange={(e) => setDetailAddress(e.target.value)}
                        autoComplete="street-address"
                    />
                </div>
            </div>

            {/* 하단 버튼 */}
            <div className="pt-8">
                {/* <button
                    onClick={onNext}
                    className="w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center bg-[#7864F9] text-white"
                >
                    검색
                </button> */}
                <button
                    onClick={submit}
                    disabled={loading || !isValid}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
            ${loading || !isValid ? "bg-gray-200 text-white cursor-not-allowed" : "bg-[#7864F9] text-white"}`}
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        "검색"
                    )}
                </button>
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
