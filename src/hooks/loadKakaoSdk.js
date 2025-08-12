// src/utils/loadKakaoSdk.js

export async function loadKakaoSdk() {
  const kakaoJsKey = process.env.REACT_APP_KAKAO_JS_API_KEY;
  if (!kakaoJsKey) {
    throw new Error("Kakao JS 키가 설정되지 않았습니다.");
  }

  // SDK 스크립트 로드
  if (!window.Kakao) {
    await new Promise((resolve, reject) => {
      const existingScript = document.getElementById("kakao-sdk");
      if (existingScript) {
        existingScript.addEventListener("load", resolve, { once: true });
        existingScript.addEventListener("error", () => reject(new Error("Kakao SDK 로드 실패")), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.id = "kakao-sdk";
      script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Kakao SDK 로드 실패"));
      document.body.appendChild(script);
    });
  }

  // 초기화
  if (!window.Kakao.isInitialized()) {
    window.Kakao.init(kakaoJsKey);
  }

  return window.Kakao;
}
