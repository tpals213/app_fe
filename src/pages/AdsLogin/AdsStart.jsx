// src/pages/AdsStart/AdsStart.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { sendToApp, addAppMessageListener } from "../../bridges/appBridge";
import Main from "../../assets/image/main/main.png";
import { set } from "date-fns";

const AdsStart = () => {
  const navigate = useNavigate();

  // undefined=수신대기, null/""=없음, string=있음
  const [installId, setInstallId] = useState(undefined);
  const [deviceToken, setDeviceToken] = useState(undefined);
  const [loading, setLoading] = useState(true);

  const navigatedOnce = useRef(false);
  const gotInstallIdRef = useRef(false);
  const gotDeviceTokenRef = useRef(false);

  // 1) 네이티브로부터 install_id / PUSH_TOKEN 수신
  useEffect(() => {
    // ➊ 캐시 우선 세팅
    const cachedInstall = localStorage.getItem("install_id") || "";
    if (cachedInstall && installId === undefined) setInstallId(cachedInstall);

    const cachedToken = localStorage.getItem("device_token") || "";
    if (cachedToken && deviceToken === undefined) setDeviceToken(cachedToken);

    let toInstall, toPush;

    const off = addAppMessageListener((msg) => {
      const t = msg?.type;
      const p = msg?.payload || {};

      // INSTALLATION_ID or ACK
      if (t === "WEB_READY_ACK" || t === "INSTALLATION_ID") {
        const iid = p.install_id || localStorage.getItem("install_id") || "";
        if (iid) {
          localStorage.setItem("install_id", iid);
          setInstallId(iid);
          gotInstallIdRef.current = true;
          if (toInstall) clearTimeout(toInstall);
        }
      }

      // PUSH_TOKEN
      if (t === "PUSH_TOKEN") {
        localStorage.setItem("platform", p.platform || "unknown");
        localStorage.setItem("device_token", p.token || null);
        setDeviceToken(p.token || null);
        alert(p.token);
        gotDeviceTokenRef.current = true;
        if (toPush) clearTimeout(toPush);
      }
    });

    sendToApp("WEB_READY", { ts: Date.now() });
    sendToApp("GET_INSTALLATION_ID", { ts: Date.now() });
    sendToApp("GET_PUSH_TOKEN", { ts: Date.now() });

    // ➌ 3초 fallback: 못 받으면 null로 확정 → 권한 페이지로 유도
    toInstall = setTimeout(() => {
      if (!gotInstallIdRef.current) {
        const again = localStorage.getItem("install_id") || "";
        setInstallId(again || null);
      }
    }, 3000);

    toPush = setTimeout(() => {
      if (!gotDeviceTokenRef.current) {
        const again = localStorage.getItem("device_token") || "";
        setDeviceToken(again || null);
      }
    }, 3000);

    return () => {
      off?.();
      clearTimeout(toInstall);
      clearTimeout(toPush);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) install_id & device_token 확정 후에만 → DB 조회/자동로그인
  useEffect(() => {
    if (navigatedOnce.current) return;

    // 아직 수신 대기 중이면 대기
    if (installId === undefined || deviceToken === undefined) return;

    // 둘 중 하나라도 최종 미수신(null) → 권한 페이지
    if (installId === null || deviceToken === null) {
      if (!navigatedOnce.current) {
        navigatedOnce.current = true;
        setLoading(false);
        navigate("/ads/login/permission", { replace: true });
      }
      return;
    }

    // 두 값 모두 truthy여야 다음 단계 진행
    if (!installId || !deviceToken) return;

    localStorage.setItem("install_id", installId);
    localStorage.setItem("device_token", deviceToken);
    // const platform = localStorage.getItem("platform") || "unknown";

    // alert(`installId: ${installId}\n 플랫폼 : ${platform} \ndeviceToken: ${deviceToken}`);

    // === 여기부터 기존 2단계 로직 유지 ===
    (async () => {
      try {
        const { data } = await axios.get(
          `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/install/check`,
          { params: { install_id: installId } }
        );
        const exists = !!data?.exists;

        if (!exists) {
          // 3-1) DB에 없음 -> 권한 페이지
          if (!navigatedOnce.current) {
            navigatedOnce.current = true;
            setLoading(false);
            navigate("/ads/login/permission", { replace: true });
          }
          return;
        }

        // 3-2) DB에 있음 -> 자동 로그인 시도
        try {
          const jwt = localStorage.getItem("access_token");
          const deviceToken = localStorage.getItem("device_token")
          if (!jwt) throw new Error("no token");

          const res = await axios.post(
            `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/auto/login`,
            {
              access_token: jwt,
              device_token: deviceToken,
            },
            { headers: { "Content-Type": "application/json" } }
          );

          // 로그인 성공 -> 메인
          axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
          localStorage.setItem("user_id", String(res.data.user_id ?? ""));
          if (res.data.store_business_number != null) {
            localStorage.setItem(
              "store_business_number",
              String(res.data.store_business_number)
            );
          } else {
            localStorage.removeItem("store_business_number");
          }

          if (!navigatedOnce.current) {
            navigatedOnce.current = true;
            setLoading(false);

            const { status, store_business_number: storeBusinessNumber } = res.data;

            if (status === "active") {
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
          // 3-2-2) 로그인 실패 -> 가입 페이지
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
      } catch {
        if (!navigatedOnce.current) {
          navigatedOnce.current = true;
          setLoading(false);
          navigate("/ads/login/permission", { replace: true });
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installId, deviceToken]);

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
