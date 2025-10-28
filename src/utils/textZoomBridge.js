export function sendTextZoom(mode = 'fixed', reason = '') {
  try {
    const m = JSON.stringify({ type: 'TEXT_ZOOM', mode, reason });
    window.ReactNativeWebView?.postMessage(m);
  } catch {}
}
