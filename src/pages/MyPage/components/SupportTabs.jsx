// src/pages/AdsSupport/SupportTabs.jsx

import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const TABS = [
    { label: "자주 묻는 질문", path: "/ads/faq" },
    { label: "1:1 문의", path: "/ads/inquiry" },
    { label: "고객센터", path: "/ads/callcenter" },
];

export default function SupportTabs() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    return (
        <div className="flex border-b border-gray-200 px-4 bg-white">
            {TABS.map((tab) => {
                const isActive = pathname === tab.path;

                return (
                    <button
                        key={tab.path}
                        type="button"
                        onClick={() => navigate(tab.path)}
                        className={
                            "mr-4 pb-3 text-b2 " +
                            (isActive
                                ? "text-primary font-semibold border-b-2 border-primary"
                                : "text-text-subtler")
                        }
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
