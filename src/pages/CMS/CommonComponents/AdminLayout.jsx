// src/pages/CMS/AdminLayout.jsx
import { Outlet, useNavigate } from "react-router-dom";
import LeftNav from "../CommonComponents/LeftNav";
import ChangePasswordModal from "../Admin/Login/ChangePasswordModal";
import { useAuth } from "../Admin/Login/AuthContext";
import { useEffect, useState } from "react";

const roleLabelMap = { SUPER:"최고 관리자", MANAGER:"중간 관리자", STAFF:"일반 관리자" };

export default function AdminLayout() {
  const { me, reload } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (me?.must_change_password) setOpen(true);
  }, [me]);

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden">
        <div className="flex">
          <LeftNav
            userName={me?.username || "관리자"}
            userEmail={me?.email || ""}
            onChangePassword={() => setOpen(true)}
          />
          <div className="flex-1 min-w-0">
            <main className="">
              <Outlet /> {/* 각 페이지 내용 */}
            </main>
          </div>
        </div>
      </div>

      <ChangePasswordModal
        open={open}
        username={me?.username || ""}
        roleLabel={roleLabelMap[me?.role] || ""}
        force={!!me?.must_change_password}
        onDone={async () => {
          setOpen(false);
          await reload(); // me 갱신
        }}
      />
    </div>
  );
}
