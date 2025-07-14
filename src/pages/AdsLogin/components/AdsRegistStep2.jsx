import React, { useState, useRef, useEffect } from "react";
import StepIndicator from "./detailComponents/StepIndicator";

const AdsRegistStep2 = ({ onNext }) => {
    const [step, setStep] = useState(1);
    const [name, setName] = useState("");
    const [juminFront, setJuminFront] = useState("");
    const [juminBack, setJuminBack] = useState("");
    const [phone, setPhone] = useState("");
    const [carrier, setCarrier] = useState("");

    const juminBackRef = useRef(null);

    useEffect(() => {
        if (juminFront.length === 6 && juminBackRef.current) {
            juminBackRef.current.focus();
        }
    }, [juminFront]);

    const isNextEnabled = () => {
        if (step === 1) return name.trim().length > 0;
        if (step === 2) return juminFront.length === 6 && juminBack.length >= 1;
        if (step === 3) return phone.length >= 10;
        if (step === 4) return carrier !== "";
        if (step === 5) return name && juminFront.length === 6 && juminBack.length === 1 && phone && carrier;
        return false;
    };

    const handleNext = () => {
        if (!isNextEnabled()) return;
        if (step < 4) {
            setStep(step + 1);
        } else {
            onNext();
        }
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[70vh]">
                <div className="pb-12">
                    <StepIndicator currentStep={2} />
                </div>

                <p className="font-pretendard text-xl leading-none tracking-tight pb-6">
                    {step === 1 && "본인인증을 위한 이름을 입력해주세요."}
                    {step === 2 && "주민등록번호를 입력해주세요."}
                    {step === 3 && "휴대폰 번호를 입력해주세요."}
                    {step === 4 && "통신사를 선택해주세요."}
                    {step === 5 && "입력 정보를 확인하시고 인증번호를 받으세요"}
                </p>

                {(step >= 4 || step === 5) && (
                    <div className="pb-6 relative">
                        <label className="absolute -top-2 left-3 px-1 text-sm bg-white text-[#7864F9] font-medium rounded-md">통신사 선택</label>
                        <select
                            value={carrier}
                            onChange={(e) => setCarrier(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-4 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#7864F9]"
                            disabled={step !== 4 && step !== 5 ? true : false}
                        >
                            <option value="">선택해주세요</option>
                            <option value="SKT">SKT</option>
                            <option value="KT">KT</option>
                            <option value="LGU+">LG U+</option>
                            <option value="알뜰폰">알뜰폰</option>
                        </select>
                    </div>
                )}

                {step >= 3 && (
                    <div className={`relative w-full pb-6`}>
                        <label htmlFor="tel" className="absolute -top-2 left-3 px-1 text-sm bg-white text-[#7864F9] font-medium rounded-md">
                            휴대폰 번호
                        </label>
                        <input
                            id="tel"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 11))}
                            placeholder="- 없이 숫자만 입력"
                            readOnly={step < 3}
                            className={`w-full border border-gray-300 text-gray-900 rounded-lg px-4 py-4 text-base focus:outline-none focus:ring-2 focus:ring-[#7864F9]`}
                        />
                    </div>
                )}

                {step >= 2 && (
                    <div className={`flex items-end gap-2 pb-6`}>
                        <div className="relative w-[40%]">
                            <label className="absolute -top-2 left-3 px-1 text-sm bg-white text-[#7864F9] font-medium rounded-md">
                                주민등록번호
                            </label>
                            <input
                                type="text"
                                value={juminFront}
                                onChange={(e) => setJuminFront(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                                readOnly={step < 2}
                                className={`w-full border border-gray-300 text-gray-900 rounded-lg px-4 py-4 text-base focus:outline-none focus:ring-2 focus:ring-[#7864F9]`}
                            />
                        </div>
                        <span className="text-2xl font-bold text-gray-800 pb-3">-</span>
                        <div className="relative w-[12%]">
                            <input
                                type="text"
                                value={juminBack}
                                onChange={(e) => setJuminBack(e.target.value.replace(/[^0-9]/g, '').slice(0, 1))}
                                ref={juminBackRef}
                                readOnly={step < 2}
                                className={`w-full border border-gray-300 text-gray-900 rounded-lg px-2 py-4 text-base focus:outline-none focus:ring-2 focus:ring-[#7864F9]`}
                            />
                            <div className="absolute top-1/2 left-full pl-2 transform -translate-y-1/2 text-xl text-gray-800 pointer-events-none">
                                ●●●●●●
                            </div>
                        </div>
                    </div>
                )}

                {step >= 1 && (
                    <div className={`relative w-full pb-6`}>
                        <label htmlFor="name" className="absolute -top-2 left-3 px-1 text-sm bg-white text-[#7864F9] font-medium rounded-md">
                            이름
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            readOnly={step < 1}
                            className={`w-full border border-gray-300 text-gray-900 rounded-lg px-4 py-4 text-base focus:outline-none focus:ring-2 focus:ring-[#7864F9]`}
                        />
                    </div>
                )}
            </div>

            {/* 다음 버튼 */}
            <div className="pt-8">
                <button
                    onClick={handleNext}
                    disabled={!isNextEnabled()}
                    className={`w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition
                    ${isNextEnabled() ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"}`}
                >
                    {step === 4 && carrier ? "인증번호 받기" : <>다음 <span className="text-lg">→</span></>}
                </button>

            </div>
        </div>
    );
};

export default AdsRegistStep2;
