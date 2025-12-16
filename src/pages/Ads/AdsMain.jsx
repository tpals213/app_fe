import React, { useState, useEffect, useMemo, useRef } from 'react';
import Home from "./components/AdsHome";
import Reserve from "./components/AdsReserve";
import Mypage from "../MyPage/MyPage";
import AdsMenuBar from "./components/detailComponents/AdsMenuBar";
import { useLocation, useNavigate } from "react-router-dom";
import { format } from 'date-fns';
import axios from 'axios';
import AdsHeader from '../../assets/components/AdsHeader';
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
    const [appData, setAppData] = useState("");
    const [error, setError] = useState(null);

    const navigate = useNavigate();
    const location = useLocation();
    const initialState = location.state || {};
    const storeBusinessNumber =
        initialState.storeBusinessNumber || localStorage.getItem("store_business_number");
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
        html, body, #root {
          -webkit-text-size-adjust: 100% !important;
          text-size-adjust: 100% !important;
        }
      `;
            document.head.appendChild(style);
        }
        return () => { };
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

                setInitAppDataOnce(response.data.user_id, response.data);
                const { all_image_list, insta_info, ...nextAppData } = response.data;

                setImageList(storeBusinessNumber, all_image_list);
                setAppData(nextAppData);
                setAppDataZustand(storeBusinessNumber, today, nextAppData);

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
            } catch (err) {
                console.error("❌ 초기 데이터 로드 실패:", err);
                setError("조회 실패");
            } finally {
                setLoading(false);
            }
        };

        if (storeBusinessNumber) fetchInitialData();
    }, [
        storeBusinessNumber,
        today,
        getAppData,
        getImageList,
        setAppDataZustand,
        setImageList,
        setInitAppDataOnce,
    ]);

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
        if (loading) return;
        if (webReadySentRef.current) return;
        webReadySentRef.current = true;
        notifyWebLoadingDone("AdsMain");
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

        if (cmd.action === "HOME_ONCREATE" || cmd.route === "/manual/marketing/ai") {
            navigate("/manual/marketing/ai", { replace: true, state: appData });
            return;
        }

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
                const REPORT_PATH = `/report/${encodeURIComponent(uuid)}`;
                const REPORT_URL = `${process.env.REACT_APP_REPORT}${REPORT_PATH}?uuid=${encodeURIComponent(uuid)}`;

                navigate(`/inapp?url=${encodeURIComponent(REPORT_URL)}`);
            } catch (error) {
                console.error("리포트 열기 실패:", error);
                alert("리포트 조회 중 오류가 발생했습니다.");
            }
            return;
        }

        setTab(newTab);

        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                top: 0,
                left: 0,
                behavior: "auto",
            });
        }
    };

    const renderPage = () => {
        switch (tab) {
            case "home":
                return (
                    <Home
                        appData={appData}
                        tokenAll={tokenAll}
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
            className="min-h-0 overflow-y-auto overscroll-contain h-dvh"
            style={{
                WebkitTextSizeAdjust: '100%',
                textSizeAdjust: '100%',
            }}
        >
            <div>
                <AdsHeader data={appData} tab={tab} />
            </div>

            <div>{renderPage()}</div>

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
