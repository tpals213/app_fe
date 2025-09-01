import React from "react";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";

const Main = () => {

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

              <h1 className="text-xl font-bold">CMS 메인</h1>

              
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Main;
