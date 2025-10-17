// src/utils/cmsAuth.js
const API_BASE =
  process.env.REACT_APP_FASTAPI_SEVER_URL ||
  ""; // 예: "https://api.yourdomain.com"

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
  return res.json(); // { access_token, refresh_token, must_change_password }
}

export async function cmsMe() {
  const token = getToken();
  if (!token) throw new Error("NO_TOKEN");
  const res = await fetch(`${API_BASE}/admin/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("UNAUTHORIZED");
  return res.json(); // { id, username, email, role, must_change_password }
}

export async function authFetch(url, opts={}) {
  const token = getToken();
  const headers = { ...(opts.headers||{}), Authorization: `Bearer ${token}` };
  const res = await fetch(`${API_BASE}${url}`, { ...opts, headers });
  if (res.status === 401 || res.status === 403) {
    clearToken();
  }
  return res;
}
