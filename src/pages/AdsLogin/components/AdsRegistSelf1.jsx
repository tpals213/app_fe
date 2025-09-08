import React, { useRef, useState } from "react";
import StepIndicator from "./detailComponents/StepIndicator"; // Assuming you have a StepIndicator component

const CARRIERS = ["SKT", "KT", "LG U+", "알뜰폰"];

const AdsRegistSelf1 = ({ onBack, onNext }) => {
    const [name, setName] = useState("");
    const [rrn1, setRrn1] = useState(""); // 앞 6
    const [rrn2, setRrn2] = useState(""); // 뒤 7
    const [phone, setPhone] = useState("");
    const [carrier, setCarrier] = useState("");

    const rrn2Ref = useRef(null);

    const onlyDigits = (v) => v.replace(/\D/g, "");

    const handleRrn1 = (e) => {
        const v = onlyDigits(e.target.value).slice(0, 6);
        setRrn1(v);
        if (v.length === 6) rrn2Ref.current?.focus();
    };

    const handleRrn2 = (e) => setRrn2(onlyDigits(e.target.value).slice(0, 7));
    const handlePhone = (e) => setPhone(onlyDigits(e.target.value).slice(0, 11));

    const isValid =
        name.trim().length > 1 &&
        rrn1.length === 6 &&
        rrn2.length === 7 &&
        (phone.length === 10 || phone.length === 11) &&
        !!carrier;

    const submit = () => {
        if (!isValid) return;
        onNext?.({
            name: name.trim(),
            birth: rrn1,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();         // 폼 기본 제출 막기
        submit();                   // 기존 로직 호출
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <form onSubmit={handleSubmit} autoComplete="off" noValidate>
                <div className="min-h-[60vh]">

                    {/* 단계 표시 */}
                    <StepIndicator currentStep={2} totalSteps={4} />
                    <div className="pt-8">
                        <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                            휴대폰 번호 본인 인증
                        </p>
                        <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                            위즈마켓을 이용하기 위해서는 본인인증이 필요합니다.
                        </p>
                        <p className="text-lg pt-8 leading-snug">
                            본인인증을 위해 아래 인증정보를 입력해 주세요.
                        </p>
                    </div>

                    {/* 이름 */}
                    <label className="block pt-4 w-full">
                        <span className="text-[#7864F9] text-sm">이름</span>
                        <div className="pt-2">
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-md border-2 border-[#7864F9] px-4 py-3 outline-none"
                                placeholder=""
                            />
                        </div>
                    </label>

                    {/* 주민등록번호 */}
                    <div className="block pt-4 w-full">
                        <span className="text-[#7864F9] text-sm">주민등록번호</span>
                        <div className="pt-2 flex items-center gap-3">
                            <input
                                value={rrn1}
                                onChange={handleRrn1}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={6}
                                className="w-1/2 rounded-md border-2 border-[#7864F9] px-4 py-3 outline-none"
                                placeholder=""
                            />
                            <span className="text-2xl -mx-1 select-none">-</span>
                            <input
                                ref={rrn2Ref}
                                value={rrn2}
                                onChange={handleRrn2}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={7}
                                type="password"
                                autoComplete="off"
                                className="w-1/2 rounded-md border-2 border-[#7864F9] px-4 py-3 outline-none tracking-widest"
                                placeholder=""
                            />
                        </div>
                    </div>

                    {/* 휴대폰번호 */}
                    <label className="block pt-4">
                        <span className="text-[#7864F9] text-sm">휴대폰번호</span>
                        <div className="pt-2">
                            <input
                                value={phone}
                                onChange={handlePhone}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={11}
                                className="w-full rounded-md border-2 border-[#7864F9] px-4 py-3 outline-none placeholder-gray-400"
                                placeholder="- 없이 숫자만 입력"
                            />
                        </div>
                    </label>

                    {/* 통신사 선택 */}
                    <label className="block pt-4">
                        <span className="text-[#7864F9] text-sm">통신사 선택</span>
                        <div className="pt-2">
                            <select
                                value={carrier}
                                onChange={(e) => setCarrier(e.target.value)}
                                className="w-full rounded-md border-2 border-[#7864F9] px-4 py-3 outline-none bg-white"
                            >
                                <option value="" disabled>
                                    통신사를 선택하세요
                                </option>
                                {CARRIERS.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </label>
                </div>

                {/* 하단 고정 버튼 */}
                <div className="pt-8">
                    <button
                        type="button"
                        onClick={submit}
                        disabled={!isValid}
                        className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
                    ${isValid ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"}
                    `}
                    >
                        다음 <span className="text-lg">→</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdsRegistSelf1;
