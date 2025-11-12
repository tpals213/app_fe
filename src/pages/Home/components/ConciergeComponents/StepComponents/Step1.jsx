// src/pages/Concierge/steps/Step1.jsx
import React from "react";

export default function Step1({ data, update }) {
    return (
        <div className="flex flex-col gap-8">
            <Field label="이름">
                <input
                    className="w-full bg-transparent outline-none py-2 placeholder:opacity-60"
                    style={{
                        color: "var(--ink-default,#1F2937)",
                        borderBottom: "1px solid var(--coolgrey-200,#E3E7EF)",
                    }}
                    placeholder="이름을 입력해 주세요"
                    value={data.name ?? ""}
                    onChange={(e) => update({ name: e.target.value })}
                />
            </Field>

            <Field label="전화번호">
                <input
                    className="w-full bg-transparent outline-none py-2 placeholder:opacity-60"
                    style={{
                        color: "var(--ink-default,#1F2937)",
                        borderBottom: "1px solid var(--coolgrey-200,#E3E7EF)",
                    }}
                    inputMode="tel"
                    placeholder="010 0000 0000"
                    value={data.phone ?? ""}
                    onChange={(e) => update({ phone: e.target.value })}
                />
            </Field>

            <Field label="PIN 번호(6자리)">
                <input
                    className="w-full bg-transparent outline-none py-2 placeholder:opacity-60"
                    style={{
                        color: "var(--ink-default,#1F2937)",
                        borderBottom: "1px solid var(--coolgrey-200,#E3E7EF)",
                    }}
                    type="password"
                    maxLength={6}
                    placeholder="******"
                    value={data.pin ?? ""}
                    onChange={(e) =>
                        update({ pin: e.target.value.replace(/\D/g, "") })
                    }
                />
                <p
                    className="mt-2 text-xs"
                    style={{ color: "var(--coolgrey-600,#47526B)" }}
                >
                    PIN은 다음 로그인에 쓰는 6자리 숫자이며 안전하게 암호화되어 저장됩니다. 꼭 기억해 주세요.
                </p>
            </Field>
        </div>
    );
}

function Field({ label, children }) {
    return (
        <div>
            <p
                className="mb-2 text-sm font-semibold"
                style={{ color: "var(--ink-strong,#101828)" }}
            >
                {label}
            </p>
            {children}
        </div>
    );
}
