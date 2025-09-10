// src/pages/Ads/components/DetailPolicy.jsx
import React from "react";
import PrivacyPolicyFull from "./PrivacyPolicyFull";
import TermsofServiceFull from "./TermsofServiceFull";



export default function DetailPolicy({ type = "tos" }) {
  if (type === "privacy") return <PrivacyPolicyFull />;
  if (type === "tos") return <TermsofServiceFull />;

  return (
    <div className="text-sm text-gray-500">
      Unknown policy type: <b>{String(type)}</b>
    </div>
  );
}
