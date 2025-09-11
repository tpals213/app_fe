// src/bridges/appBridge.js
export function postToApp(message) {
    try {
        const payload = typeof message === "string" ? message : JSON.stringify(message);

        // iOS (WKWebView)
        if (window.webkit?.messageHandlers?.appBridge?.postMessage) {
            window.webkit.messageHandlers.appBridge.postMessage(payload);
        }

        // Android (ReactNative WebView)
        if (window.ReactNativeWebView?.postMessage) {
            window.ReactNativeWebView.postMessage(payload);
        }
    } catch (e) {
        console.warn("postToApp error", e);
    }
}

// (선택) 네이티브가 메시지(JSON 문자열/객체)를 역으로 줄 때를 대비한 수신 어댑터
export function onAppMessage(raw) {
  let msg = raw;
  if (typeof raw === "string") {
    try { msg = JSON.parse(raw); } catch { /* ignore parse error */ }
  }
  if (msg?.type === "SIGNIN_RESULT") {
    const p = msg.payload || {};
    // 우리 기존 콜백으로 변환
    if (p.provider === "google" && p.ok && p.id_token && window.googleLoginComplete) {
      window.googleLoginComplete(p.id_token);
    }
    if (p.provider === "kakao" && p.ok && p.access_token && window.kakaoLoginComplete) {
      window.kakaoLoginComplete(p.access_token);
    }
  }
}
