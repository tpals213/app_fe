// 전역 라이프사이클/스토리지 유틸 (iOS 백그라운드 복귀 대응)

const KEY = {
  LAST_BG_TS: "__app:last_bg_ts",
  LAST_RELOAD_TS: "__app:last_reload_ts",
};

const HARD_RELOAD_AFTER_MS = 60_000; // 60초 이상 백그라운드면 하드 리로드
const RELOAD_COOLDOWN_MS  = 30_000;  // 30초 내 재리로드 금지
const WS_GUARD_DELAY_MS   = 1200;    // 복귀 후 화이트스크린 감지 대기

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || 
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const now = () => Date.now();

const ssGet = (k, def = null) => {
  try {
    const v = sessionStorage.getItem(k);
    return v == null ? def : JSON.parse(v);
  } catch { return def; }
};
const ssSet = (k, v) => {
  try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {}
};
const seconds = (ms) => Math.round(ms / 1000);

function markBackground() {
  ssSet(KEY.LAST_BG_TS, now());
}

function shouldHardReload() {
  if (!isIOS()) return false; // 안드로이드는 통상 필요 없음
  const lastBg = ssGet(KEY.LAST_BG_TS, 0);
  if (!lastBg) return false;
  const elapsed = now() - lastBg;
  return elapsed >= HARD_RELOAD_AFTER_MS;
}

function reloadWithCooldown(reason = "unknown") {
  const lastReload = ssGet(KEY.LAST_RELOAD_TS, 0);
  if (now() - lastReload < RELOAD_COOLDOWN_MS) {
    console.log("[Lifecycle] reload blocked by cooldown");
    return;
  }
  ssSet(KEY.LAST_RELOAD_TS, now());
  console.log(`[Lifecycle] HARD RELOAD: ${reason}`);
  window.location.reload();
}

function softRecover() {
  // 전역으로 소프트 복구 신호 방송 (페이지에서 필요 시 리스너 추가)
  window.dispatchEvent(new CustomEvent("APP_SOFT_RECOVER"));
}

function guardWhiteScreen() {
  // 복귀 후 DOM이 비었으면 강제 리로드
  setTimeout(() => {
    const root = document.getElementById("root");
    const looksEmpty =
      !root || root.childElementCount === 0 || root.offsetHeight < 10;
    if (looksEmpty) {
      reloadWithCooldown("white-screen");
    }
  }, WS_GUARD_DELAY_MS);
}

export const AppLifecycle = {
  KEY,
  markBackground,
  shouldHardReload,
  reloadWithCooldown,
  softRecover,
  guardWhiteScreen,
  isIOS,
  seconds,
};
