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
  const gotInstallIdRef = useRef(false);

  // 1) 네이티브로부터 install_id/PUSH_TOKEN 수신 (install_id는 반드시 먼저 받기)
  useEffect(() => {
    // ➊ 캐시 우선 세팅
    const cached = localStorage.getItem("install_id") || "";
    if (cached && installId === undefined) setInstallId(cached);

    let to; // 타임아웃 핸들

    const off = addAppMessageListener((msg) => {
      const t = msg?.type;
      const p = msg?.payload || {};

      // ➋ ACK/INSTALL_INFO에서도 install_id 세팅
      if (t === "WEB_READY_ACK" || t === "INSTALLATION_ID") {
        const iid = p.install_id || localStorage.getItem("install_id") || "";
        if (iid) {
          localStorage.setItem("install_id", iid);
          setInstallId(iid);
          gotInstallIdRef.current = true;
          if (to) clearTimeout(to);
        }
      }

      if (t === "PUSH_TOKEN") {
        // alert(p.token)
        localStorage.setItem("device_token", p.token || "fRuJ5p-LSNKeJJxoIdo9DP:APA91bHZqnxIjpSeId9IVMt80Qk_Qax73FD61_TfpnKrn6owp7SdRbaMYqOFASH5FVlia1jioFVb44E26QdV4IM5FxsAomD6VxLqMwjqEAgvym2REXNkuEQ");
      }
    });

    sendToApp("WEB_READY", { ts: Date.now() });
    sendToApp("GET_INSTALLATION_ID", { ts: Date.now() });
    sendToApp("GET_PUSH_TOKEN", { ts: Date.now() });

    // ➌ 1.5s fallback
    to = setTimeout(() => {
      if (!gotInstallIdRef.current) {
        const again = localStorage.getItem("install_id") || "";
        setInstallId(again || null);  // 여기서만 null 확정
      }
    }, 3000); // 여유를 3초 정도로

    return () => { off?.(); clearTimeout(to); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // 2) install_id 확정 후 → DB 존재 여부 조회
  useEffect(() => {
    if (installId === undefined || navigatedOnce.current) return;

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

            const { status, store_business_number: storeBusinessNumber } = res.data;

            if (status === "active") {
              // 기존과 동일: 메인으로
              navigate("/ads/main", { replace: true, state: { storeBusinessNumber } });
            } else if (status === "logout") {
              navigate("/ads/register?step=1", { replace: true });
            } else if (status === "approved") {
              navigate("/ads/register?step=2", { replace: true });
            } else if (status === "store_ok") {
              navigate("/ads/register?step=7", { replace: true });
            } else {
              navigate("/ads/register", { replace: true });
            }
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
