import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import axios from "axios";

const FIELD_BY_CHANNEL = {
  instagram: 'insta_account',
  kakao: 'kakao_account',
  naver_blog: 'blog_account',
  naver_band: 'band_account',
  x: 'x_account',
};
const PLACEHOLDER_BY_CHANNEL = {
  instagram: '예) wizmarket__',
  kakao: '예) 채널ID 또는 URL',
  naver_blog: '예) 블로그 주소 또는 ID',
  naver_band: '예) 밴드 주소 또는 ID',
  x: '예) @handle 또는 URL',
};
const fieldOf = (value) => FIELD_BY_CHANNEL[value] ?? `${value}_account`;
const uid = () => Math.random().toString(36).slice(2, 9);
const safe = (v) => (v && v !== "null" && v !== "undefined" ? v : "");

function rowsFromInfo(raw = {}) {
  const out = [];
  if (safe(raw.insta_account)) out.push({ id: uid(), channel: "instagram", account: safe(raw.insta_account) });
  if (safe(raw.kakao_account)) out.push({ id: uid(), channel: "kakao", account: safe(raw.kakao_account) });
  if (safe(raw.blog_account ?? raw.naver_blog_account)) out.push({ id: uid(), channel: "naver_blog", account: safe(raw.blog_account ?? raw.naver_blog_account) });
  if (safe(raw.band_account ?? raw.naver_band_account)) out.push({ id: uid(), channel: "naver_band", account: safe(raw.band_account ?? raw.naver_band_account) });
  if (safe(raw.x_account)) out.push({ id: uid(), channel: "x", account: safe(raw.x_account) });
  return out.length ? out : [{ id: uid(), channel: "instagram", account: "" }];
}

