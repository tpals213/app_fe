// src/components/inline/AuthDebugPanelInline.jsx
import React, { useEffect, useMemo, useState } from "react";

const toggleBtn = {
  position: "fixed",
  top: 12,
  right: 12,
  zIndex: 9999,
  borderRadius: 999,
  border: "1px solid #e5e7eb",
  background: "#fff",
  padding: "8px 10px",
  fontSize: 12,
  boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
  cursor: "pointer",
};

const panel = {
  position: "fixed",
  top: 56,
  right: 12,
  zIndex: 9999,
  width: 360,
  maxWidth: "60vw",
  maxHeight: "60vh", // 다음 버튼 가리지 않도록 높이 제한
  overflow: "auto",
  background: "#0f172a",
  color: "#e5e7eb",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 12,
  boxShadow: "0 14px 30px rgba(0,0,0,0.28)",
};

const section = { padding: 12, borderTop: "1px solid rgba(255,255,255,0.08)" };
const topbar = {
  padding: "10px 12px",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
};
const pill = (ok) => ({
  display: "inline-block",
  padding: "2px 8px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
  background: ok ? "rgba(16,185,129,.2)" : "rgba(148,163,184,.2)",
  color: ok ? "#34d399" : "#cbd5e1",
});
const pre = { margin: 0, background: "#111827", padding: 10, borderRadius: 8, fontSize: 12, overflowX: "auto" };

// 안전 직렬화(JSON.stringify 보호)
function getCircularReplacer() {
  const seen = new WeakSet();
  return (_k, v) => {
    if (v instanceof Error) return { name: v.name, message: v.message, stack: v.stack };
    if (v && typeof v === "object") { if (seen.has(v)) return "[Circular]"; seen.add(v); }
    return v;
  };
}
function j(obj) {
  try { return JSON.stringify(obj, getCircularReplacer(), 2); } catch { return String(obj); }
}
// 세션 평탄화
function flattenSession(s) {
  if (!s) return null;
  if (s.user) return s;
  if (s.session) return s.session;
  return s;
}

export default function AuthDebugPanelInline({ session, isAuthed, loading, error }) {
  const [open, setOpen] = useState(false);
  const [lastResult, setLastResult] = useState(null); // {type, payload, at}
  const [lastPreview, setLastPreview] = useState(null); // {payload, at}

  // App → Web 결과 / Web → App 프리뷰 수신
  useEffect(() => {
    const onMsg = (e) => {
      let data = e.data;
      try { if (typeof data === "string") data = JSON.parse(data); } catch { }
      if (!data || typeof data !== "object") return;
      const { type, payload } = data;
      if ([
        "SIGNIN_RESULT", "SIGNOUT_RESULT",
        "SUBSCRIPTION_RESULT", "PURCHASE_RESULT",
        "SHARE_RESULT"
      ].includes(type)) {
        setLastResult({ type, payload, at: Date.now() });
      } else if (type === "SEND_DEBUG") {
        setLastPreview({ payload, at: Date.now() });
      }
    };

    // iOS/웹 환경: window
    window.addEventListener("message", onMsg);
    // Android WebView: document로 오는 경우도 같이 받기
    document.addEventListener("message", onMsg);

    return () => {
      window.removeEventListener("message", onMsg);
      document.removeEventListener("message", onMsg);
    };
  }, []);

  const statusText = useMemo(() => {
    if (error) return "에러";
    return isAuthed ? "로그인됨" : "로그아웃";
  }, [isAuthed, error]);

  const flatSession = flattenSession(session);

  return (
    <>
      <button type="button" style={toggleBtn} onClick={() => setOpen(v => !v)} aria-label="Auth Debug">
        🧪 Auth
      </button>

      {!open ? null : (
        <div style={panel} onClick={(e) => e.stopPropagation()}>
          {/* 상단 상태 */}
          <div style={topbar}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={pill(isAuthed)}>{statusText}</span>
              {session?.expires_at && (
                <span style={pill(true)}>만료 {new Date(session.expires_at).toLocaleTimeString()}</span>
              )}
              {loading && <span style={pill(true)}>진행 중…</span>}
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ color: "#94a3b8", background: "transparent", border: 0, cursor: "pointer", fontSize: 16 }}
            >
              ✕
            </button>
          </div>

          {/* Web → App Preview (AuthModal의 Preview 섹션) */}
          <div style={section}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>보낼 메시지 (Preview)</div>
            <pre style={pre}>{lastPreview ? j(lastPreview.payload) : "아직 보낸 메시지가 없습니다."}</pre>
            <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 8 }}>
              * Web→App으로 보낸 JSON. 결과는 App→Web의 SIGNIN_RESULT / SIGNOUT_RESULT로 수신됩니다.
            </div>
          </div>

          {/* App → Web 결과 */}
          <div style={section}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>
              App → Web 결과 {lastResult ? `(${lastResult.type} · ${new Date(lastResult.at).toLocaleTimeString()})` : ""}
            </div>
            <pre style={pre}>{lastResult ? j(lastResult.payload) : "아직 결과가 없습니다."}</pre>
          </div>

          {/* 현재 세션 JSON (AuthModal의 '현재 세션' 섹션) */}
          <div style={section}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>현재 세션</div>
            <pre style={pre}>
              {flatSession !== null ? j(flatSession) : "세션이 없습니다. (로그인 전이거나 아직 세션 설정 전)"}
            </pre>
          </div>

          {/* 에러 표시 */}
          {error && (
            <div style={section}>
              <div style={{ fontWeight: 700, marginBottom: 6, color: "#fca5a5" }}>에러</div>
              <pre style={pre}>{j(error)}</pre>
            </div>
          )}
        </div>
      )}
    </>
  );
}
