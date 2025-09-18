// src/hooks/useNativeAuthBridge.js
import { useEffect, useRef } from "react";
import axios from "axios";
import { addAppMessageListener } from "../../bridges/appBridge";
const API = process.env.REACT_APP_FASTAPI_ADS_URL;

export default function useNativeAuthBridge({ deviceToken, installationId, resumeAndRoute }) {
  const handledRef = useRef(false);
  useEffect(() => {
    // 네이티브가 성공 시 호출: window.googleLoginComplete(idToken)
    window.googleLoginComplete = async (googleIdToken) => {
      try {
        if (!googleIdToken) {
          alert("구글 로그인 토큰이 비어 있습니다. 다시 시도해 주세요.");
          return;
        }

        // ⚠️ 백엔드가 현재 기대하는 키 이름 유지: google_access_token
        const { data } = await axios.post(
          `${API}/ads/login/google`,
          {
            google_access_token: googleIdToken,   // 실제로는 'ID Token'일 가능성이 큼(네이티브 계약에 따름)
            device_token: deviceToken || null,
            installation_id: installationId || null,
          },
          { headers: { "Content-Type": "application/json" } }
        );

        const { access_token, refresh_token } = data || {};

        // 네이티브에 저장 시도(앱 환경)
        if (window.Android?.saveToken) {
          window.Android.saveToken(access_token, refresh_token);
        }

        // 웹 환경 백업 저장
        if (access_token) {
          localStorage.setItem("access_token", access_token);
          axios.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
        }
        if (refresh_token) {
          localStorage.setItem("refresh_token", refresh_token);
        }

        await resumeAndRoute?.();
      } catch (err) {
        console.error("구글 로그인 처리 실패:", err);
        const msg =
          err?.response?.data?.detail ||
          err?.message ||
          "구글 로그인에 실패했습니다. 다시 시도해 주세요.";
        alert(msg);
      }
    };

    // 카카오(그대로 유지)
    window.kakaoLoginComplete = async (kakaoAccessToken) => {
      try {
        const { data } = await axios.post(
          `${API}/ads/login/kakao`,
          {
            kakao_access_token: kakaoAccessToken,
            device_token: deviceToken || null,
            installation_id: installationId || null,
          },
          { headers: { "Content-Type": "application/json" } }
        );
        const { access_token, refresh_token } = data || {};
        if (window.Android?.saveToken) {
          window.Android.saveToken(access_token, refresh_token);
        }
        if (access_token) {
          localStorage.setItem("access_token", access_token);
          axios.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
        }
        if (refresh_token) {
          localStorage.setItem("refresh_token", refresh_token);
        }
        await resumeAndRoute?.();
      } catch (err) {
        console.error("카카오 로그인 처리 실패:", err);
        const msg =
          err?.response?.data?.detail ||
          err?.message ||
          "카카오 로그인에 실패했습니다. 다시 시도해 주세요.";
        alert(msg);
      }
    };

    const off = addAppMessageListener((msg) => {
      if (msg?.type !== "SIGNIN_RESULT") return;
      const p = msg.payload ?? msg;
      const provider = p?.provider;

      // 같은 결과가 중복으로 들어오면 무시
      if (handledRef.current) return;

      if (p?.success) {
        try {
          if (provider === "google") {
            // 다양한 키 이름 대비
            const idTok =
              p.id_token ||
              p.idToken ||
              p.credential?.id_token ||
              p.credential?.idToken ||
              p.token?.idToken;
            if (!idTok) {
              alert("구글 토큰을 받지 못했습니다.");
              return;
            }
            handledRef.current = true;
            window.googleLoginComplete?.(idTok);   // ← 기존 완료 함수 호출
          } else if (provider === "kakao") {
            // 카카오는 access_token 계열
            const kakTok =
              p.access_token ||
              p.accessToken ||
              p.oauth?.access_token ||
              p.token?.access_token;
            if (!kakTok) {
              alert("카카오 토큰을 받지 못했습니다.");
              return;
            }
            handledRef.current = true;
            window.kakaoLoginComplete?.(kakTok);   // ← 기존 완료 함수 호출
          }
        } catch (e) {
          console.error("SIGNIN_RESULT 처리 중 오류:", e);
          handledRef.current = false; // 실패 시 재시도 가능
        }
      } else {
        const msgText = p?.error_message || p?.message || "로그인에 실패했습니다.";
        alert(msgText);
      }
    });


    return () => {
      delete window.kakaoLoginComplete;
      delete window.googleLoginComplete;
      off && off(); // 리스너 해제
      // receiveFcmToken은 부모에서 해제함
      handledRef.current = false;
    };
  }, [deviceToken, installationId, resumeAndRoute]);
}