const MyInfo = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const info = state?.info || {};
  const roadName = state?.roadName || "";

  const [nickname, setNickname] = useState(info.nickname || "");
  const [phone, setPhone] = useState(info.phone?.trim() || "");
  const [gender,] = useState(info.gender || "남");
  const [registerTag, setRegisterTag] = useState(info.register_tag || "");

  // 추가: 로딩/토스트 상태
  const [loading, setLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastFade, setToastFade] = useState(false); // true면 서서히 사라짐

  const formatBirth = (birthInput) => {
    const birthStr = birthInput?.toString().padStart(6, "0");
    if (!birthStr || birthStr.length !== 6) return "";
    const year = parseInt(birthStr.slice(0, 2), 10);
    const month = birthStr.slice(2, 4);
    const day = birthStr.slice(4, 6);
    const fullYear = year <= 24 ? `20${birthStr.slice(0, 2)}` : `19${birthStr.slice(0, 2)}`;
    return `${fullYear}-${month}-${day}`;
  };

  const formatPhone = (v) => {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  };

  const [birth,] = useState(formatBirth(info.birth_year));
  const [profile, setProfile] = useState(info.profile_image || "");
  const [rows, setRows] = useState(() => rowsFromInfo(info));

  useEffect(() => {
    setRows(rowsFromInfo(info));
  }, [info]);

  const addRow = () =>
    setRows((prev) => [...prev, { id: uid(), channel: "instagram", account: "" }]);

  const removeRow = (id) =>
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));

  const updateRow = (id, patch) =>
    setRows(prev =>
      prev.map(r => {
        if (r.id !== id) return r;
        const next = { ...r, ...patch };
        if ("channel" in patch && patch.channel !== r.channel) next.account = "";
        return next;
      })
    );

  const handleSave = async () => {
    const formatBirthToSixDigits = (birthStr) => {
      if (!birthStr || birthStr.length !== 10) return 0;
      const year = birthStr.slice(2, 4);
      const month = birthStr.slice(5, 7);
      const day = birthStr.slice(8, 10);
      return Number(`${year}${month}${day}`);
    };

    const infoData = {
      user_id: localStorage.getItem("user_id"),
      nickname,
      phone,
      gender,
      birth_year: formatBirthToSixDigits(birth),
      profile_image: profile,
      register_tag: registerTag,
    };

    const payload = { ...infoData };
    rows.forEach((r) => {
      const v = (r.account || "").trim();
      if (!v) return;
      const field = fieldOf(r.channel);
      payload[field] = v;
    });

    try {
      setLoading(true); // 로딩 시작
      const response = await axios.post(
        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/update/user/info`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      if (response?.data?.success) {
        // 로컬 저장 동기화
        const tag = (registerTag ?? "").trim();
        if (tag) localStorage.setItem("registerTag", tag);
        else localStorage.removeItem("registerTag");

        // ✅ 성공 토스트(중앙) 표시 → 서서히 사라짐 → 네비게이트 취소(그대로 머무름)
        setToastVisible(true);
        setToastFade(false);
        // 1초 후 페이드 아웃 시작
        setTimeout(() => setToastFade(true), 1000);
        // 1.7초 후 토스트 완전히 제거
        setTimeout(() => setToastVisible(false), 1700);
      } else {
        alert(response?.data?.message || "저장에 실패했습니다.");
      }
    } catch (error) {
      console.error("요청 실패:", error);
      alert("저장 오류");
    } finally {
      setLoading(false); // 로딩 종료
    }
  };

  const goMypage = () => {
    navigate("/ads/main", { state: { tab: "mypage" } });
  };

  return (
    <div className="min-h-screen bg-white px-3 pt-6 relative">
      {/* 상단 헤더 */}
      <div className="flex items-center justify-start pb-6">
        <div className="pr-4">
          <button onClick={goMypage}>
            <FiArrowLeft className="text-xl text-black" />
          </button>
        </div>
        <h1 className="text-xl font-bold">내 정보 수정</h1>
      </div>

      {/* 본문 */}
      <div className="px-2">
        {/* 프로필 이미지 */}
        <div className="flex justify-center pb-6">
          <label htmlFor="profile-upload" className="cursor-pointer">
            <img
              src={profile || "/assets/profile/default_profile.png"}
              alt="프로필"
              className="w-24 h-24 rounded-full border object-cover"
            />
          </label>
          <input
            id="profile-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onloadend = () => setProfile(reader.result);
                reader.readAsDataURL(file);
              }
            }}
            className="hidden"
          />
        </div>

        {/* 주소 */}
        <div className="pb-4">
          <fieldset className="group w-full rounded border bg-white transition-colors">
            <legend className="text-sm text-gray-600 bg-white leading-none ml-3 px-1">주소</legend>
            <input
              value={roadName}
              readOnly
              className="w-full px-3 py-2 text-sm bg-transparent outline-none border-none"
            />
          </fieldset>
        </div>

        {/* 닉네임 */}
        <div className="pb-4">
          <fieldset className="group w-full rounded border bg-white transition-colors focus-within:border-[#654AEE]">
            <legend className="text-sm text-gray-600 bg-white leading-none ml-3 px-1 group-focus-within:text-[#654AEE]">대표자 이름</legend>
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent outline-none border-none"
              placeholder="닉네임 입력"
            />
          </fieldset>
        </div>

        {/* 휴대폰 번호 */}
        <div className="pb-4">
          <fieldset className="group w-full rounded border bg-white transition-colors focus-within:border-[#654AEE]">
            <legend className="text-sm text-gray-600 bg-white leading-none ml-3 px-1 group-focus-within:text-[#654AEE]">휴대폰 번호</legend>
            <input
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-transparent outline-none border-none"
              placeholder="010-0000-0000"
            />
          </fieldset>
        </div>

        {/* 세부 업종 */}
        <div className="pb-4">
          <fieldset className="group rounded border border-gray-200 bg-white transition-colors focus-within:border-[#654AEE]">
            <legend className="text-sm text-gray-600 bg-white leading-none ml-3 px-1 group-focus-within:text-[#654AEE]">세부업종/주요 판매상품</legend>
            <input
              value={registerTag}
              onChange={(e) => setRegisterTag(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent outline-none border-none"
              placeholder="세부업종 입력"
            />
          </fieldset>
          <p className="px-4 text-sm text-gray-600">* 20자 이내로 작성해주세요</p>
        </div>

        {/* 채널 입력들 */}
        <div className="space-y-3 pb-4 pt-2">
          {rows.map(row => (
            <div key={row.id} className="grid grid-cols-10 gap-3 items-start">
              <div className="col-span-4 min-w-0">
                <fieldset className="group relative rounded border border-gray-200 bg-white transition-colors focus-within:border-[#654AEE]">
                  <legend className="w-fit inline-block mx-2 -mt-2 px-1 text-sm leading-none bg-white group-focus-within:text-[#654AEE]">
                    채널 입력
                  </legend>
                  <div className="relative">
                    <select
                      value={row.channel}
                      onChange={(e) => updateRow(row.id, { channel: e.target.value })}
                      className="w-full h-10 px-3 pr-8 bg-transparent text-sm outline-none appearance-none"
                    >
                      <option value="instagram">인스타그램</option>
                      <option value="kakao">카카오채널</option>
                      <option value="naver_blog">네이버 블로그</option>
                      <option value="naver_band">네이버 밴드</option>
                      <option value="x">X(트위터)</option>
                    </select>
                    <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </fieldset>
              </div>

              <div className="col-span-6 min-w-0">
                <fieldset className="group relative rounded border border-gray-200 bg-white transition-colors focus-within:border-[#654AEE]">
                  <legend className="w-fit inline-block mx-2 -mt-2 px-1 text-sm leading-none bg-white group-focus-within:text-[#654AEE]">
                    url(계정)입력
                  </legend>
                  <div className="relative">
                    <input
                      value={row.account}
                      onChange={(e) => updateRow(row.id, { account: e.target.value })}
                      className="w-full h-10 px-3 pr-9 bg-transparent text-sm outline-none placeholder:text-gray-400"
                      placeholder={PLACEHOLDER_BY_CHANNEL[row.channel] || '계정 또는 URL'}
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      aria-label="삭제"
                      disabled={rows.length === 1}
                      className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded
                        ${rows.length === 1 ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-100"}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"
                          stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </fieldset>
              </div>
            </div>
          ))}
        </div>

        {/* 채널 추가 */}
        <div className="text-center pb-4">
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold hover:bg-gray-50"
          >
            채널 추가 <span className="text-sm leading-none rounded bg-black text-white">＋</span>
          </button>
        </div>

        {/* 저장 버튼 */}
        <button
          onClick={handleSave}
          disabled={loading}
          className={`w-full bg-[#654AEE] text-white py-3 rounded text-sm font-semibold
            ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
        >
          {loading ? "저장 중..." : "저장하기"}
        </button>
      </div>

      {/* 로딩 오버레이 */}
      {loading && (
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center z-50">
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded shadow">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" d="M4 12a8 8 0 018-8v4" fill="currentColor" />
            </svg>
            <span className="text-sm text-gray-700">저장 중...</span>
          </div>
        </div>
      )}

      {/* 성공 토스트(중앙) */}
      {toastVisible && (
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center z-50 transition-opacity duration-700
            ${toastFade ? "opacity-0" : "opacity-100"}`}
        >
          <p className="px-4 py-2 rounded-lg bg-black/75 text-white text-sm">
            수정되었습니다
          </p>
        </div>
      )}
    </div>
  );
};

export default MyInfo;
