import React from "react";
import { NavLink } from "react-router-dom";

const tabs = [
  { key: "links", label: "Links", to: "/admin/links" },
  { key: "area", label: "상권분석", to: "/admin/area" },
  { key: "jadmin", label: "제이슨 관리자", to: "/admin/jadmin" },
  { key: "blog", label: "W.M Blog", to: "/blog" },
];

const TopHeader = ({ activeKey = "links" }) => {
  return (
    <header className="bg-white">
      <nav className="h-12 flex items-center gap-6 border-b px-6">
        {tabs.map((t) => {
          const base =
            "text-sm pb-0.5 transition border-b-2 -mb-[1px] border-transparent";
          return (
            <NavLink
              key={t.key}
              to={t.to}
              className={({ isActive }) =>
                [
                  base,
                  (activeKey === t.key || isActive)
                    ? "text-gray-900 font-semibold border-gray-900"
                    : "text-gray-500 hover:text-gray-800",
                ].join(" ")
              }
            >
              {t.label}
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
};

export default TopHeader;
