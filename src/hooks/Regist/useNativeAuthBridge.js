// src/hooks/useNativeAuthBridge.js
import { useEffect } from "react";
import axios from "axios";
import { onAppMessage  } from "../../bridges/appBridge";
const API = process.env.REACT_APP_FASTAPI_ADS_URL;

export default function useNativeAuthBridge({ deviceToken, installationId, resumeAndRoute }) {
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

    // ✅ 여기서는 receiveFcmToken을 정의/덮어쓰지 않습니다.
    //    (부모 컴포넌트가 이미 window.receiveFcmToken을 바인딩함)
    window.onAppMessage = onAppMessage ;

    return () => {
      delete window.kakaoLoginComplete;
      delete window.googleLoginComplete;
      // receiveFcmToken은 부모에서 해제함
    };
  }, [deviceToken, installationId, resumeAndRoute]);
}
