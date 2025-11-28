import SectionTitle from "../../../assets/components/TitleGroup";
import { SingleButton } from "../../../assets/components/ButtonGroup";

const AdsRegistStep3 = ({ onNext }) => {


    return (
        <div className="flex flex-col h-dvh">
            <div className="p-[16px]">
                <SectionTitle
                    title={"위즈마켓 회원가입하기"}
                    subTitle={"wizMarket을 이용하기 위해서는 \n 본인인증 혹은 매장의 사업자 인증이 필요해요."}
                    className={"pb-[40px]"}
                />

            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-surface-default">
                <SingleButton onClick={onNext} >
                    휴대폰 번호 본인인증
                </SingleButton>
            </div>
        </div>
    );
};

export default AdsRegistStep3;
