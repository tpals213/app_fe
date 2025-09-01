// src/pages/Ads/components/DetailPolicy.jsx
import React, { useMemo } from "react";

const POLICY_MAP = {
  tos: {
    title: "서비스 이용약관",
    updatedAt: "2025-08-01",
    sections: [
      { h: "제1조(목적)", p: "이 약관은 위즈마켓(이하 '회사')가 제공하는 서비스의 이용조건과 절차..." },
      { h: "제2조(정의)", p: "본 약관에서 사용하는 용어의 정의는 다음과 같습니다..." },
      { h: "제3조(약관의 게시와 개정)", p: "회사는 관련 법령을 위배하지 않는 범위에서 본 약관을 개정할 수 있습니다..." },
      { h: "제4조(회원의 의무)", p: "회원은 관계법령, 본 약관, 서비스 안내에서 정한 사항을 준수하여야 합니다..." },
    ],
  },
  privacy: {
    title: "개인정보 수집 및 이용",
    updatedAt: "2025-08-01",
    sections: [
      { h: "수집 항목", p: "이메일, 이름, 휴대전화번호, 서비스 이용 기록, 기기정보 등" },
      { h: "수집 목적", p: "회원관리, 서비스 제공, 고객문의 대응, 서비스 품질 개선" },
      { h: "보유 및 이용기간", p: "관련 법령 또는 동의 받은 기간 동안 보관 후 지체없이 파기" },
      { h: "동의 거부 권리", p: "동의를 거부할 권리가 있으며, 거부 시 서비스 이용이 제한될 수 있습니다." },
    ],
  },
};

export default function DetailPolicy({ type = "tos" }) {
  const policy = useMemo(() => POLICY_MAP[type] ?? POLICY_MAP.tos, [type]);

  return (
    <div className="h-full flex flex-col">
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">{policy.title}</h2>
          <p className="text-xs text-gray-400 mt-1">최종 업데이트: {policy.updatedAt}</p>
        </div>
      </div>

      {/* 본문 */}
      <div className="mt-4 space-y-6 overflow-auto">
        {policy.sections.map((sec, i) => (
          <section key={i}>
            <h3 className="font-semibold text-sm mb-2">{sec.h}</h3>
            <p className="text-sm leading-6 text-gray-700">{sec.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
