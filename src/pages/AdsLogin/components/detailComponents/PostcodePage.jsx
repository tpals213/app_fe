import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";

function useDaumPostcodeScript() {
  const [ready, setReady] = useState(!!(window.daum && window.daum.Postcode));
  useEffect(() => {
    if (window.daum?.Postcode) return setReady(true);
    const s = document.createElement("script");
    s.src = "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
    s.onload = () => setReady(true);
    s.onerror = () => setReady(false);
    document.body.appendChild(s);
  }, []);
  return ready;
}

export default function PostcodePage() {
  const ready = useDaumPostcodeScript();
  const [params] = useSearchParams();

  // 포털용 루트: body 직속
  const layerRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    const el = document.createElement("div");
    el.setAttribute("id", "postcode-layer");
    // iOS에서 안전한 스타일
    Object.assign(el.style, {
      position: "fixed",
      zIndex: "999999",
      inset: "0",
      width: "100vw",
      height: "100vh",
      background: "#fff",
      overflow: "hidden",
      WebkitOverflowScrolling: "touch",
      // embed가 부모 transform 영향 받지 않도록
      transform: "none",
    });
    document.body.appendChild(el);
    layerRef.current = el;
    setMounted(true);
    // 스크롤 잠금
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      el.remove();
    };
  }, []);

  useEffect(() => {
    if (!mounted || !ready || !layerRef.current || !window.daum?.Postcode) return;

    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

    const goBack = (road, zip) => {
      // return 파라미터 → 원래 페이지로 해시 리다이렉트
      let base = params.get("return") || document.referrer || "/";
      try {
        const r = new URL(base, window.location.href);
        base = r.origin + r.pathname + r.search;
      } catch {}
      const target = `${base}#road=${encodeURIComponent(road || "")}&zip=${encodeURIComponent(zip || "")}`;
      setTimeout(() => window.location.replace(target), 0);
    };

    const options = {
      oncomplete: (data) => {
        const road = data.roadAddress || data.jibunAddress || "";
        const zip = data.zonecode || "";
        goBack(road, zip);
      },
      width: "100%",
      height: "100%",
      // animation: true, // 필요시
    };

    const pc = new window.daum.Postcode(options);

    if (isIOS) {
      // iOS에선 modal(open) 모드가 embed보다 안정적
      pc.open(); // → 자체 전체화면 레이어 사용
      // 사용자가 닫았을 때 뒤로가기 유도(선택)
      // pc.onclose 등 공식 콜백은 없지만, 필요하면 타임아웃으로 대안 처리 가능
    } else {
      // Android/웹
      pc.embed(layerRef.current);
    }
  }, [mounted, ready, params]);

  // 포털로 렌더 (빈 div여도 body에 레이어가 올라가면 충분)
  return mounted ? createPortal(<div style={{ width: "100%", height: "100%" }} />, layerRef.current) : null;
}
