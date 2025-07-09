import React, { useState } from "react";

const jobOptions = [
    "소상공인",
    "영업사원",
    "인플루언서",
    "정치인",
    "셀럽",
    "기관",
    "기업",
    "일반",
];

const AdsRegisterStep6 = ({ onNext }) => {
    const [selectedJob, setSelectedJob] = useState("");

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            {/* 상단 헤더 */}
            <div className="min-h-[70vh]">

                {/* 타이틀 */}
                <h1 className="text-2xl font-bold pb-2">본인의 직업을 알려주세요.</h1>
                <p className="text-sm text-gray-500 pb-6 leading-relaxed">
                    초개인화된 광고 이미지 생성을 위해 직업을 알려주세요. <br />
                    직업 선택 후 해당 내용으로 AI 홍보마케팅이 설정됩니다.
                </p>

                {/* 직업 선택 버튼 */}
                <div className="grid grid-cols-3 gap-3 pb-8">
                    {jobOptions.map((job) => (
                        <button
                            key={job}
                            onClick={() => setSelectedJob(job)}
                            className={`py-3 rounded-xl border text-sm font-medium ${selectedJob === job
                                ? "bg-violet-500 text-white"
                                : "bg-white border-gray-300 text-gray-700"
                                }`}
                        >
                            {job}
                        </button>
                    ))}
                </div>
            </div>

            {/* 다음 버튼 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    disabled={!selectedJob}  // ✅ 선택 안 했으면 비활성화
                    className={`w-full py-4 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition 
    ${selectedJob ? "bg-[#7864F9] text-white" : "bg-gray-300 text-white cursor-not-allowed"}`}
                >
                    다음 <span className="text-lg">→</span>
                </button>

            </div>
        </div>

    );
};

export default AdsRegisterStep6;
