// src/pages/CMS/Admin/Login/ProtectRoute.jsx
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getToken } from "../../../../utils/cmsAuth";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ roles }) {
  const location = useLocation();
  const { ready, me } = useAuth()


  if (!ready) return null;

  const token = getToken();
  const isLoginPage = location.pathname === "/admin/login";

  if (!token || !me) {
    // 이미 로그인 화면이면 그대로 두기
    if (isLoginPage) return <Outlet />;
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (roles && roles.length > 0 && !roles.includes(me.role)) {
    return <Navigate to="/cms" replace />;
  }

  return <Outlet />;
}
