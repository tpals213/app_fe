// src/pages/CMS/Admin/Login/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getToken, clearToken, cmsMe } from "../../../../utils/cmsAuth";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  const [ready, setReady] = useState(false);

  /**
   * reload
   * - soft=true: ready를 건드리지 않아서 화면 깜빡임 없음 (기본)
   * - soft=false: ready=false로 두고 로딩 표시를 원할 때
   */
  const reload = async (soft = true) => {
    const t = getToken();
    if (!soft) setReady(false);
    if (!t) {
      setMe(null);
      setReady(true);
      return;
    }
    try {
      const data = await cmsMe();    // ✅ /admin/me 여기서만 호출
      setMe(data);
    } catch {
      clearToken();
      setMe(null);
    } finally {
      setReady(true);
    }
  };

  useEffect(() => { reload(true); }, []);

  // 멀티 탭 동기화 (다른 탭에서 로그아웃/로그인 시 반영)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "cms_access_token") reload(true);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const logout = () => {
    clearToken();
    setMe(null);
  };

  const value = useMemo(() => ({ me, ready, reload, logout }), [me, ready]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}
