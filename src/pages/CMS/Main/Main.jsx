// src/pages/CMS/Main.jsx
import React, { useEffect, useState } from "react";
import LeftNav from "../CommonComponents/LeftNav";
import { useNavigate } from "react-router-dom";
import ChangePasswordModal from "../Admin/Login/ChangePasswordModal";
import { clearToken } from "../../../utils/cmsAuth";
// ✅ useAuth는 AuthProvider에서 export하도록 통일
import { useAuth } from "../Admin/Login/AuthContext";

const roleLabelMap = {
  SUPER: "최고 관리자",
  MANAGER: "중간 관리자",
  STAFF: "일반 관리자",
};

const Main = () => {
  const nav = useNavigate();
  const { me, reload } = useAuth();      // ✅ 전역 me / 재조회
  const [forcePwdModal, setForcePwdModal] = useState(false);

  // ✅ must_change_password면 자동 모달 ON
  useEffect(() => {
    if (me?.must_change_password) setForcePwdModal(true);
  }, [me]);

  const handleLogout = () => {
    clearToken();
    nav("/admin/login", { replace: true });
  };

  const openChangePw = () => setForcePwdModal(true);

  // (선택) me 없으면 스켈레톤/빈 화면
  if (!me) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
          <div className="flex">
            <LeftNav />
            <div className="flex-1 min-w-0">
              <main className="p-8">
                <h1 className="text-xl font-bold">CMS 메인</h1>
              </main>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
        <div className="flex">
          {/* Left Nav */}
          <LeftNav
            userName={me.username || "관리자"}
            userEmail={me.email || ""}
            onLogout={handleLogout}
            onChangePassword={openChangePw}
          />

          {/* Right content */}
          <div className="flex-1 min-w-0">
            <main className="p-8">
              <h1 className="text-xl font-bold">CMS 메인</h1>
              {/* 필요 시 추가 내용 */}
            </main>
          </div>
        </div>
      </div>

      {/* ✅ 비밀번호 변경 모달: 강제 시 자동 표시 */}
      <ChangePasswordModal
        open={forcePwdModal}
        username={me.username || ""}
        roleLabel={roleLabelMap[me.role] || ""}
        force={me.must_change_password}     // 강제 모드 여부
        onDone={async () => {
          setForcePwdModal(false);
          await reload(); // ✅ 전역 me 갱신 (must_change_password 해제 반영)
        }}
      />
    </div>
  );
};

export default Main;
