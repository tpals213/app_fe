import completeIcon from "../../../assets/login/complete_icon.png";

const AdsRegistStep4 = ({ onNext, instaAccount, setInstaAccount }) => {
    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            {/* 상단 영역 */}
            <div className="min-h-[70vh]">
                {/* 인스타그램 입력 폼 */}
                <div className="">
                    <div className="pb-24">
                        <p className="text-base font-semibold pb-4">활동중인 채널 및 계정을 입력해주세요.</p>
                    </div>


                    <div className="flex items-center gap-4 pb-4">
                        <div className="w-1/2">
                            <label className="text-sm text-violet-500 font-medium mb-1 block">채널 입력</label>
                            <input
                                type="text"
                                value="인스타그램"
                                readOnly
                                className="w-full px-3 py-2 border border-violet-400 rounded-md text-sm bg-gray-100 text-gray-600"
                            />
                        </div>
                        <div className="w-1/2">
                            <label className="text-sm text-violet-500 font-medium mb-1 block">계정 입력</label>
                            <input
                                type="text"
                                placeholder="wizmarket__"
                                value={instaAccount}
                                onChange={(e) => setInstaAccount(e.target.value)}
                                className="w-full px-3 py-2 border border-violet-400 rounded-md text-sm"
                            />
                        </div>
                    </div>

                    <div className="bg-black text-white text-sm px-4 py-3 rounded-md">
                        소셜 마케팅 효과를 분석하고 콘텐츠를 업로드하는데 사용됩니다.
                    </div>
                </div>
            </div>

            {/* 버튼 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white`}
                >
                    다음 <span className="text-lg">→</span>
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep4;
