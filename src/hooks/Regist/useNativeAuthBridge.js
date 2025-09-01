// src/hooks/useNativeAuthBridge.js
import { useEffect } from "react";
import axios from "axios";
const API = process.env.REACT_APP_FASTAPI_ADS_URL;

export default function useNativeAuthBridge({ deviceToken, installationId, resumeAndRoute }) {
  useEffect(() => {
    // FCM/설치ID
    window.receiveFcmToken = (token, installId) => {
      // 이 훅 밖(부모)에서 setState해야 하므로 외부에서 바인딩하세요.
      // 여기서는 정의만 남겨두고, 부모에서 이 훅을 쓸 때 상태 세터를 클로저로 캡쳐해서 전달하세요.
    };
    window.Android?.requestFcmToken?.();

    // 카카오
    window.kakaoLoginComplete = async (kakaoAccessToken) => {
      try {
        const { data } = await axios.post(
          `${API}/ads/login/kakao`,
          { kakao_access_token: kakaoAccessToken, device_token: deviceToken, installation_id: installationId },
          { headers: { "Content-Type": "application/json" } }
        );
        window.Android?.saveToken?.(data.access_token, data.refresh_token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${data.access_token}`;
        await resumeAndRoute();
      } catch (err) {
        console.error("카카오 로그인 처리 실패:", err);
        alert("카카오 로그인에 실패했습니다. 다시 시도해 주세요.");
      }
    };

    // 구글
    window.googleLoginComplete = async (googleIdToken) => {
      try {
        const { data } = await axios.post(
          `${API}/ads/login/google`,
          { google_access_token: googleIdToken, device_token: deviceToken, installation_id: installationId },
          { headers: { "Content-Type": "application/json" } }
        );
        window.Android?.saveToken?.(data.access_token, data.refresh_token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${data.access_token}`;
        await resumeAndRoute();
      } catch (err) {
        console.error("구글 로그인 처리 실패:", err);
        alert("구글 로그인에 실패했습니다. 다시 시도해 주세요.");
      }
    };

    return () => {
      delete window.receiveFcmToken;
      delete window.kakaoLoginComplete;
      delete window.googleLoginComplete;
    };
  }, [deviceToken, installationId, resumeAndRoute]);
}
