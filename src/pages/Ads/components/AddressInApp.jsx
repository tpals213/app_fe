import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

function normalizeUrl(raw) {
  if (!raw || typeof raw !== "string") return "https://jyesapps.github.io/kakaomap/?inapp=1";
  let u = raw.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try {
    const url = new URL(u);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "https://jyesapps.github.io/kakaomap/?inapp=1";
    }
    return url.toString();
  } catch {
    return "https://jyesapps.github.io/kakaomap/?inapp=1";
  }
}

export default function AddressInApp() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const iframeRef = useRef(null);

  // 주소 페이지 URL (쿼리로 들어오면 사용, 없으면 기본값)
  const targetUrl = useMemo(
    () => normalizeUrl(searchParams.get("url") || "https://jyesapps.github.io/kakaomap/?inapp=1"),
    [searchParams]
  );

  const [loading, setLoading] = useState(true);

  // 주소 페이지 postMessage 수신 → 부모로 CustomEvent 발행 → 인앱 닫기
  useEffect(() => {
    let ALLOWED = "";
    try { ALLOWED = new URL(targetUrl).origin; } catch { }
    const onMsg = (ev) => {
      if (ALLOWED && ev.origin !== ALLOWED) return;   // origin 체크
      const { type, road, zip } = ev.data || {};
      if (type === "POSTCODE_SELECTED") {
        window.dispatchEvent(new CustomEvent("POSTCODE_SELECTED", { detail: { road, zip } }));
        // 자기 자신(인앱) 닫기
        navigate(-1);
      } else if (type === "POSTCODE_CLOSED") {
        window.dispatchEvent(new CustomEvent("POSTCODE_CLOSED"));
        navigate(-1);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [targetUrl, navigate]);

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col">
      {/* 상단 바 (닫기) */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
        <div className="text-sm font-medium truncate">주소 검색</div>
        <button
          onClick={() => navigate(-1)}
          className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm"
        >
          닫기
        </button>
      </div>

      {/* 본문 iframe */}
      <div className="flex-1 overflow-hidden">
        <iframe
          ref={iframeRef}
          title="Address Picker"
          src={targetUrl}
          onLoad={() => setLoading(false)}
          className="w-full h-full overflow-auto"
          style={{ WebkitOverflowScrolling: "touch" }}
          // top 네비게이션 허용하지 않음(흰 화면 방지), 팝업/스크립트만
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          allow="fullscreen"
        />
      </div>

      {/* 로딩 표시(선택) */}
      {loading && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-gray-500">
          로딩 중…
        </div>
      )}
    </div>
  );
}
