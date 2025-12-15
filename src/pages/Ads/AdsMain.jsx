import React, { useState, useEffect, useMemo, useRef } from 'react';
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
            setTab("home");

            // 홈이 마운트되면 onCreate 실행하도록 플래그 남김
            localStorage.setItem("pending_home_action", "onCreate");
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
            className='min-h-0 overflow-y-auto overscroll-contain h-dvh'
            // 보수적으로 한 번 더 방어
            style={{
                WebkitTextSizeAdjust: '100%',
                textSizeAdjust: '100%',
                // 필요시 아래 주석 해제(더 강력)
                // WebkitTextSizeAdjust: 'none',
            }}
        >
            <div className="flex justify-between items-center relative z-100">
                <AdsHeader
                    data={appData}
                    tab={tab}
                />
            </div>

            <div className=''>
                {renderPage()}
            </div>

            <div className="fixed bottom-0 left-0 w-full z-50">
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
