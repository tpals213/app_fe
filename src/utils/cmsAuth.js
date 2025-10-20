// src/utils/cmsAuth.js
const API_BASE =
  process.env.REACT_APP_FASTAPI_SEVER_URL || // 
  process.env.NEXT_PUBLIC_API_BASE ||         // (있으면 사용)
  ""; // 같은 오리진이면 빈 문자열

const TOKEN_KEY = "cms_access_token";

export function setToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch {}
}
export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch {}
}

export async function cmsLogin(username, password) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const msg = (await res.json().catch(()=>({})))?.detail || "로그인 실패";
    throw new Error(msg);
  }
  return res.json();
}

export async function cmsMe() {
  const token = getToken();
  if (!token) throw new Error("NO_TOKEN");
  const res = await fetch(`${API_BASE}/admin/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("UNAUTHORIZED");
  return res.json();
}

export async function authFetch(url, opts = {}) {
  const token = getToken();
  const headers = { ...(opts.headers || {}), Authorization: `Bearer ${token}` };
  const res = await fetch(`${API_BASE}${url}`, { ...opts, headers });
  if (res.status === 401 || res.status === 403) {
    clearToken();
    const p = window.location.pathname;
    if (p.startsWith("/cms") || p.startsWith("/admin")) {
      window.location.href = "/admin/login";
    }
  }
  return res;
}

// 기존 파일에 추가
export async function changePassword(oldPw, newPw) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/admin/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ old_password: oldPw, new_password: newPw }),
  });
  if (!res.ok) {
    const msg = (await res.json().catch(()=>({})))?.detail || "비밀번호 변경 실패";
    throw new Error(msg);
  }
  return res.json(); // { ok: true }
}
