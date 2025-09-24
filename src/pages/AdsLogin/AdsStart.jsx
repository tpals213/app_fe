import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { sendToApp, addAppMessageListener } from "../../bridges/appBridge";


const AdsStart = () => {
  const navigate = useNavigate();
  const [installationId, setInstallationId] = useState("");

  // web_ready: 스플래시 중지
  useEffect(() => {
    const off = addAppMessageListener((msg) => {
      const t = msg?.type;
      const p = msg?.payload || {};

      if (t === "PUSH_TOKEN" || (p.token || t === "WEB_READY_ACK")) {
        const tok = p.token || "";
        alert(`토큰 수신: ${tok}`);

        localStorage.setItem("device_token", tok);
        setInstallationId(p.install_id || "");

      }
    });

    sendToApp("WEB_READY", { ts: Date.now() });

    (async () => {
      try {
        const jwtFromNative = window.Android?.getToken?.();
        const jwtFromWeb = localStorage.getItem("access_token");
        const jwt = jwtFromNative || jwtFromWeb;
        if (jwt) axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;
      } catch {
        alert("somethings wrong")
      }
    })();
    return () => off?.();
  }, []);

  useEffect(() => {
    // useEffect로 
    // 1. install_id 조회 -> 없으면 권한창
    // 2. 회원 가입을 했는지 조회 (user_id) -> 없으면 가입창 / 로그인창
    // 3. 회원 상태 조회 -> active면 main

  })


  return (
    <>
      start
    </>
  );
};

export default AdsStart;
