import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Home from "./components/AdsHome";
import Reserve from "./components/AdsReserve";
import Mypage from "../MyPage/MyPage";
import AdsMenuBar from "./components/detailComponents/AdsMenuBar";
import { useLocation, useNavigate } from "react-router-dom";
import { format } from 'date-fns';
import axios from 'axios';
import AdsHeader from '../../assets/components/AdsHeader';
// import Main from "../../assets/image/main/main.png";
import useImageListStore from '../../stores/imageList';
import useMainAppDataStore from '../../stores/mainAppData';
import { useRecordsStore } from '../../stores/useReordsStore';
import useInitAppDataStore from '../../stores/initAppData';
import { notifyWebLoadingDone } from '../../bridges/appBridge';
import retry from "../../assets/icons/System/repeat_primary.svg"

// 🔥 sendTextZoom 제거

const AdsMain = () => {
    const scrollContainerRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [tokenAll, setTokenAll] = useState(0);
    const [instaInfo, setInstaInfo] = useState(null);
    const [appData, setAppData] = useState("");
    const [error, setError] = useState(null);
    const [showSheet, setShowSheet] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const initialState = location.state || {};
    const storeBusinessNumber = initialState.storeBusinessNumber || localStorage.getItem("store_business_number");
    const [tab, setTab] = useState(initialState.tab || "home");

    const { setImageList, getImageList } = useImageListStore();
    const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
    const { setAppData: setAppDataZustand, getAppData } = useMainAppDataStore();
    const { setInitAppDataOnce } = useInitAppDataStore();
    const webReadySentRef = useRef(false);
    const pendingPushHandledRef = useRef(false);

    // ✅ Pull-to-refresh
    const [pullY, setPullY] = useState(0);
    const [isPulling, setIsPulling] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const PULL_MAX = 110;
    const PULL_THRESHOLD = 70;
    const REFRESH_HOLD = 56;
    const isHomeTab = tab === "home";
    const isAtTop = (el) => (el?.scrollTop ?? 0) <= 1; // iOS 바운스/반올림 대응
    const y = isHomeTab ? (isRefreshing ? REFRESH_HOLD : pullY) : 0;
    const homeScrollRef = useRef(null);


    // 기록
    const setRecordsZ = useRecordsStore((s) => s.setRecords);

    const closeMenu = () => { if (isMenuOpen) setIsMenuOpen(false); };

    // ✅ 환경 폰트 크기 영향 차단(전역 CSS 주입)
    useEffect(() => {
        const STYLE_ID = 'fix-text-zoom-global';
        if (!document.getElementById(STYLE_ID)) {
            const style = document.createElement('style');
            style.id = STYLE_ID;
            style.innerHTML = `
        /* 시스템 글자크기/자동확대 영향 차단 */
        html, body, #root {
          -webkit-text-size-adjust: 100% !important;
          text-size-adjust: 100% !important;
          /* 일부 기기에서 더 강하게 막고 싶다면 다음 줄의 주석을 해제 */
          /* -webkit-text-size-adjust: none !important; */
        }
      `;
            document.head.appendChild(style);
        }
        return () => {
            // 페이지 전환 시에도 유지하고 싶으면 제거하지 말고 아래 두 줄 주석 처리
            // const el = document.getElementById(STYLE_ID);
            // if (el) el.remove();
        };
    }, []);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);

                const cachedImageList = getImageList(storeBusinessNumber);
                const cachedAppData = getAppData(storeBusinessNumber, today);
                if (cachedImageList && cachedAppData) {
                    setAppData(cachedAppData);
                    setLoading(false);
                    return;
                }

                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/select/init/info`,
                    null,
                    { params: { store_business_number: storeBusinessNumber } }
                );
                setInitAppDataOnce(response.data.user_id, response.data); // user_id 기준으로 zustand 저장
                const { all_image_list, insta_info, ...appData } = response.data;

                setImageList(storeBusinessNumber, all_image_list);
                setAppData(appData);
                setAppDataZustand(storeBusinessNumber, today, appData); // ✅ zustand 저장
                setInstaInfo(insta_info);

                const ageDigit = response.data.ai_age[0];
                const aiReco = response.data.ai_data;
                localStorage.setItem("aiAge", ageDigit);
                localStorage.setItem("aiStyle", aiReco[0]);
                localStorage.setItem("aiCopy", aiReco[1]);
                localStorage.setItem("aiChannel", aiReco[2]);
                localStorage.setItem("aiTitle", aiReco[3]);
                localStorage.setItem("aiDay", aiReco[4]);
                localStorage.setItem("aiTime", aiReco[5]);
                localStorage.setItem("registerTag", response.data.register_tag);
                localStorage.setItem("customMenu", response.data.custom_menu);
                localStorage.setItem("store_business_number", storeBusinessNumber);
                localStorage.setItem("user_id", response.data.user_id);
                localStorage.setItem("login_provider", response.data.login_provider)
                localStorage.setItem("roadName", response.data.road_name);
                localStorage.setItem("storeName", response.data.store_name);
                localStorage.setItem("popup", response.data.popup);
                localStorage.setItem("re_popup", response.data.re_popup);

            } catch (err) {
                console.error("❌ 초기 데이터 로드 실패:", err);
                setError("조회 실패");
            } finally {
                setLoading(false);
            }
        };

        if (storeBusinessNumber) fetchInitialData();
    }, [storeBusinessNumber, today, getAppData, getImageList, setAppDataZustand, setImageList, setInitAppDataOnce]);

    useEffect(() => {
        const user_id = localStorage.getItem("user_id");
        const fetchToken = async () => {
            try {
                const tokenResponse = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/token`,
                    { params: { user_id } }
                );

                setTokenAll(tokenResponse.data.remaining_tokens_total);

            } catch (err) {
                console.error("❌ 토큰 정보 조회 실패:", err);
            }
        };
        fetchToken();
    }, []);

    // ✅ 최초 한번: 전체 기록 가져오기
    useEffect(() => {
        const userId = localStorage.getItem("user_id");
        const sendGenerateRequest = async () => {
            try {
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/reco`,
                    { userId },
                    { headers: { "Content-Type": "application/json" } }
                );
                const rawRecords = response.data.record || [];
                const normalized = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
                setRecordsZ(normalized);
            } catch (error) {
                console.error("자동화 광고 생성 중 오류:", error);
                alert("광고 생성에 실패했습니다. 다시 시도해주세요.");
            }
        };
        sendGenerateRequest();
    }, [setRecordsZ]);

    useEffect(() => {
        // 아직 로딩 중이면 아무 것도 하지 않음
        if (loading) return;

        // 이미 보낸 적 있으면 또 보내지 않음
        if (webReadySentRef.current) return;

        webReadySentRef.current = true;
        notifyWebLoadingDone("AdsMain");   // ← RN이 여기 기준으로 splash 내리게 만들면 됨
    }, [loading]);

    useEffect(() => {
        if (loading) return;
        if (!appData) return;
        if (pendingPushHandledRef.current) return;

        const raw = localStorage.getItem("pending_push");
        if (!raw) return;

        pendingPushHandledRef.current = true;
        localStorage.removeItem("pending_push");

        let cmd = {};
        try { cmd = JSON.parse(raw) || {}; } catch { }

        // ✅ 홈의 onCreate를 타야 하는 케이스
        if (cmd.action === "HOME_ONCREATE" || cmd.route === "/manual/marketing/ai") {
            // 홈 탭으로 전환(홈 컴포넌트가 마운트되게)
            navigate("/manual/marketing/ai", { replace: true, state: appData });
            return;

        }

        // 그 외는 일반 라우트 이동(원하면)
        if (cmd.route) {
            navigate(cmd.route, { replace: true });
        }
    }, [loading, appData, navigate]);


    // ✅ location.state.tab은 "초기 1회"만 흡수하고 바로 비움
    const didHydrateTabFromState = useRef(false);
    useEffect(() => {
        if (didHydrateTabFromState.current) return;
        const incoming = location.state?.tab;
        if (incoming != null) setTab(incoming);
        didHydrateTabFromState.current = true;
        navigate(".", { replace: true, state: null });
    }, [location.state, navigate]);

    const handleTabChange = async (newTab) => {
        if (newTab === "report") {
            try {
                const store_business_number = localStorage.getItem("store_business_number");
                if (!store_business_number) {
                    alert("사업자 번호가 없습니다. 다시 로그인 해주세요.");
                    return;
                }

                const payload = { store_business_id: store_business_number };
                const response = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_REPORT_URL}/report/get/store/uuid`,
                    payload,
                    { headers: { "Content-Type": "application/json" } }
                );

                const { uuid } = response.data;

                // 🔹 여기만 내가 말한 대로 수정
                const REPORT_PATH = `/report/${encodeURIComponent(uuid)}`;
                const REPORT_URL = `${process.env.REACT_APP_REPORT}${REPORT_PATH}?uuid=${encodeURIComponent(uuid)}`;
                // 결과 예:
                // https://wizmarket.ai/report-view/report/afb1fe84-...?uuid=...

                // 🔹 이 navigate는 그대로 둬야 인앱 페이지(AdsInApp)로 감
                navigate(`/inapp?url=${encodeURIComponent(REPORT_URL)}`);
            } catch (error) {
                console.error("리포트 열기 실패:", error);
                alert("리포트 조회 중 오류가 발생했습니다.");
            }
        } else {
            setTab(newTab);

            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: "auto",   // 필요하면 "smooth"로 바꿔도 됨
                });
            }
        }
    };


    const renderPage = () => {
        switch (tab) {
            case "home":
                return (
                    <Home
                        appData={appData}
                        instaInfo={instaInfo}
                        tokenAll={tokenAll}
                        showSheet={showSheet}
                        setShowSheet={setShowSheet}
                        scrollRef={homeScrollRef}
                    />
                );
            case "reserve":
                return <Reserve data={appData} />;
            case "mypage":
                return <Mypage data={appData} />;
            default:
                return <Home />;
        }
    };

    useEffect(() => {
        if (isHomeTab) return;

        pullActiveRef.current = false;
        pullYRef.current = 0;
        setIsPulling(false);
        setPullY(0);
        // 새로고침 중이면 표시도 꺼주기
        if (isRefreshing) setIsRefreshing(false);
    }, [isHomeTab]); // eslint-disable-line react-hooks/exhaustive-deps


    const refreshDataOnly = useCallback(async () => {
        try {
            setIsRefreshing(true);

            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/select/init/info`,
                null,
                { params: { store_business_number: storeBusinessNumber } }
            );

            setInitAppDataOnce(response.data.user_id, response.data);

            const { all_image_list, insta_info, ...newAppData } = response.data;

            setImageList(storeBusinessNumber, all_image_list);
            setAppData(newAppData);
            setAppDataZustand(storeBusinessNumber, today, newAppData);
            setInstaInfo(insta_info);

            const ageDigit = response.data.ai_age?.[0];
            const aiReco = response.data.ai_data || [];
            localStorage.setItem("aiAge", ageDigit);
            localStorage.setItem("aiStyle", aiReco[0]);
            localStorage.setItem("aiCopy", aiReco[1]);
            localStorage.setItem("aiChannel", aiReco[2]);
            localStorage.setItem("aiTitle", aiReco[3]);
            localStorage.setItem("aiDay", aiReco[4]);
            localStorage.setItem("aiTime", aiReco[5]);
            localStorage.setItem("registerTag", response.data.register_tag);
            localStorage.setItem("customMenu", response.data.custom_menu);
            localStorage.setItem("store_business_number", storeBusinessNumber);
            localStorage.setItem("user_id", response.data.user_id);
            localStorage.setItem("login_provider", response.data.login_provider);
            localStorage.setItem("roadName", response.data.road_name);
            localStorage.setItem("storeName", response.data.store_name);
            localStorage.setItem("popup", response.data.popup);
            localStorage.setItem("re_popup", response.data.re_popup);

            const user_id = localStorage.getItem("user_id");
            if (user_id) {
                const tokenResponse = await axios.get(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ticket/token`,
                    { params: { user_id } }
                );
                setTokenAll(tokenResponse.data.remaining_tokens_total);
            }

            if (user_id) {
                const recoRes = await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/user/reco`,
                    { userId: user_id },
                    { headers: { "Content-Type": "application/json" } }
                );
                const rawRecords = recoRes.data.record || [];
                const normalized = Array.isArray(rawRecords) ? rawRecords : [rawRecords];
                setRecordsZ(normalized);
            }
        } catch (e) {
            console.error("❌ refreshDataOnly failed:", e);
        } finally {
            setIsRefreshing(false);
            setPullY(0);
            pullYRef.current = 0;
        }
    }, [
        storeBusinessNumber,
        today,
        setInitAppDataOnce,
        setImageList,
        setAppDataZustand,
        setRecordsZ,
    ]);


    const PULL_ACTIVATE = 12; // iOS 미세 움직임 무시 임계값
    const startYRef = useRef(0);
    const pullActiveRef = useRef(false);
    const pullYRef = useRef(0);

    useEffect(() => {
        pullYRef.current = pullY;
    }, [pullY]);


    useEffect(() => {
        if (!isHomeTab) return;
        const el = homeScrollRef.current || scrollContainerRef.current;
        if (!el) return;

        const NO_PULL_SEL =
            'button,a,input,textarea,select,[role="button"],[data-no-pull]';

        const onStart = (e) => {
            if (isRefreshing) return;
            if (!isAtTop(el)) return;

            if (e.target?.closest?.(NO_PULL_SEL)) return;

            pullActiveRef.current = false;
            startYRef.current = e.touches[0].clientY;
        };

        const onMove = (e) => {
            if (isRefreshing) return;

            // ✅ 중간 스크롤에서 손가락 내려도 pull 안 뜨게
            if (!isAtTop(el)) {
                if (pullActiveRef.current) {
                    pullActiveRef.current = false;
                    setIsPulling(false);
                    setPullY(0);
                    pullYRef.current = 0;
                }
                return;
            }

            const dy = e.touches[0].clientY - startYRef.current;
            if (dy <= 0) return;

            if (!pullActiveRef.current) {
                if (dy < PULL_ACTIVATE) return;
                pullActiveRef.current = true;
                setIsPulling(true);
            }

            e.preventDefault();

            const next = Math.min((dy - PULL_ACTIVATE) * 0.55, PULL_MAX);
            pullYRef.current = next;
            setPullY(next);
        };


        const onEnd = async () => {
            if (!pullActiveRef.current) return;

            pullActiveRef.current = false;
            setIsPulling(false);

            const currentY = pullYRef.current;

            if (currentY >= PULL_THRESHOLD) {
                setPullY(REFRESH_HOLD);
                pullYRef.current = REFRESH_HOLD;
                await refreshDataOnly();
                return;
            }

            setPullY(0);
            pullYRef.current = 0;
        };

        el.addEventListener("touchstart", onStart, { passive: true });
        el.addEventListener("touchmove", onMove, { passive: false });
        el.addEventListener("touchend", onEnd, { passive: true });
        el.addEventListener("touchcancel", onEnd, { passive: true });

        return () => {
            el.removeEventListener("touchstart", onStart);
            el.removeEventListener("touchmove", onMove);
            el.removeEventListener("touchend", onEnd);
            el.removeEventListener("touchcancel", onEnd);
        };
    }, [isRefreshing, isRefreshing, refreshDataOnly]);



    if (error) {
        return (
            <div className="inset-0 flex items-center justify-center h-screen bg-white z-50">
                <p className="text-red-500 text-lg font-semibold">{error}</p>
            </div>
        );
    }

    return (
        <div
            ref={scrollContainerRef}
            onClick={closeMenu}
            className="relative min-h-0 overflow-y-auto overscroll-contain h-dvh"
            // 보수적으로 한 번 더 방어
            style={{
                WebkitTextSizeAdjust: '100%',
                textSizeAdjust: '100%',
                // 필요시 아래 주석 해제(더 강력)
                // WebkitTextSizeAdjust: 'none',
            }}
        >

            {/* ✅ Pull-to-refresh Indicator */}
            <div
                className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none"
                style={{ height: isRefreshing ? REFRESH_HOLD : pullY }}
            >
                {(pullY > 0 || isRefreshing) && (
                    <div className="flex items-center gap-[6px] pt-[10px]">
                        <img
                            src={/* 이미 import된 retry 아이콘 사용 */ retry}
                            alt=""
                            className={`w-[16px] h-[16px] ${isRefreshing ? "animate-spin" : ""}`}
                        />
                        <span className="text-c2 text-text-subtle">
                            {isRefreshing
                                ? "새로고침 중..."
                                : pullY >= PULL_THRESHOLD
                                    ? "놓으면 새로고침"
                                    : "당겨서 새로고침"}
                        </span>
                    </div>
                )}
            </div>


            <div style={{
                transform: `translateY(${y}px)`,
                transition: isHomeTab && isPulling ? "none" : "transform 200ms ease"
            }}>
                <div data-no-pull>
                    <AdsHeader data={appData} tab={tab} />
                </div>
                <div>{renderPage()}</div>
            </div>

            <div className="fixed bottom-0 left-0 w-full z-50" data-no-pull>
                <div
                    className="
                    bg-surface-light-white rounded-t-[30px] overflow-hidden
                    shadow-[0_-4px_4px_rgba(0,0,0,0.06)]
                    "
                >
                    <AdsMenuBar tab={tab} setTab={handleTabChange} data={appData} />
                </div>
            </div>
        </div>
    );
};

export default AdsMain;
