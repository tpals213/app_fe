import registIcon from "../../../assets/image/login/regist.gif";
import wizAdIcon from "../../../assets/image/icon/wizAd_icon.png";

const AdsRegistStep0 = ({ onNext }) => {


    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">


                <div className="pb-16">
                    <img src={wizAdIcon} alt="WizAd Icon" className="" />
                </div>
                <div>
                    <img src={registIcon} alt="회원가입 아이콘" className="" />
                </div>
                <div className="text-center pt-8">
                    <h2 className="text-xl pb-4 font-bold">버튼 한 번이면 끝!</h2>
                    <h2 className="text-sm">AI가 알아서 매력적인 홍보콘텐츠를 빠르게 만들고</h2>
                    <h2 className="text-sm pb-4">자동으로 콘텐츠를 업로드하여 마케팅을 관리해 드려요.</h2>
                </div>




            </div>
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

export default AdsRegistStep0;
