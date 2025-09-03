import React from "react";
import { Link, useLocation } from "react-router-dom";

const sections = {
  primary: [
    { key: "business-list", label: "사업자 등록증", to: "/cms/business/list" },
    { key: "store-list", label: "매장 목록", to: "/admin/stores" },
    { key: "report-new", label: "신규 리포트 생성", to: "/admin/reports/new" },
    { key: "common", label: "공통정보 등록 | 목록", to: "/admin/common" },
    { key: "notice", label: "공지사항", to: "/cms/notice" },
    { key: "faq", label: "FAQ", to: "/cms/faq" },
    { key: "inquiry", label: "문의사항", to: "/cms/inquiry" },
  ],
  manage: [
    { key: "survey", label: "설문조사 작성 | 목록", to: "/admin/surveys" },
    { key: "footer", label: "푸터 설정", to: "/admin/footer" },
  ],
};

const LeftNav = ({ activeKey = "" }) => {
  const { pathname } = useLocation();

  const Item = ({ item }) => {
    const isRouteActive = pathname.startsWith(item.to);
    const isActive = activeKey ? activeKey === item.key : isRouteActive;

    return (
      <Link
        to={item.to}
        className={[
          "block rounded-lg px-3 py-2 text-sm transition",
          isActive
            ? "bg-blue-50 text-blue-700 font-semibold"
            : "text-gray-700 hover:bg-gray-100",
        ].join(" ")}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <aside className="w-64 shrink-0 border-r bg-white min-h-screen flex flex-col">
      {/* Brand */}
      <div className="px-5 py-5">
        <Link to="/" className="text-2xl font-extrabold tracking-tight">
          Wiz <span className="text-gray-500">market</span>
        </Link>
      </div>

      {/* Primary */}
      <nav className="px-3 space-y-1">
        {sections.primary.map((it) => (
          <Item key={it.key} item={it} />
        ))}
      </nav>

      {/* Divider */}
      <div className="my-4 border-t" />

      {/* Manage */}
      <div className="px-3">
        <div className="px-1 pb-2 text-xs font-semibold text-gray-400">관리</div>
        <nav className="space-y-1">
          {sections.manage.map((it) => (
            <Item key={it.key} item={it} />
          ))}
        </nav>
      </div>

      {/* Bottom brand */}
      <div className="mt-auto px-5 py-6 border-t">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-sky-400 to-amber-300" />
          <div className="font-semibold">JYES</div>
        </div>
        <div className="text-xs text-gray-400 mt-1">Administrator</div>
      </div>
    </aside>
  );
};

export default LeftNav;
