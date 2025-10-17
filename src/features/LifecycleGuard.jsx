import { useEffect, useRef } from "react";
import { AppLifecycle as L } from "../utils/appLifecycle";

/**
 * 앱 전역 라이프사이클 감시자
 * - 백그라운드 진입시각 기록
 * - 복귀 시 하드/소프트 복구 결정
 * - 화이트스크린 가드 + 리로드 쿨다운
 */
export default function LifecycleGuard() {
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        L.markBackground();
      } else if (document.visibilityState === "visible") {
        // 복귀
        if (L.shouldHardReload()) {
          L.reloadWithCooldown("bg-timeout");
          return;
        }
        L.softRecover();
        L.guardWhiteScreen();
      }
    };

    const onPageShow = () => {
      // iOS bfcache 복귀 케이스도 커버
      if (L.shouldHardReload()) {
        L.reloadWithCooldown("pageshow-timeout");
        return;
      }
      L.softRecover();
      L.guardWhiteScreen();
    };

    const onPageHide = () => {
      L.markBackground();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("pagehide", onPageHide);

    // 앱 최초 진입시 초기 가드 1회
    L.guardWhiteScreen();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  return null;
}
