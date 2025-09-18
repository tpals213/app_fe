// src/hooks/secureState.js
function toBase64Url(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function secureState(size = 32) {
  const hasWindow = typeof window !== 'undefined';
  const cryptoObj = hasWindow ? (window.crypto || window.msCrypto || null) : null;

  // 1) 최신: randomUUID
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID().replace(/-/g, '');
  }
  // 2) 표준: getRandomValues
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(size);
    cryptoObj.getRandomValues(bytes);
    return toBase64Url(bytes); // Base64URL
  }
  // 3) 폴백(보안 약함) — 가능하면 네이티브에서 생성 권장
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  for (let i = 0; i < size * 2; i++) out += chars[(Math.random() * chars.length) | 0];
  return out;
}
