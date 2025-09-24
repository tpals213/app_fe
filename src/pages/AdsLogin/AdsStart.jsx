// src/pages/AdsStart/AdsStart.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { sendToApp, addAppMessageListener } from "../../bridges/appBridge";
import Main from "../../assets/image/main/main.png";

const AdsStart = () => {
  const navigate = useNavigate();

  // installId: undefined=수신대기, null/""=없음, string=있음
  const [installId, setInstallId] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const navigatedOnce = useRef(false);

  // 1) 네이티브로부터 install_id/PUSH_TOKEN 수신 (install_id는 반드시 먼저 받기)
  useEffect(() => {
  // 캐시 먼저
  const cachedId = localStorage.getItem("install_id") || "";
  if (cachedId && installId === undefined) setInstallId(cachedId);

  const cachedTok = localStorage.getItem("device_token") || "";

  const off = addAppMessageListener((msg) => {
    const t = msg?.type;
    const p = msg?.payload || {};
    // install_id
    if (t === "WEB_READY_ACK" || t === "INSTALL_INFO") {
      const iid = p.install_id || localStorage.getItem("install_id") || "";
      setInstallId(iid ? (localStorage.setItem("install_id", iid), iid) : null);
    }
    // PUSH_TOKEN 수신
    if (t === "PUSH_TOKEN" || t === "WEB_READY_ACK" || t === "PERMISSION_STATUS") {
      const tok = p.token || p.device_token || p.pushToken || p.fcmToken || "";
      if (tok) {
        localStorage.setItem("device_token", tok);
        console.log("[SAVE] device_token:", tok);
      } else {
        console.warn("[WARN] PUSH_TOKEN arrived but empty");
      }
    }
  });

  sendToApp("WEB_READY", { ts: Date.now() });
  sendToApp("GET_INSTALLATION_ID", { ts: Date.now() });

  // 캐시에 토큰 없으면 요청(응답 기다림)
  if (!cachedTok) sendToApp("GET_PUSH_TOKEN", { reason: "web_missing" });

  const to = setTimeout(() => {
    if (installId === undefined) {
      const again = localStorage.getItem("install_id") || "";
      setInstallId(again || null);
    }
    console.log("[CHECK 1.5s] device_token =", localStorage.getItem("device_token"));
  }, 1500);

  return () => { off?.(); clearTimeout(to); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);



  // 2) install_id 확정 후 → DB 존재 여부 조회
  useEffect(() => {
    if (installId === undefined || navigatedOnce.current) return;

    // install_id 자체가 없다 → 권한 페이지
    if (!installId) {
      navigatedOnce.current = true;
      setLoading(false);
      navigate("/ads/login/permission", { replace: true });
      return;
    }

    // install_id 있음 → DB 조회
    (async () => {
      try {
        const { data } = await axios.get(
          `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/install/check`,
          { params: { install_id: installId } }
        );
        const exists = !!data?.exists;

        if (!exists) {
          // 3-1) DB에 없음 → 권한 페이지
          if (!navigatedOnce.current) {
            navigatedOnce.current = true;
            setLoading(false);
            navigate("/ads/login/permission", { replace: true });
          }
          return;
        }

        // 3-2) DB에 있음 → 자동 로그인 시도
        try {
          const jwt = localStorage.getItem("access_token");
          if (!jwt) throw new Error("no token");

          const res = await axios.post(
            `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
            { access_token: jwt },
            { headers: { "Content-Type": "application/json" } }
          );

          // 로그인 성공 → 메인
          axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
          localStorage.setItem("user_id", String(res.data.user_id ?? ""));
          if (res.data.store_business_number != null) {
            localStorage.setItem("store_business_number", String(res.data.store_business_number));
          } else {
            localStorage.removeItem("store_business_number");
          }

          if (!navigatedOnce.current) {
            navigatedOnce.current = true;
            setLoading(false);
            const storeBusinessNumber = res.data.store_business_number;
            navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
          }
        } catch {
          // 3-2-2) 로그인 실패 → 가입 페이지
          try { delete axios.defaults.headers.common["Authorization"]; } catch { }
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user_id");
          localStorage.removeItem("store_business_number");

          if (!navigatedOnce.current) {
            navigatedOnce.current = true;
            setLoading(false);
            navigate("/ads/register", { replace: true });
          }
        }
      } catch (e) {
        // DB 조회 자체 실패시 보수적으로 권한 페이지로 유도
        if (!navigatedOnce.current) {
          navigatedOnce.current = true;
          setLoading(false);
          navigate("/ads/login/permission", { replace: true });
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installId]);

  if (loading) {
    return (
      <div className="inset-0 flex flex-col items-center justify-center h-screen bg-white z-50">
        <img className="w-full h-full" src={Main} alt="" />
      </div>
    );
  }

  return <>start</>;
};

export default AdsStart;
