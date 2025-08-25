import React from "react";
import { useNavigate } from "react-router-dom";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";
import { FiPlus } from "react-icons/fi";

const Main = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
        <div className="flex">
          {/* Left Nav */}
          <LeftNav activeKey="" />

          {/* Right content */}
          <div className="flex-1 min-w-0">
            {/* Top header */}
            <TopHeader activeKey="links" />

            {/* Page body */}
            <main className="p-8">
              {/* 상단 얇은 라인 느낌을 살리려면 아래 주석 해제 */}
              {/* <div className="border-b mb-6" /> */}

              <h1 className="text-xl font-bold">신규 리포트 등록</h1>

              <div className="mt-8 space-y-4">
                <p className="text-sm text-gray-700">
                  등록된 매장이 없습니다.
                </p>
                <p className="text-sm text-gray-700">매장 등록을 해주세요.</p>

                <button
                  onClick={() => navigate("/admin/stores/new")}
                  className="inline-flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-semibold shadow-sm"
                >
                  <FiPlus className="text-base" />
                  신규매장 등록
                </button>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Main;
