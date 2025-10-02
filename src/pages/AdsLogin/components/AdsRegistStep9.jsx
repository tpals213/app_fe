import completeIcon from "../../../assets/image/login/complete_icon.png";
import ShopIndicator from "./detailComponents/ShopIndicator";

const AdsRegistStep9 = ({ goToMain }) => {
    return (
        <div className="flex flex-col h-dvh">
            <div className="flex-grow min-h-0 overflow-y-auto overscroll-contain px-6 pb-24">
                <ShopIndicator currentStep={4} totalSteps={4} />

                <div className="py-16">
                    <img src={completeIcon} alt="회원가입 아이콘" />
                </div>

                <div className="text-center pt-8">
                    <h2 className="text-xl pb-4 font-bold">내 가게, 더 스마트하게 성장!</h2>
                    <h2 className="text-sm">AI가 매장 데이터를 분석해 성장 팁까지 알려줘요</h2>
                </div>
            </div>

            <div className="sticky bottom-0 left-0 right-0 bg-white/90 backdrop-blur px-6 py-4 border-t">
                <button
                    onClick={goToMain}
                    className="w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition bg-[#7864F9] text-white hover:bg-[#6750e0]"
                >
                    홈으로 이동하기
                </button>
            </div>
        </div>
    );
};

export default AdsRegistStep9;
